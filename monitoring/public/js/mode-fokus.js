import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, signInWithEmailAndPassword, signInWithCustomToken,
  onAuthStateChanged, signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore, collection, addDoc, doc, getDoc, getDocs, query,
  where, updateDoc, setDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

const $ = (id) => document.getElementById(id);
const REGION = 'asia-southeast2';
let app, auth, db, functions, currentUser = null, currentRole = null;
let joinedSession = null, heartbeatTimer = null, visibilityHandler = null;
let latestCredential = null;\nlet bulkCredentials = [];\nlet studentMustChangePin = false;
const configured = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);

function message(text, type = 'info') {
  const el = $('message');
  if (!el) return;
  el.textContent = text;
  el.dataset.type = type;
  el.classList.add('show');
  clearTimeout(message.timer);
  message.timer = setTimeout(() => el.classList.remove('show'), 4800);
}
function friendlyError(error) {
  const code = error?.code || '';
  const raw = error?.message || '';
  if (code.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return 'Akses ditolak. Pastikan akun sudah memiliki dokumen users/{UID} dengan role "teacher" dan active: true.';
  }
  if (code.includes('unauthenticated')) return 'Sesi login tidak valid. Silakan masuk kembali.';
  if (code.includes('functions/not-found')) return 'Fungsi backend belum di-deploy. Deploy Cloud Functions terlebih dahulu.';
  if (code.includes('functions/unavailable') || code.includes('unavailable')) return 'Layanan belum tersedia. Periksa koneksi atau status Cloud Functions.';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'Email atau password guru tidak sesuai.';
  if (code.includes('resource-exhausted')) return raw.replace(/^FirebaseError:\s*/,'') || 'Terlalu banyak percobaan. Coba beberapa saat lagi.';
  return raw.replace(/^FirebaseError:\s*/,'') || 'Terjadi kesalahan. Silakan coba kembali.';
}
function setBusy(button, busy, busyText = 'Memproses...') {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.textContent = busyText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.originalText || button.textContent;
    button.disabled = false;
  }
}
function activateTab(panelId) {
  document.querySelectorAll('.tab').forEach(btn => btn.classList.toggle('active', btn.dataset.panel === panelId));
  document.querySelectorAll('.panel').forEach(panel => panel.classList.toggle('active', panel.id === panelId));
}
document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.panel)));

if (configured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app, REGION);
  onAuthStateChanged(auth, async user => {
    currentUser = user;
    if (!user) {
      currentRole = null;
      $('teacherControls').hidden = true;
      $('teacherWelcome').hidden = true;
      $('teacherLogin').hidden = false;
      $('teacherLogout').hidden = true;
      return;
    }
    // Student custom-token sessions are valid student sessions, not teacher sessions.
    try {
      const tokenResult = await user.getIdTokenResult();
      if (tokenResult.claims.role === 'student') {
        currentRole = 'student';
        $('teacherControls').hidden = true;
        $('teacherLogin').hidden = false;
        $('teacherLogout').hidden = true;
        return;
      }
      // Jangan tampilkan kendali hanya karena ada sesi Authentication.
      const roleSnap = await getDoc(doc(db, 'users', user.uid));
      const profile = roleSnap.exists() ? roleSnap.data() : null;
      if (profile?.role === 'teacher' && profile.active === true) {
        currentRole = 'teacher';
        $('teacherControls').hidden = false;
        $('teacherLogin').hidden = true;
        $('teacherLogout').hidden = false;
        $('teacherWelcome').hidden = false;
        $('teacherWelcome').textContent = `Berhasil masuk sebagai ${profile.name || user.displayName || user.email}.`;
        await loadStudents();
      } else if (user.isAnonymous) {
        currentRole = 'anonymous';
      } else {
        currentRole = profile?.role || 'unassigned';
        $('teacherControls').hidden = true;
        $('teacherLogin').hidden = false;
        message('Akun berhasil diautentikasi, tetapi belum diberi peran guru. Administrator perlu mengaktifkan peran guru di Firestore.', 'warning');
      }
    } catch (error) {
      currentRole = 'unknown';
      $('teacherControls').hidden = true;
      message('Tidak dapat memeriksa peran akun: ' + friendlyError(error), 'error');
    }
  });
} else {
  message('Firebase belum dikonfigurasi. Periksa monitoring/public/js/firebase-config.js.', 'error');
}

$('teacherLogin').addEventListener('click', async () => {
  if (!configured) return message('Lengkapi konfigurasi Firebase terlebih dahulu.', 'error');
  const email = $('teacherEmail').value.trim();
  const password = $('teacherPassword').value;
  if (!email || !password) return message('Isi email dan password guru.', 'warning');
  const button = $('teacherLogin'); setBusy(button, true, 'Memeriksa akun...');
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const roleSnap = await getDoc(doc(db, 'users', credential.user.uid));
    if (!roleSnap.exists() || roleSnap.data().role !== 'teacher' || roleSnap.data().active !== true) {
      await signOut(auth);
      return message('Email/password benar, tetapi peran guru belum diaktifkan. Buat dokumen users/' + credential.user.uid + ' melalui Admin SDK atau Firebase Console.', 'warning');
    }
    message('Login guru berhasil. Selamat datang!', 'success');
  } catch (error) {
    message('Login gagal: ' + friendlyError(error), 'error');
  } finally { setBusy(button, false); }
});
$('teacherLogout').addEventListener('click', async () => {
  await signOut(auth);
  message('Kamu sudah keluar dari akun guru.');
});

const createStudentAccount = httpsCallable(functions, 'createStudentAccount');
const resetStudentPin = httpsCallable(functions, 'resetStudentPin');
async function createOneStudent(row) {
  const result = await createStudentAccount({
    name: String(row.name || '').trim(),
    studentClass: String(row.studentClass || '').trim(),
    school: String(row.school || '').trim()
  });
  return result.data;
}
function showCredential(data) {
  latestCredential = data;
  $('credentialName').textContent = `${data.name} · ${data.studentClass}`;
  $('credentialCode').textContent = data.code;
  $('credentialPin').textContent = data.pin;
  $('createdCredential').hidden = false;
  $('createdCredential').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
$('createStudent').addEventListener('click', async () => {
  if (currentRole !== 'teacher') return message('Login sebagai guru terlebih dahulu.', 'warning');
  const name = $('newStudentName').value.trim();
  const studentClass = $('newStudentClass').value.trim();
  if (!name || !studentClass) return message('Nama siswa dan kelas wajib diisi.', 'warning');
  const button = $('createStudent'); setBusy(button, true, 'Membuat akun...');
  try {
    const data = await createOneStudent({ name, studentClass, school: $('newStudentSchool').value.trim() });
    bulkCredentials = [data];
    showCredential(data);
    $('downloadCredentials').hidden = false;
    $('newStudentName').value = '';
    await loadStudents();
    message('Akun siswa berhasil dibuat. Simpan PIN ini sekarang.', 'success');
  } catch (error) { message('Gagal membuat akun: ' + friendlyError(error), 'error'); }
  finally { setBusy(button, false); }
});

$('copyCredential').addEventListener('click', async () => {
  if (!latestCredential) return;
  const text = `Nama: ${latestCredential.name}\nKelas: ${latestCredential.studentClass}\nKode siswa: ${latestCredential.code}\nPIN awal: ${latestCredential.pin}`;
  try { await navigator.clipboard.writeText(text); message('Informasi akun berhasil disalin.', 'success'); }
  catch { message('Browser tidak mengizinkan salin otomatis. Silakan salin kode dan PIN yang tampil.', 'warning'); }
});

$('studentFile').addEventListener('change', () => {
  const file = $('studentFile').files?.[0];
  $('fileName').textContent = file ? file.name : 'Belum ada file dipilih.';
});
$('downloadTemplate').addEventListener('click', () => {
  if (!window.XLSX) return message('Library Excel belum termuat. Periksa koneksi internet.', 'error');
  const ws = XLSX.utils.aoa_to_sheet([['Nama','Kelas','Sekolah'],['Aulia Putri','VIII A','SMP Contoh'],['Bima Pratama','VIII A','SMP Contoh']]);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Daftar Siswa');
  XLSX.writeFile(wb, 'Template_Akun_Siswa_BangunRuangAR.xlsx');
});
$('importStudents').addEventListener('click', async () => {
  if (currentRole !== 'teacher') return message('Login sebagai guru terlebih dahulu.', 'warning');
  const file = $('studentFile').files?.[0];
  if (!file) return message('Pilih file Excel atau CSV terlebih dahulu.', 'warning');
  if (!window.XLSX) return message('Library Excel belum termuat. Periksa koneksi internet.', 'error');
  const button = $('importStudents'); setBusy(button, true, 'Membaca daftar...');
  bulkCredentials = [];
  $('downloadCredentials').hidden = true;
  try {
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data, { type: 'array' });
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
    const normalized = rows.map(row => {
      const keys = Object.keys(row);
      const pick = (...names) => {
        const key = keys.find(k => names.includes(k.toLowerCase().trim()));
        return key ? row[key] : '';
      };
      return { name: pick('nama','nama lengkap','name'), studentClass: pick('kelas','class'), school: pick('sekolah','school') };
    }).filter(row => String(row.name).trim() && String(row.studentClass).trim());
    if (!normalized.length) throw new Error('Tidak ada baris valid. Gunakan kolom Nama dan Kelas.');
    if (normalized.length > 100) throw new Error('Maksimal 100 akun per proses impor. Bagi file menjadi beberapa bagian.');
    let success = 0; const failures = [];
    for (const [index, row] of normalized.entries()) {
      try {
        const created = await createOneStudent(row);
        success++;
        bulkCredentials.push(created);
      } catch (error) {
        failures.push(`${row.name}: ${friendlyError(error)}`);
      }
    }
    await loadStudents();
    if (bulkCredentials.length) {
      showCredential(bulkCredentials[0]);
      $('downloadCredentials').hidden = false;
      message(`${success} akun berhasil dibuat. Unduh daftar kode dan PIN sekarang; PIN tidak dapat dilihat kembali.`, failures.length ? 'warning' : 'success');
    } else {
      message(`Tidak ada akun berhasil dibuat${failures.length ? '; periksa format dan izin guru.' : '.'}`, 'warning');
    }
    if (failures.length) console.warn('Gagal impor siswa:', failures);
  } catch (error) { message('Impor gagal: ' + friendlyError(error), 'error'); }
  finally { setBusy(button, false); }
});

async function loadStudents() {
  if (!currentUser || currentRole !== 'teacher') return;
  const list = $('studentList');
  list.innerHTML = '<p class="empty-state">Memuat daftar siswa...</p>';
  try {
    const q = query(collection(db, 'students'), where('teacherUid', '==', currentUser.uid));
    const snap = await getDocs(q);
    if (snap.empty) { list.innerHTML = '<p class="empty-state">Belum ada akun siswa. Buat akun pertama melalui formulir di atas.</p>'; return; }
    list.innerHTML = '';
    snap.docs.sort((a,b) => (a.data().name || '').localeCompare(b.data().name || '', 'id')).forEach(studentDoc => {
      const student = studentDoc.data();
      const row = document.createElement('div'); row.className = 'student-row';
      const info = document.createElement('div');
      const name = document.createElement('strong'); name.textContent = student.name || 'Siswa';
      const meta = document.createElement('small'); meta.textContent = `${student.code || 'Tanpa kode'} · ${student.studentClass || '-'} · ${student.active ? 'Aktif' : 'Nonaktif'}`;
      info.append(name, meta);
      const reset = document.createElement('button'); reset.className = 'btn btn-peach'; reset.type = 'button'; reset.textContent = 'Reset PIN';
      reset.addEventListener('click', async () => {
        if (!confirm(`Buat PIN baru untuk ${student.name}? PIN lama tidak dapat digunakan lagi.`)) return;
        setBusy(reset, true, 'Memproses...');
        try {
          const result = await resetStudentPin({ studentUid: studentDoc.id });
          bulkCredentials = [{ ...result.data, studentClass: student.studentClass }];
          showCredential(bulkCredentials[0]);
          $('downloadCredentials').hidden = false;
          message('PIN baru berhasil dibuat. Berikan kepada siswa secara pribadi.', 'success');
        } catch (error) { message('Reset PIN gagal: ' + friendlyError(error), 'error'); }
        finally { setBusy(reset, false); }
      });
      row.append(info, reset); list.append(row);
    });
  } catch (error) { list.innerHTML = '<p class="empty-state">Daftar siswa tidak dapat dimuat: ' + friendlyError(error) + '</p>'; }
}
$('refreshStudents').addEventListener('click', loadStudents);

// Siswa masuk dengan kode + PIN, lalu memperoleh Firebase Custom Token.
$('studentLogin').addEventListener('click', async () => {
  const code = $('studentCode').value.trim().toUpperCase();
  const pin = $('studentPin').value.trim();
  if (!/^BR[A-Z0-9]{5}$/.test(code) || !/^\d{6}$/.test(pin)) return message('Masukkan kode siswa dan PIN yang benar (6 angka).', 'warning');
  const button = $('studentLogin'); setBusy(button, true, 'Memverifikasi...');
  try {
    const loginStudent = httpsCallable(functions, 'loginStudentWithCode');
    const result = await loginStudent({ code, pin });
    await signInWithCustomToken(auth, result.data.token);
    studentMustChangePin = !!result.data.student.mustChangePin;
    $('studentJoinArea').hidden = studentMustChangePin;
    $('changePinArea').hidden = !studentMustChangePin;
    $('studentWelcomeName').textContent = `Halo, ${result.data.student.name}!`;
    $('studentWelcomeClass').textContent = result.data.student.studentClass || 'Sobat Geometri';
    $('studentPin').value = '';
    message(studentMustChangePin ? 'Login berhasil. Silakan ganti PIN awal sebelum melanjutkan.' : 'Login siswa berhasil. Masukkan kode sesi dari guru.', 'success');
  } catch (error) { message('Login siswa gagal: ' + friendlyError(error), 'error'); }
  finally { setBusy(button, false); }
});

$('changeStudentPin').addEventListener('click', async () => {
  const pin = $('newStudentPin').value.trim();
  const confirmPin = $('confirmStudentPin').value.trim();
  if (!/^\\d{6}$/.test(pin)) return message('PIN baru harus terdiri dari enam angka.', 'warning');
  if (pin !== confirmPin) return message('Konfirmasi PIN belum sama.', 'warning');
  try {
    const changePin = httpsCallable(functions, 'changeStudentPin');
    await changePin({ pin });
    studentMustChangePin = false;
    $('changePinArea').hidden = true;
    $('studentJoinArea').hidden = false;
    $('newStudentPin').value = ''; $('confirmStudentPin').value = '';
    message('PIN berhasil diganti. Sekarang masukkan kode sesi dari guru.', 'success');
  } catch (error) { message('Gagal mengganti PIN: ' + friendlyError(error), 'error'); }
});

$('downloadCredentials').addEventListener('click', () => {
  if (!window.XLSX || !bulkCredentials.length) return message('Tidak ada daftar kredensial untuk diunduh.', 'warning');
  const rows = [['Nama','Kelas','Kode Siswa','PIN Awal'], ...bulkCredentials.map(x => [x.name, x.studentClass, x.code, x.pin])];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Kredensial Siswa');
  XLSX.writeFile(wb, 'Kredensial_Siswa_BangunRuangAR.xlsx');
  message('Daftar kode dan PIN berhasil diunduh. Simpan dengan aman dan hapus salinan yang tidak diperlukan.', 'success');
});

$('createSession').addEventListener('click', async () => {
  if (currentRole !== 'teacher') return message('Masuk sebagai guru terlebih dahulu.', 'warning');
  const className = $('className').value.trim(), lessonName = $('lessonName').value.trim();
  const duration = Number($('duration').value);
  if (!className || !lessonName) return message('Isi kelas dan materi pembelajaran.', 'warning');
  if (!Number.isInteger(duration) || duration < 5 || duration > 240) return message('Durasi harus 5–240 menit.', 'warning');
  try {
    const code = 'BR' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[n % 36]).join('');
    const ref = await addDoc(collection(db, 'classSessions'), { teacherUid: currentUser.uid, code, className, lessonName, durationMinutes: duration, status: 'created', createdAt: serverTimestamp() });
    joinedSession = ref.id;
    $('sessionCode').textContent = code;
    $('sessionMeta').textContent = `${className} · ${lessonName} · ${duration} menit`;
    $('sessionCreated').hidden = false;
    $('startSession').hidden = false; $('endSession').hidden = true;
    message('Kode sesi berhasil dibuat. Bagikan kepada siswa.', 'success');
  } catch (error) { message('Gagal membuat sesi: ' + friendlyError(error), 'error'); }
});
$('startSession').addEventListener('click', async () => {
  if (!joinedSession || currentRole !== 'teacher') return;
  try {
    await updateDoc(doc(db, 'classSessions', joinedSession), { status: 'active', startedAt: serverTimestamp() });
    $('startSession').hidden = true; $('endSession').hidden = false;
    message('Sesi pembelajaran dimulai.', 'success');
  } catch (error) { message('Gagal memulai sesi: ' + friendlyError(error), 'error'); }
});
$('endSession').addEventListener('click', async () => {
  if (!joinedSession || currentRole !== 'teacher') return;
  try {
    await updateDoc(doc(db, 'classSessions', joinedSession), { status: 'ended', endedAt: serverTimestamp(), reportRequested: true });
    $('endSession').hidden = true;
    message('Sesi diakhiri. Backend akan memproses laporan jika sudah di-deploy dan dikonfigurasi.', 'success');
  } catch (error) { message('Gagal mengakhiri sesi: ' + friendlyError(error), 'error'); }
});

$('joinSession').addEventListener('click', async () => {
  if (!auth.currentUser || auth.currentUser.isAnonymous) return message('Login siswa terlebih dahulu menggunakan kode dan PIN.', 'warning');
  const code = $('joinCode').value.trim().toUpperCase();
  if (!code) return message('Masukkan kode sesi dari guru.', 'warning');
  try {
    const q = query(collection(db, 'classSessions'), where('code', '==', code), where('status', 'in', ['created', 'active']));
    const snap = await getDocs(q);
    if (snap.empty) return message('Kode sesi tidak ditemukan atau sudah berakhir.', 'warning');
    const session = snap.docs[0];
    joinedSession = session.id;
    $('studentStatus').hidden = false;
    $('studentStatus').textContent = `Sesi ditemukan: ${session.data().className || 'Kelas'} · ${session.data().lessonName || 'Pembelajaran'}. Tunggu guru memulai sesi.`;
    $('focusInstructions').hidden = false;
    message('Kode sesi valid. Baca instruksi perangkat.', 'success');
  } catch (error) { message('Tidak dapat bergabung: ' + friendlyError(error), 'error'); }
});
$('focusConfirmed').addEventListener('change', event => $('confirmReady').disabled = !event.target.checked);
$('confirmReady').addEventListener('click', async () => {
  if (!joinedSession || !auth.currentUser || auth.currentUser.isAnonymous) return message('Login siswa dan pilih sesi terlebih dahulu.', 'warning');
  try {
    const sessionSnap = await getDoc(doc(db, 'classSessions', joinedSession));
    if (!sessionSnap.exists() || sessionSnap.data().status !== 'active') return message('Guru belum memulai sesi. Tunggu instruksi guru.', 'warning');
    const studentId = auth.currentUser.uid;
    const studentSnap = await getDoc(doc(db, 'students', studentId));
    if (!studentSnap.exists() || studentSnap.data().active !== true) return message('Profil akun siswa tidak ditemukan atau tidak aktif.', 'error');
    const student = studentSnap.data();
    await setDoc(doc(db, 'classSessions', joinedSession, 'participants', studentId), {
      studentId, name: student.name, studentClass: student.studentClass,
      status: 'active', joinedAt: serverTimestamp(), lastHeartbeat: serverTimestamp(), visibility: document.visibilityState
    }, { merge: true });
    sessionStorage.setItem('br_active_session_id', joinedSession);
    $('focusInstructions').hidden = true; $('activeSession').hidden = false;
    $('activeSessionInfo').textContent = `${sessionSnap.data().lessonName} · ${sessionSnap.data().durationMinutes} menit`;
    heartbeatTimer = setInterval(() => sendHeartbeat(joinedSession, studentId), 30000);
    visibilityHandler = () => logVisibility(joinedSession, studentId);
    document.addEventListener('visibilitychange', visibilityHandler);
    message('Kamu sudah bergabung. Selamat belajar!', 'success');
  } catch (error) { message('Gagal mengonfirmasi kesiapan: ' + friendlyError(error), 'error'); }
});
async function sendHeartbeat(sessionId, studentId) {
  try {
    $('connectionState').textContent = 'Terhubung · ' + new Date().toLocaleTimeString('id-ID');
    await addDoc(collection(db, 'classSessions', sessionId, 'activityLogs'), { studentId, event: 'heartbeat', visibility: document.visibilityState, at: serverTimestamp() });
  } catch { $('connectionState').textContent = 'Koneksi terganggu'; }
}
async function logVisibility(sessionId, studentId) {
  try {
    await addDoc(collection(db, 'classSessions', sessionId, 'activityLogs'), { studentId, event: document.visibilityState === 'visible' ? 'page_visible' : 'page_hidden', visibility: document.visibilityState, at: serverTimestamp() });
  } catch { /* tidak menyimpulkan aplikasi yang dibuka */ }
}
window.addEventListener('beforeunload', () => {
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
});
