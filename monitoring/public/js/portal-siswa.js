import { firebaseConfig } from './firebase-config.js';
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithCustomToken, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, getDoc, collection, query, where, getDocs, setDoc, addDoc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

const $ = id => document.getElementById(id);
const REGION = 'asia-southeast2';
let app, auth, db, functions, joinedSession = null, heartbeatTimer = null, visibilityHandler = null;

function notify(text, type = 'info') {
  const el = $('message');
  if (!el) return;

  // Notifikasi tidak hilang otomatis; siswa menutupnya dengan tombol ×.
  el.replaceChildren();
  const textNode = document.createElement('span');
  textNode.className = 'message-text';
  textNode.textContent = text;

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'message-close';
  closeButton.setAttribute('aria-label', 'Tutup notifikasi');
  closeButton.title = 'Tutup';
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => el.classList.remove('show'));

  el.append(textNode, closeButton);
  el.dataset.type = type;
  el.classList.add('show');
}
function busy(button, state, label = 'Memproses...') {
  if (!button) return;
  if (state) { button.dataset.label = button.textContent; button.textContent = label; button.disabled = true; }
  else { button.textContent = button.dataset.label || button.textContent; button.disabled = false; }
}
function explainError(error) {
  const code = error?.code || '', raw = error?.message || '';
  if (code.includes('unauthenticated')) return 'Kode siswa atau PIN salah. Periksa kembali, lalu coba lagi.';
  if (code.includes('resource-exhausted')) return 'Terlalu banyak percobaan. Hubungi guru untuk bantuan.';
  if (code.includes('functions/not-found')) return 'Layanan login siswa belum diaktifkan. Administrator perlu deploy Cloud Functions.';
  if (code.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) return 'Akses belum diizinkan. Hubungi guru atau administrator.';
  return raw.replace(/^FirebaseError:\s*/, '') || 'Terjadi kesalahan. Coba kembali.';
}
function showSignedIn(student) {
  $('studentLoginPanel').hidden = true;
  $('studentFlowPanel').hidden = false;
  $('studentLogout').hidden = false;
  $('studentWelcomeName').textContent = `Halo, ${student.name || 'Sobat Geometri'}!`;
  $('studentWelcomeClass').textContent = student.studentClass || 'Sobat Geometri';
  if (student.mustChangePin) $('changePinArea').hidden = false;
  else $('studentJoinArea').hidden = false;
}
if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
  notify('Konfigurasi Firebase belum ditemukan. Periksa firebase-config.js.', 'error');
} else {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app); db = getFirestore(app); functions = getFunctions(app, REGION);
  onAuthStateChanged(auth, async user => {
    if (!user) {
      $('studentLoginPanel').hidden = false;
      $('studentFlowPanel').hidden = true;
      return;
    }
    try {
      const token = await user.getIdTokenResult();
      // Sesi guru dapat aktif pada halaman utama yang sama. Jangan mengakhiri
      // sesi guru hanya karena portal siswa sedang dimuat di iframe.
      if (token.claims.role !== 'student') {
        // Form login tetap ditampilkan. signInWithCustomToken akan mengganti
        // sesi Authentication yang sedang aktif menjadi sesi siswa.
        $('studentLoginPanel').hidden = false;
        $('studentFlowPanel').hidden = true;
        $('studentLogout').hidden = true;
        $('changePinArea').hidden = true;
        $('studentJoinArea').hidden = true;
        $('studentStatus').hidden = true;
        $('focusInstructions').hidden = true;
        $('activeSession').hidden = true;
        notify('Sesi guru terdeteksi. Masukkan kode dan PIN siswa untuk beralih ke akun siswa.', 'warning');
        return;
      }
      const snap = await getDoc(doc(db, 'students', user.uid));
      if (!snap.exists() || snap.data().active !== true) { await signOut(auth); notify('Akun siswa tidak aktif. Hubungi guru.', 'error'); return; }
      const student = snap.data();
      showSignedIn({ name: student.name, studentClass: student.studentClass, mustChangePin: student.mustChangePin === true });
    } catch (error) { notify(explainError(error), 'error'); }
  });
}

$('studentLoginForm').addEventListener('submit', async event => {
  event.preventDefault();
  const code = $('studentCode').value.trim().toUpperCase(), pin = $('studentPin').value.trim();
  if (!/^BR[A-Z0-9]{5}$/.test(code) || !/^\d{6}$/.test(pin)) return notify('Masukkan kode siswa yang benar dan PIN enam angka.', 'warning');
  const button = $('studentLogin'); busy(button, true, 'Memeriksa akun...');
  try {
    const login = httpsCallable(functions, 'loginStudentWithCode');
    const result = await login({ code, pin });
    await signInWithCustomToken(auth, result.data.token);
    $('studentPin').value = '';
    showSignedIn(result.data.student);
    notify(result.data.student.mustChangePin ? 'Login berhasil. Silakan buat PIN pribadi.' : 'Berhasil masuk. Masukkan kode sesi dari guru.', 'success');
  } catch (error) { notify('Login gagal: ' + explainError(error), 'error'); }
  finally { busy(button, false); }
});

$('changeStudentPin').addEventListener('click', async () => {
  const pin = $('newStudentPin').value.trim(), confirmPin = $('confirmStudentPin').value.trim();
  if (!/^\d{6}$/.test(pin)) return notify('PIN baru harus terdiri dari enam angka.', 'warning');
  if (pin !== confirmPin) return notify('Kedua PIN belum sama.', 'warning');
  const button = $('changeStudentPin'); busy(button, true, 'Menyimpan PIN...');
  try {
    await httpsCallable(functions, 'changeStudentPin')({ pin });
    $('changePinArea').hidden = true; $('studentJoinArea').hidden = false;
    $('newStudentPin').value = ''; $('confirmStudentPin').value = '';
    notify('PIN pribadi berhasil disimpan. Sekarang masukkan kode sesi.', 'success');
  } catch (error) { notify('Gagal mengganti PIN: ' + explainError(error), 'error'); }
  finally { busy(button, false); }
});

$('studentLogout').addEventListener('click', async () => {
  try {
    if (heartbeatTimer) clearInterval(heartbeatTimer);
    if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
    heartbeatTimer = null;
    visibilityHandler = null;
    const leavingSession = joinedSession || sessionStorage.getItem('br_active_session_id');
    if (leavingSession && auth.currentUser) {
      await updateDoc(doc(db, 'classSessions', leavingSession, 'participants', auth.currentUser.uid), {
        status: 'left', lastHeartbeat: serverTimestamp()
      }).catch(() => {});
    }
    joinedSession = null;
    sessionStorage.removeItem('br_active_session_id');
    await signOut(auth);
    $('studentLoginPanel').hidden = false;
    $('studentFlowPanel').hidden = true;
    $('studentLogout').hidden = true;
    $('changePinArea').hidden = true;
    $('studentJoinArea').hidden = true;
    $('studentStatus').hidden = true;
    $('focusInstructions').hidden = true;
    $('activeSession').hidden = true;
    $('studentCode').value = '';
    $('studentPin').value = '';
    notify('Kamu sudah keluar dari akun siswa.', 'success');
  } catch (error) {
    notify('Tidak dapat keluar dari akun: ' + explainError(error), 'error');
  }
});

$('joinSession').addEventListener('click', async () => {
  if (!auth.currentUser || auth.currentUser.isAnonymous) return notify('Masuk sebagai siswa terlebih dahulu.', 'warning');
  const code = $('joinCode').value.trim().toUpperCase();
  if (!code) return notify('Masukkan kode sesi dari guru.', 'warning');
  try {
    const q = query(collection(db, 'classSessions'), where('code', '==', code), where('status', 'in', ['created', 'active']));
    const snap = await getDocs(q);
    if (snap.empty) return notify('Kode sesi tidak ditemukan atau sudah berakhir.', 'warning');
    joinedSession = snap.docs[0].id;
    const session = snap.docs[0].data();
    $('studentStatus').hidden = false;
    $('studentStatus').textContent = `Sesi ditemukan: ${session.className || 'Kelas'} · ${session.lessonName || 'Pembelajaran'}. Tunggu guru memulai sesi.`;
    $('focusInstructions').hidden = false;
    notify('Kode sesi valid. Baca instruksi perangkat.', 'success');
  } catch (error) { notify('Tidak dapat bergabung: ' + explainError(error), 'error'); }
});
$('focusConfirmed').addEventListener('change', event => $('confirmReady').disabled = !event.target.checked);
$('confirmReady').addEventListener('click', async () => {
  if (!joinedSession || !auth.currentUser) return notify('Masuk dan pilih sesi terlebih dahulu.', 'warning');
  try {
    const sessionSnap = await getDoc(doc(db, 'classSessions', joinedSession));
    if (!sessionSnap.exists() || sessionSnap.data().status !== 'active') return notify('Guru belum memulai sesi. Tunggu instruksi guru.', 'warning');
    const uid = auth.currentUser.uid, studentSnap = await getDoc(doc(db, 'students', uid));
    if (!studentSnap.exists() || studentSnap.data().active !== true) return notify('Profil siswa tidak aktif.', 'error');
    const student = studentSnap.data();
    const participantRef = doc(db, 'classSessions', joinedSession, 'participants', uid);
    const participantSnap = await getDoc(participantRef);
    const participantUpdate = {
      status: 'active',
      lastHeartbeat: serverTimestamp(),
      visibility: document.visibilityState
    };

    // Dokumen peserta yang sudah ada hanya boleh diperbarui pada field
    // yang diizinkan Firestore Rules. joinedAt hanya ditulis saat pertama kali.
    if (participantSnap.exists()) {
      await updateDoc(participantRef, participantUpdate);
    } else {
      await setDoc(participantRef, {
        studentId: uid,
        name: student.name,
        studentClass: student.studentClass,
        ...participantUpdate,
        joinedAt: serverTimestamp()
      });
    }

    if (heartbeatTimer) clearInterval(heartbeatTimer);
    if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
    sessionStorage.setItem('br_active_session_id', joinedSession);
    $('focusInstructions').hidden = true; $('activeSession').hidden = false;
    $('activeSessionInfo').textContent = `${sessionSnap.data().lessonName} · ${sessionSnap.data().durationMinutes} menit`;
    heartbeatTimer = setInterval(() => sendHeartbeat(joinedSession, uid), 30000);
    visibilityHandler = () => logVisibility(joinedSession, uid);
    document.addEventListener('visibilitychange', visibilityHandler);
    notify('Kamu sudah bergabung. Selamat belajar!', 'success');
  } catch (error) { notify('Gagal mengonfirmasi kesiapan: ' + explainError(error), 'error'); }
});
async function sendHeartbeat(sessionId, studentId) {
  try {
    await updateDoc(doc(db, 'classSessions', sessionId, 'participants', studentId), {
      status: 'active',
      lastHeartbeat: serverTimestamp(),
      visibility: document.visibilityState
    });
    $('connectionState').textContent = 'Terhubung · ' + new Date().toLocaleTimeString('id-ID');
  } catch {
    $('connectionState').textContent = 'Koneksi terganggu atau sesi telah berakhir';
  }
}
async function logVisibility(sessionId, studentId) {
  try {
    await updateDoc(doc(db, 'classSessions', sessionId, 'participants', studentId), {
      lastHeartbeat: serverTimestamp(),
      visibility: document.visibilityState
    });
    await addDoc(collection(db, 'classSessions', sessionId, 'activityLogs'), {
      studentId,
      event: document.visibilityState === 'visible' ? 'page_visible' : 'page_hidden',
      visibility: document.visibilityState,
      at: serverTimestamp()
    });
  } catch {}
}
window.addEventListener('beforeunload', () => { if (heartbeatTimer) clearInterval(heartbeatTimer); if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler); });
