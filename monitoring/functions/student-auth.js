'use strict';

// Callable Functions untuk pengelolaan akun siswa BangunRuangAR.
// PIN hanya disimpan dalam bentuk hash bcrypt pada koleksi studentCodes.

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const bcrypt = require('bcryptjs');
const { randomInt, randomBytes } = require('node:crypto');

const REGION = 'asia-southeast2';
// Izinkan origin pengembangan lokal dan GitHub Pages. Otorisasi tetap
// ditegakkan di setiap callable function melalui Firebase Authentication.
const CALLABLE_CORS = true; // CORS lintas origin; otorisasi tetap wajib melalui Firebase Authentication + assertTeacher.
const db = getFirestore();
const auth = getAuth();
const PIN_ROUNDS = 10;
const MAX_FAILED_ATTEMPTS = 8;
const LOCK_MINUTES = 15;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function cleanText(value, maxLength, fieldName, required = true) {
  const text = String(value ?? '').trim();
  if (required && !text) {
    throw new HttpsError('invalid-argument', `${fieldName} wajib diisi.`);
  }
  if (text.length > maxLength) {
    throw new HttpsError('invalid-argument', `${fieldName} maksimal ${maxLength} karakter.`);
  }
  return text;
}

function generateStudentCode() {
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }
  return `BR${suffix}`;
}

function generatePin() {
  return String(randomInt(0, 1000000)).padStart(6, '0');
}

function assertSignedIn(request) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Silakan login terlebih dahulu.');
  }
}

async function assertTeacher(request) {
  assertSignedIn(request);
  const teacherSnap = await db.collection('users').doc(request.auth.uid).get();
  const teacher = teacherSnap.exists ? teacherSnap.data() : null;
  if (!teacher || teacher.role !== 'teacher' || teacher.active !== true) {
    throw new HttpsError('permission-denied', 'Akun ini tidak memiliki akses guru aktif.');
  }
  return teacher;
}

async function createUniqueCodeRecord(studentUid, pinHash) {
  // Maksimal beberapa percobaan untuk menghindari benturan kode yang sangat jarang.
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateStudentCode();
    const codeRef = db.collection('studentCodes').doc(code);
    try {
      await db.runTransaction(async transaction => {
        const existing = await transaction.get(codeRef);
        if (existing.exists) throw new Error('STUDENT_CODE_COLLISION');
        transaction.create(codeRef, {
          studentUid,
          pinHash,
          failedAttempts: 0,
          lockedUntil: null,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
      });
      return code;
    } catch (error) {
      if (error.message !== 'STUDENT_CODE_COLLISION') throw error;
    }
  }
  throw new HttpsError('internal', 'Tidak dapat membuat kode siswa unik. Silakan coba kembali.');
}

exports.createStudentAccount = onCall({ region: REGION, maxInstances: 10, cors: CALLABLE_CORS }, async request => {
  await assertTeacher(request);

  const name = cleanText(request.data?.name, 80, 'Nama siswa');
  const studentClass = cleanText(request.data?.studentClass, 40, 'Kelas');
  const school = cleanText(request.data?.school, 100, 'Sekolah', false);
  const pin = generatePin();
  const pinHash = await bcrypt.hash(pin, PIN_ROUNDS);

  let studentUser = null;
  let studentCode = null;
  try {
    studentUser = await auth.createUser({
      displayName: name,
      disabled: false
    });

    studentCode = await createUniqueCodeRecord(studentUser.uid, pinHash);
    await db.collection('students').doc(studentUser.uid).set({
      teacherUid: request.auth.uid,
      name,
      studentClass,
      school,
      code: studentCode,
      active: true,
      mustChangePin: true,
      avatar: '',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });

    return {
      studentUid: studentUser.uid,
      name,
      studentClass,
      school,
      code: studentCode,
      pin
    };
  } catch (error) {
    // Bersihkan resource yang sempat dibuat jika salah satu langkah gagal.
    if (studentCode) await db.collection('studentCodes').doc(studentCode).delete().catch(() => {});
    if (studentUser) await auth.deleteUser(studentUser.uid).catch(() => {});
    console.error('[createStudentAccount] Gagal membuat akun siswa:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', 'Akun siswa belum berhasil dibuat. Periksa log Cloud Functions.');
  }
});

exports.loginStudentWithCode = onCall({ region: REGION, maxInstances: 20, cors: CALLABLE_CORS }, async request => {
  let stage = 'validasi-input';
  try {
    const code = String(request.data?.code ?? '').trim().toUpperCase();
    const pin = String(request.data?.pin ?? '').trim();
    if (!/^BR[A-Z0-9]{5}$/.test(code) || !/^\d{6}$/.test(pin)) {
      throw new HttpsError('unauthenticated', 'Kode siswa atau PIN tidak sesuai.');
    }

    stage = 'membaca-kode-siswa';
    const codeRef = db.collection('studentCodes').doc(code);
    const codeSnap = await codeRef.get();
    if (!codeSnap.exists) {
      throw new HttpsError('unauthenticated', 'Kode siswa atau PIN tidak sesuai.');
    }
    const codeData = codeSnap.data();
    if (!codeData?.studentUid || typeof codeData.pinHash !== 'string' || !codeData.pinHash) {
      console.error('[loginStudentWithCode] Data kode siswa tidak lengkap.', {
        stage,
        hasStudentUid: Boolean(codeData?.studentUid),
        hasPinHash: typeof codeData?.pinHash === 'string' && Boolean(codeData.pinHash)
      });
      throw new HttpsError(
        'failed-precondition',
        'Data PIN akun ini belum lengkap. Minta guru melakukan reset PIN.'
      );
    }

    stage = 'memeriksa-status-blokir';
    if (codeData.lockedUntil?.toMillis && codeData.lockedUntil.toMillis() > Date.now()) {
      throw new HttpsError('resource-exhausted', 'Terlalu banyak percobaan. Coba kembali 15 menit lagi atau hubungi guru.');
    }

    stage = 'memverifikasi-pin';
    const pinMatches = await bcrypt.compare(pin, codeData.pinHash);
    if (!pinMatches) {
      let attempts = 0;
      await db.runTransaction(async transaction => {
        const latest = await transaction.get(codeRef);
        if (!latest.exists || latest.data().pinHash !== codeData.pinHash) return;
        attempts = Number(latest.data().failedAttempts || 0) + 1;
        const update = {
          failedAttempts: attempts,
          updatedAt: FieldValue.serverTimestamp()
        };
        if (attempts >= MAX_FAILED_ATTEMPTS) {
          update.failedAttempts = 0;
          update.lockedUntil = Timestamp.fromMillis(Date.now() + LOCK_MINUTES * 60 * 1000);
        }
        transaction.update(codeRef, update);
      });
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        throw new HttpsError('resource-exhausted', 'Terlalu banyak percobaan. Akun dikunci sementara selama 15 menit.');
      }
      throw new HttpsError('unauthenticated', 'Kode siswa atau PIN tidak sesuai.');
    }

    stage = 'memeriksa-profil-siswa';
    const studentRef = db.collection('students').doc(codeData.studentUid);
    const studentSnap = await studentRef.get();
    if (!studentSnap.exists || studentSnap.data().active !== true) {
      throw new HttpsError('permission-denied', 'Akun siswa tidak aktif. Hubungi guru.');
    }

    stage = 'memastikan-pin-terbaru';
    const accepted = await db.runTransaction(async transaction => {
      const latest = await transaction.get(codeRef);
      if (!latest.exists) return false;
      const latestData = latest.data();
      const stillLocked = latestData.lockedUntil?.toMillis
        && latestData.lockedUntil.toMillis() > Date.now();
      if (stillLocked || latestData.pinHash !== codeData.pinHash) return false;
      transaction.update(codeRef, {
        failedAttempts: 0,
        lockedUntil: null,
        updatedAt: FieldValue.serverTimestamp()
      });
      return true;
    });
    if (!accepted) {
      throw new HttpsError('unauthenticated', 'Kode siswa atau PIN tidak sesuai. Jika PIN baru saja di-reset, gunakan PIN terbaru.');
    }

    stage = 'membuat-token-siswa';
    const student = studentSnap.data();
    const token = await auth.createCustomToken(codeData.studentUid, { role: 'student' });

    return {
      token,
      student: {
        name: student.name || 'Siswa',
        studentClass: student.studentClass || '',
        mustChangePin: student.mustChangePin === true
      }
    };
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    console.error('[loginStudentWithCode] Kesalahan server saat login siswa:', {
      stage,
      errorName: error?.name || 'Error',
      errorCode: error?.code || null,
      errorMessage: error?.message || String(error)
    });
    throw new HttpsError(
      'internal',
      'Layanan login siswa mengalami kendala pada server. Administrator perlu memeriksa log Cloud Functions.'
    );
  }
});

exports.changeStudentPin = onCall({ region: REGION, maxInstances: 20, cors: CALLABLE_CORS }, async request => {
  assertSignedIn(request);
  if (request.auth.token.role !== 'student') {
    throw new HttpsError('permission-denied', 'Hanya akun siswa yang dapat mengganti PIN.');
  }

  const pin = String(request.data?.pin ?? '').trim();
  if (!/^\d{6}$/.test(pin)) {
    throw new HttpsError('invalid-argument', 'PIN baru harus terdiri dari enam angka.');
  }

  const studentRef = db.collection('students').doc(request.auth.uid);
  const studentSnap = await studentRef.get();
  if (!studentSnap.exists || studentSnap.data().active !== true) {
    throw new HttpsError('permission-denied', 'Akun siswa tidak aktif.');
  }

  const student = studentSnap.data();
  if (!student.code) throw new HttpsError('failed-precondition', 'Kode siswa tidak ditemukan. Hubungi guru.');
  const pinHash = await bcrypt.hash(pin, PIN_ROUNDS);
  const codeRef = db.collection('studentCodes').doc(student.code);
  await db.runTransaction(async transaction => {
    const codeSnap = await transaction.get(codeRef);
    if (!codeSnap.exists || codeSnap.data().studentUid !== request.auth.uid) {
      throw new HttpsError('failed-precondition', 'Data autentikasi siswa tidak cocok. Hubungi guru.');
    }
    transaction.update(codeRef, {
      pinHash,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: FieldValue.serverTimestamp()
    });
    transaction.update(studentRef, {
      mustChangePin: false,
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  return { success: true };
});

exports.resetStudentPin = onCall({ region: REGION, maxInstances: 10, cors: CALLABLE_CORS }, async request => {
  await assertTeacher(request);
  const studentUid = cleanText(request.data?.studentUid, 128, 'ID siswa');
  const studentRef = db.collection('students').doc(studentUid);
  const studentSnap = await studentRef.get();
  if (!studentSnap.exists) throw new HttpsError('not-found', 'Akun siswa tidak ditemukan.');

  const student = studentSnap.data();
  if (student.teacherUid !== request.auth.uid) {
    throw new HttpsError('permission-denied', 'Guru hanya dapat mereset PIN siswa yang dikelolanya.');
  }
  if (student.active !== true || !student.code) {
    throw new HttpsError('failed-precondition', 'Akun siswa tidak aktif atau kode siswa tidak tersedia.');
  }

  const pin = generatePin();
  const pinHash = await bcrypt.hash(pin, PIN_ROUNDS);
  const codeRef = db.collection('studentCodes').doc(student.code);
  await db.runTransaction(async transaction => {
    const codeSnap = await transaction.get(codeRef);
    if (!codeSnap.exists || codeSnap.data().studentUid !== studentUid) {
      throw new HttpsError('failed-precondition', 'Data kode siswa tidak cocok.');
    }
    transaction.update(codeRef, {
      pinHash,
      failedAttempts: 0,
      lockedUntil: null,
      updatedAt: FieldValue.serverTimestamp()
    });
    transaction.update(studentRef, {
      mustChangePin: true,
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  return {
    studentUid,
    name: student.name || 'Siswa',
    studentClass: student.studentClass || '',
    code: student.code,
    pin
  };
});

// ============================================================
// ALUR BARU: SATU KODE + SATU PIN UNTUK SELURUH KELAS/SESI
// Siswa membuat profil sendiri setelah berhasil masuk ke sesi.
// ============================================================
function generateClassCode() {
  let value = '';
  for (let i = 0; i < 6; i += 1) value += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  return `BR${value}`;
}

exports.createClassSession = onCall({ region: REGION, maxInstances: 10, cors: CALLABLE_CORS }, async request => {
  await assertTeacher(request);
  const className = cleanText(request.data?.className, 40, 'Kelas');
  const lessonName = cleanText(request.data?.lessonName, 100, 'Materi');
  const durationMinutes = Number(request.data?.durationMinutes);
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 240) {
    throw new HttpsError('invalid-argument', 'Durasi sesi harus 5–240 menit.');
  }

  const pin = generatePin();
  const pinHash = await bcrypt.hash(pin, PIN_ROUNDS);
  let created = null;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = generateClassCode();
    const ref = db.collection('classSessions').doc();
    const duplicate = await db.collection('classSessions').where('code', '==', code).limit(1).get();
    if (!duplicate.empty) continue;
    try {
      await ref.create({
        teacherUid: request.auth.uid,
        code,
        pinHash,
        pinFailedAttempts: 0,
        className,
        lessonName,
        durationMinutes,
        status: 'created',
        createdAt: FieldValue.serverTimestamp()
      });
      created = { id: ref.id, code };
      break;
    } catch (error) {
      if (error.code !== 6 && error.code !== 'already-exists') throw error;
    }
  }
  if (!created) throw new HttpsError('internal', 'Kode kelas belum berhasil dibuat. Silakan ulangi.');
  return { sessionId: created.id, code: created.code, pin, className, lessonName, durationMinutes };
});

exports.joinClassSession = onCall({ region: REGION, maxInstances: 30, cors: CALLABLE_CORS }, async request => {
  const code = String(request.data?.code ?? '').trim().toUpperCase();
  const pin = String(request.data?.pin ?? '').trim();
  if (!/^BR[A-Z0-9]{6}$/.test(code) || !/^\d{6}$/.test(pin)) {
    throw new HttpsError('invalid-argument', 'Masukkan kode sesi dan PIN kelas yang benar.');
  }
  const snap = await db.collection('classSessions').where('code', '==', code).limit(1).get();
  if (snap.empty) throw new HttpsError('not-found', 'Kode sesi tidak ditemukan.');
  const sessionDoc = snap.docs[0];
  const session = sessionDoc.data();
  if (session.status !== 'active') throw new HttpsError('failed-precondition', 'Sesi belum dimulai atau sudah diakhiri oleh guru.');
  if (!session.pinHash) throw new HttpsError('failed-precondition', 'PIN sesi belum tersedia. Minta guru membuat sesi baru.');
  if (Number(session.pinFailedAttempts || 0) >= 30) throw new HttpsError('resource-exhausted', 'Percobaan masuk sesi terlalu banyak. Hubungi guru.');

  const matches = await bcrypt.compare(pin, session.pinHash);
  if (!matches) {
    await sessionDoc.ref.update({ pinFailedAttempts: FieldValue.increment(1) });
    throw new HttpsError('unauthenticated', 'Kode sesi atau PIN kelas tidak sesuai.');
  }

  const deviceKey = String(request.data?.deviceKey ?? '').trim();
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(deviceKey)) {
    throw new HttpsError('invalid-argument', 'Identitas perangkat tidak valid. Muat ulang halaman lalu coba kembali.');
  }
  const deviceRef = sessionDoc.ref.collection('deviceLinks').doc(deviceKey);
  const deviceSnap = await deviceRef.get();
  let studentUid = deviceSnap.exists ? deviceSnap.data().studentUid : null;
  if (!studentUid) {
    const studentUser = await auth.createUser({ displayName: 'Siswa BangunRuangAR', disabled: false });
    studentUid = studentUser.uid;
    await db.collection('students').doc(studentUid).set({
      teacherUid: session.teacherUid,
      sessionId: sessionDoc.id,
      name: '',
      nickname: '',
      studentClass: session.className || '',
      school: '',
      avatar: '',
      active: true,
      profileComplete: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    await deviceRef.set({ studentUid, createdAt: FieldValue.serverTimestamp() });
  }
  const token = await auth.createCustomToken(studentUid, { role: 'student', sessionId: sessionDoc.id });
  return {
    token,
    sessionId: sessionDoc.id,
    session: {
      className: session.className || '',
      lessonName: session.lessonName || '',
      durationMinutes: session.durationMinutes || 0
    }
  };
});

exports.saveStudentProfile = onCall({ region: REGION, maxInstances: 30, cors: CALLABLE_CORS }, async request => {
  if (!request.auth || request.auth.token.role !== 'student' || !request.auth.token.sessionId) {
    throw new HttpsError('unauthenticated', 'Masuk melalui kode dan PIN sesi kelas terlebih dahulu.');
  }
  const name = cleanText(request.data?.name, 80, 'Nama lengkap');
  const nickname = cleanText(request.data?.nickname, 40, 'Nama panggilan');
  const studentClass = cleanText(request.data?.studentClass, 40, 'Kelas');
  const school = cleanText(request.data?.school, 100, 'Sekolah', false);
  const avatar = cleanText(request.data?.avatar, 80, 'Avatar');
  const allowedAvatars = ['avatar-siswa-1.png', 'avatar-siswa-kacamata.png', 'avatar-siswi-pita.png', 'avatar-siswi-berhijab.png'];
  if (!allowedAvatars.includes(avatar)) throw new HttpsError('invalid-argument', 'Pilihan avatar tidak valid.');

  const sessionRef = db.collection('classSessions').doc(request.auth.token.sessionId);
  const [sessionSnap, studentSnap] = await Promise.all([
    sessionRef.get(), db.collection('students').doc(request.auth.uid).get()
  ]);
  if (!sessionSnap.exists) {
    throw new HttpsError('failed-precondition', 'Data sesi belajar tidak ditemukan.');
  }
  if (!studentSnap.exists || studentSnap.data().sessionId !== sessionRef.id || studentSnap.data().teacherUid !== sessionSnap.data().teacherUid) {
    throw new HttpsError('permission-denied', 'Data siswa dan sesi tidak cocok.');
  }

  await db.collection('students').doc(request.auth.uid).update({
    name, nickname, studentClass, school, avatar,
    profileComplete: true,
    updatedAt: FieldValue.serverTimestamp()
  });
  await auth.updateUser(request.auth.uid, { displayName: name });
  return { success: true, student: { name, nickname, studentClass, school, avatar } };
});
