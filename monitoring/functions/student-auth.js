// Callable functions for teacher-managed student accounts.
// Student credentials are never stored in plaintext. Admin SDK operations bypass Firestore client rules.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const bcrypt = require('bcryptjs');
const { randomInt } = require('crypto');

const db = getFirestore();
const REGION = 'asia-southeast2';

async function requireTeacher(request) {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Silakan login sebagai guru.');
  const snap = await db.doc(`users/${request.auth.uid}`).get();
  if (!snap.exists || snap.data().role !== 'teacher' || snap.data().active !== true) {
    throw new HttpsError('permission-denied', 'Akun ini belum memiliki peran guru aktif di Firestore.');
  }
  return { uid: request.auth.uid, profile: snap.data() };
}
function cleanText(value, max = 100) {
  return String(value || '').trim().replace(/\\s+/g, ' ').slice(0, max);
}
function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part = '';
  for (let i = 0; i < 5; i++) part += alphabet[randomInt(0, alphabet.length)];
  return `BR${part}`;
}
function makePin() { return String(randomInt(100000, 1000000)); }

async function uniqueCode() {
  for (let i = 0; i < 10; i++) {
    const code = makeCode();
    const ref = db.doc(`studentCodes/${code}`);
    const snap = await ref.get();
    if (!snap.exists) return code;
  }
  throw new HttpsError('resource-exhausted', 'Gagal membuat kode unik. Silakan coba kembali.');
}

exports.createStudentAccount = onCall({ region: REGION }, async (request) => {
  const teacher = await requireTeacher(request);
  const name = cleanText(request.data?.name, 80);
  const studentClass = cleanText(request.data?.studentClass, 40);
  const school = cleanText(request.data?.school, 100);
  if (!name || !studentClass) throw new HttpsError('invalid-argument', 'Nama dan kelas wajib diisi.');

  const code = await uniqueCode();
  const pin = makePin();
  const pinHash = await bcrypt.hash(pin, 12);
  const user = await getAuth().createUser({ displayName: name, disabled: false });
  try {
    await getAuth().setCustomUserClaims(user.uid, { role: 'student' });
    const batch = db.batch();
    batch.set(db.doc(`students/${user.uid}`), {
      uid: user.uid, name, studentClass, school: school || null,
      teacherUid: teacher.uid, code, avatar: null, active: true,
      mustChangePin: true, createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    batch.set(db.doc(`studentCodes/${code}`), {
      studentUid: user.uid, pinHash, teacherUid: teacher.uid, active: true,
      failedAttempts: 0, lockedUntil: null, createdAt: FieldValue.serverTimestamp()
    });
    await batch.commit();
    return { uid: user.uid, code, pin, name, studentClass };
  } catch (error) {
    await getAuth().deleteUser(user.uid).catch(() => {});
    console.error('createStudentAccount failed', error);
    throw new HttpsError('internal', 'Akun siswa belum berhasil disimpan. Periksa log Functions.');
  }
});

exports.resetStudentPin = onCall({ region: REGION }, async (request) => {
  const teacher = await requireTeacher(request);
  const studentUid = cleanText(request.data?.studentUid, 128);
  if (!studentUid) throw new HttpsError('invalid-argument', 'UID siswa tidak ditemukan.');
  const studentRef = db.doc(`students/${studentUid}`);
  const studentSnap = await studentRef.get();
  if (!studentSnap.exists) throw new HttpsError('not-found', 'Siswa tidak ditemukan.');
  const student = studentSnap.data();
  if (student.teacherUid !== teacher.uid && teacher.profile.isAdmin !== true) {
    throw new HttpsError('permission-denied', 'Guru hanya dapat mereset PIN siswa yang dikelolanya.');
  }
  const pin = makePin();
  const pinHash = await bcrypt.hash(pin, 12);
  await db.doc(`studentCodes/${student.code}`).update({
    pinHash, failedAttempts: 0, lockedUntil: null,
    updatedAt: FieldValue.serverTimestamp()
  });
  await studentRef.update({ mustChangePin: true, updatedAt: FieldValue.serverTimestamp() });
  return { pin, code: student.code, name: student.name };
});

exports.loginStudentWithCode = onCall({ region: REGION }, async (request) => {
  const code = cleanText(request.data?.code, 16).toUpperCase();
  const pin = String(request.data?.pin || '');
  if (!/^BR[A-Z0-9]{5}$/.test(code) || !/^\\d{6}$/.test(pin)) {
    throw new HttpsError('invalid-argument', 'Kode siswa atau PIN tidak valid.');
  }
  const codeRef = db.doc(`studentCodes/${code}`);
  const codeSnap = await codeRef.get();
  if (!codeSnap.exists || codeSnap.data().active !== true) {
    throw new HttpsError('unauthenticated', 'Kode siswa atau PIN salah.');
  }
  const data = codeSnap.data();
  if (data.lockedUntil && data.lockedUntil.toMillis() > Date.now()) {
    throw new HttpsError('resource-exhausted', 'Terlalu banyak percobaan. Hubungi guru untuk bantuan.');
  }
  const valid = await bcrypt.compare(pin, data.pinHash);
  if (!valid) {
    const attempts = (data.failedAttempts || 0) + 1;
    await codeRef.update({
      failedAttempts: attempts >= 5 ? 0 : attempts,
      lockedUntil: attempts >= 5 ? new Date(Date.now() + 10 * 60 * 1000) : null
    });
    throw new HttpsError('unauthenticated', 'Kode siswa atau PIN salah.');
  }
  const studentSnap = await db.doc(`students/${data.studentUid}`).get();
  if (!studentSnap.exists || studentSnap.data().active !== true) {
    throw new HttpsError('permission-denied', 'Akun siswa tidak aktif.');
  }
  await codeRef.update({
    failedAttempts: 0, lockedUntil: null,
    lastLoginAt: FieldValue.serverTimestamp()
  });
  const token = await getAuth().createCustomToken(data.studentUid, { role: 'student' });
  const student = studentSnap.data();
  return {
    token,
    student: {
      uid: data.studentUid, name: student.name,
      studentClass: student.studentClass,
      mustChangePin: student.mustChangePin === true
    }
  };
});

exports.changeStudentPin = onCall({ region: REGION }, async (request) => {
  if (!request.auth || request.auth.token.role !== 'student') {
    throw new HttpsError('unauthenticated', 'Silakan login sebagai siswa.');
  }
  const pin = String(request.data?.pin || '');
  if (!/^\\d{6}$/.test(pin)) throw new HttpsError('invalid-argument', 'PIN harus terdiri dari enam angka.');
  const studentRef = db.doc(`students/${request.auth.uid}`);
  const studentSnap = await studentRef.get();
  if (!studentSnap.exists || studentSnap.data().active !== true) {
    throw new HttpsError('permission-denied', 'Akun siswa tidak aktif.');
  }
  const student = studentSnap.data();
  const codeRef = db.doc(`studentCodes/${student.code}`);
  const pinHash = await bcrypt.hash(pin, 12);
  await codeRef.update({
    pinHash, failedAttempts: 0, lockedUntil: null,
    updatedAt: FieldValue.serverTimestamp()
  });
  await studentRef.update({ mustChangePin: false, updatedAt: FieldValue.serverTimestamp() });
  return { success: true };
});
