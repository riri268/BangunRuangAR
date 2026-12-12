import { auth, db, configured } from './firebase-client.js';
import { signInAnonymously, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  doc, getDoc, setDoc, updateDoc, writeBatch, collection,
  addDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { pinProof } from './spark-session.js';

const $ = id => document.getElementById(id);
let joinedSession = null;
let heartbeatTimer = null;
let visibilityHandler = null;
console.info('[BangunRuangAR] BR_SPARK_SESSION_VERSION=2026-12-12-r1');

function notify(text, type = 'info') {
  const el = $('message'); if (!el) return;
  el.replaceChildren();
  const span = document.createElement('span'); span.className = 'message-text'; span.textContent = text;
  const close = document.createElement('button'); close.type = 'button'; close.className = 'message-close'; close.setAttribute('aria-label', 'Tutup notifikasi'); close.textContent = '×';
  close.addEventListener('click', () => el.classList.remove('show'));
  el.append(span, close); el.dataset.type = type; el.classList.add('show');
}
function busy(button, state, label = 'Memproses...') {
  if (!button) return;
  if (state) { button.dataset.label = button.textContent; button.textContent = label; button.disabled = true; }
  else { button.textContent = button.dataset.label || button.textContent; button.disabled = false; }
}
function explainError(error) {
  const code = error?.code || '';
  if (code.includes('permission-denied')) return 'Kode sesi atau PIN kelas tidak sesuai, atau sesi belum dapat diakses. Periksa kembali informasi dari guru.';
  if (code.includes('already-exists')) return 'Profil pada perangkat ini sudah terdaftar. Muat ulang halaman.';
  if (code.includes('unauthenticated')) return 'Autentikasi siswa belum aktif. Aktifkan metode Anonymous di Firebase Authentication.';
  return error?.message?.replace(/^FirebaseError:\s*/, '') || 'Terjadi kesalahan. Periksa koneksi lalu coba kembali.';
}
function showLogin() {
  $('studentLoginPanel').hidden = false;
  $('studentFlowPanel').hidden = true;
  $('studentLogout').hidden = true;
  $('studentProfileArea').hidden = true;
  $('studentJoinArea').hidden = true;
  $('focusInstructions').hidden = true;
  $('activeSession').hidden = true;
}
function showProfile(student = {}) {
  $('studentLoginPanel').hidden = true;
  $('studentFlowPanel').hidden = false;
  $('studentLogout').hidden = false;
  $('studentProfileArea').hidden = false;
  $('studentJoinArea').hidden = true;
  $('focusInstructions').hidden = true;
  $('activeSession').hidden = true;
  $('profileName').value = student.name || '';
  $('profileNickname').value = student.nickname || '';
  $('profileClass').value = student.studentClass || '';
  $('profileClass').readOnly = true;
  $('profileSchool').value = student.school || '';
  if (student.avatar) {
    const radio = document.querySelector(`input[name="studentAvatar"][value="${CSS.escape(student.avatar)}"]`);
    if (radio) radio.checked = true;
  }
}
function showReady(student = {}, needsSession = false) {
  $('studentLoginPanel').hidden = true;
  $('studentFlowPanel').hidden = false;
  $('studentLogout').hidden = false;
  $('studentProfileArea').hidden = true;
  $('changePinArea').hidden = true;
  $('studentJoinArea').hidden = !needsSession;
  $('studentWelcomeName').textContent = `Halo, ${student.nickname || student.name || 'Sobat Geometri'}!`;
  $('studentWelcomeClass').textContent = student.studentClass || '';
  $('focusInstructions').hidden = needsSession;
  $('activeSession').hidden = true;
}

if (!configured || !auth || !db) {
  notify('Firebase belum dikonfigurasi. Periksa firebase-config.js.', 'error');
} else {
  onAuthStateChanged(auth, async user => {
    if (!user || !user.isAnonymous) { showLogin(); return; }
    try {
      const studentSnap = await getDoc(doc(db, 'students', user.uid));
      if (!studentSnap.exists() || studentSnap.data().active !== true) { showLogin(); return; }
      const student = studentSnap.data();
      if (student.profileComplete !== true) { showProfile(student); return; }
      const lastCode = localStorage.getItem('br_last_session_code') || '';
      if (lastCode) {
        const lookupSnap = await getDoc(doc(db, 'sessionCodes', lastCode));
        if (lookupSnap.exists()) {
          const lookup = lookupSnap.data();
          const lastSessionSnap = await getDoc(doc(db, 'classSessions', lookup.sessionId));
          if (lastSessionSnap.exists() && ['created', 'active'].includes(lastSessionSnap.data().status)
              && lastSessionSnap.data().teacherUid === student.teacherUid) {
            joinedSession = lookup.sessionId;
            showReady(student, false);
            return;
          }
        }
      }
      joinedSession = null;
      showReady(student, true);
    } catch (error) { notify(explainError(error), 'error'); }
  });
}

$('studentLoginForm').addEventListener('submit', async event => {
  event.preventDefault();
  const code = $('studentCode').value.trim().toUpperCase();
  const pin = $('studentPin').value.trim();
  if (!/^BR[A-Z0-9]{6}$/.test(code) || !/^\d{6}$/.test(pin)) return notify('Masukkan Kode Sesi (BR + 6 karakter) dan PIN Kelas enam angka.', 'warning');
  const button = $('studentLogin'); busy(button, true, 'Memeriksa kode dan PIN...');
  try {
    if (auth.currentUser && !auth.currentUser.isAnonymous) await signOut(auth);
    if (!auth.currentUser) await signInAnonymously(auth);
    const uid = auth.currentUser.uid;

    const lookupSnap = await getDoc(doc(db, 'sessionCodes', code));
    if (!lookupSnap.exists()) throw new Error('Kode sesi tidak ditemukan. Minta kode terbaru dari guru.');
    const lookup = lookupSnap.data();
    const sessionId = lookup.sessionId;
    const sessionSnap = await getDoc(doc(db, 'classSessions', sessionId));
    if (!sessionSnap.exists()) throw new Error('Sesi tidak ditemukan. Minta guru membuat sesi baru.');
    const session = sessionSnap.data();
    if (!['created', 'active'].includes(session.status)) throw new Error('Sesi sudah berakhir. Minta guru membuat sesi baru.');

    const proof = await pinProof(lookup.salt, pin);
    const batch = writeBatch(db);
    batch.set(doc(db, 'classSessions', sessionId, 'joinClaims', uid), {
      pinProof: proof,
      createdAt: serverTimestamp()
    });
    batch.set(doc(db, 'students', uid), {
      teacherUid: session.teacherUid,
      sessionId,
      name: '',
      nickname: '',
      studentClass: session.className || '',
      school: '',
      avatar: 'avatar-siswa-1.png',
      active: true,
      profileComplete: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await batch.commit();

    joinedSession = sessionId;
    localStorage.setItem('br_last_session_code', code);
    $('studentCode').value = '';
    $('studentPin').value = '';
    const savedStudent = await getDoc(doc(db, 'students', uid));
    if (savedStudent.exists() && savedStudent.data().profileComplete === true) {
      showReady(savedStudent.data(), false);
      notify(`Berhasil bergabung dengan sesi ${session.className || 'kelas'}.`, 'success');
    } else {
      showProfile({ studentClass: session.className || '' });
      notify(`Kode sesi berhasil diverifikasi. Lengkapi profil untuk ${session.className || 'kelas ini'}.`, 'success');
    }
  } catch (error) {
    notify('Tidak dapat masuk: ' + explainError(error), 'error');
  } finally { busy(button, false); }
});

$('saveStudentProfile').addEventListener('click', async () => {
  if (!auth.currentUser?.isAnonymous || !joinedSession) return notify('Masuk menggunakan Kode Sesi dan PIN kelas terlebih dahulu.', 'warning');
  const name = $('profileName').value.trim();
  const nickname = $('profileNickname').value.trim();
  const school = $('profileSchool').value.trim();
  const avatar = document.querySelector('input[name="studentAvatar"]:checked')?.value || 'avatar-siswa-1.png';
  if (!name || !nickname) return notify('Nama lengkap dan nama panggilan wajib diisi.', 'warning');
  const button = $('saveStudentProfile'); busy(button, true, 'Menyimpan profil...');
  try {
    const ref = doc(db, 'students', auth.currentUser.uid);
    await updateDoc(ref, { name, nickname, school, avatar, profileComplete: true, updatedAt: serverTimestamp() });
    const student = { ...(await getDoc(ref)).data() };
    showReady(student);
    try {
      if (window.parent && window.parent !== window && window.parent.location.origin === window.location.origin) {
        if (typeof window.parent.refreshBRAuthRole === 'function') await window.parent.refreshBRAuthRole();
        else window.parent.dispatchEvent(new window.parent.CustomEvent('br-auth-role-refresh'));
        const profile = { uid: auth.currentUser.uid, ...student };
        window.parent.BRAuthState = { role: 'student', profile };
        window.parent.dispatchEvent(new window.parent.CustomEvent('br-auth-role-change', { detail: { role: 'student', profile } }));
      }
    } catch {}
    notify('Profil tersimpan di Firestore. Selanjutnya tunggu guru memulai sesi.', 'success');
  } catch (error) { notify('Profil belum tersimpan: ' + explainError(error), 'error'); }
  finally { busy(button, false); }
});

$('joinSession').addEventListener('click', async () => {
  if (!auth.currentUser?.isAnonymous) return notify('Masuk sebagai siswa terlebih dahulu.', 'warning');
  const code = $('joinCode').value.trim().toUpperCase();
  const pin = $('joinPin').value.trim();
  if (!/^BR[A-Z0-9]{6}$/.test(code) || !/^\d{6}$/.test(pin)) return notify('Masukkan Kode Sesi dan PIN Kelas enam angka.', 'warning');
  const button = $('joinSession'); busy(button, true, 'Memeriksa sesi...');
  try {
    const studentRef = doc(db, 'students', auth.currentUser.uid);
    const studentSnap = await getDoc(studentRef);
    if (!studentSnap.exists() || studentSnap.data().profileComplete !== true) throw new Error('Lengkapi profil siswa terlebih dahulu.');
    const student = studentSnap.data();
    const lookupSnap = await getDoc(doc(db, 'sessionCodes', code));
    if (!lookupSnap.exists()) throw new Error('Kode sesi tidak ditemukan.');
    const lookup = lookupSnap.data();
    const sessionId = lookup.sessionId;
    const sessionSnap = await getDoc(doc(db, 'classSessions', sessionId));
    if (!sessionSnap.exists()) throw new Error('Sesi tidak ditemukan.');
    const session = sessionSnap.data();
    if (!['created', 'active'].includes(session.status)) throw new Error('Sesi sudah berakhir.');
    if (session.teacherUid !== student.teacherUid) throw new Error('Sesi ini dikelola guru yang berbeda dengan profil siswa. Hubungi guru untuk bantuan.');
    const proof = await pinProof(lookup.salt, pin);
    await setDoc(doc(db, 'classSessions', sessionId, 'joinClaims', auth.currentUser.uid), {
      pinProof: proof,
      createdAt: serverTimestamp()
    });
    joinedSession = sessionId;
    localStorage.setItem('br_last_session_code', code);
    $('joinCode').value = '';
    $('joinPin').value = '';
    showReady(student, false);
    notify(`Berhasil bergabung dengan sesi ${session.className || 'kelas'}.`, 'success');
  } catch (error) { notify('Tidak dapat bergabung: ' + explainError(error), 'error'); }
  finally { busy(button, false); }
});

$('focusConfirmed').addEventListener('change', event => { $('confirmReady').disabled = !event.target.checked; });
$('confirmReady').addEventListener('click', async () => {
  if (!joinedSession || !auth.currentUser?.isAnonymous) return notify('Masuk melalui Kode Sesi terlebih dahulu.', 'warning');
  try {
    const sessionSnap = await getDoc(doc(db, 'classSessions', joinedSession));
    if (!sessionSnap.exists() || sessionSnap.data().status !== 'active') return notify('Guru belum memulai sesi. Tunggu sampai guru menekan Mulai Pembelajaran.', 'warning');
    const uid = auth.currentUser.uid;
    const studentSnap = await getDoc(doc(db, 'students', uid));
    if (!studentSnap.exists() || studentSnap.data().profileComplete !== true) return notify('Lengkapi profil terlebih dahulu.', 'warning');
    const student = studentSnap.data();
    const participantRef = doc(db, 'classSessions', joinedSession, 'participants', uid);
    const participantSnap = await getDoc(participantRef);
    const update = { status: 'active', lastHeartbeat: serverTimestamp(), visibility: document.visibilityState };
    if (participantSnap.exists()) await updateDoc(participantRef, update);
    else await setDoc(participantRef, { studentId: uid, name: student.name, studentClass: student.studentClass, ...update, joinedAt: serverTimestamp() });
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
    await updateDoc(doc(db, 'classSessions', sessionId, 'participants', studentId), { status: 'active', lastHeartbeat: serverTimestamp(), visibility: document.visibilityState });
    $('connectionState').textContent = 'Terhubung · ' + new Date().toLocaleTimeString('id-ID');
  } catch { $('connectionState').textContent = 'Koneksi terganggu atau sesi telah berakhir'; }
}
async function logVisibility(sessionId, studentId) {
  try {
    await updateDoc(doc(db, 'classSessions', sessionId, 'participants', studentId), { lastHeartbeat: serverTimestamp(), visibility: document.visibilityState });
    await addDoc(collection(db, 'classSessions', sessionId, 'activityLogs'), { studentId, event: document.visibilityState === 'visible' ? 'page_visible' : 'page_hidden', visibility: document.visibilityState, at: serverTimestamp() });
  } catch {}
}
$('studentLogout').addEventListener('click', async () => {
  if (heartbeatTimer) clearInterval(heartbeatTimer);
  if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
  heartbeatTimer = null; visibilityHandler = null;
  const sessionId = joinedSession || sessionStorage.getItem('br_active_session_id');
  if (sessionId && auth.currentUser) await updateDoc(doc(db, 'classSessions', sessionId, 'participants', auth.currentUser.uid), { status: 'left', lastHeartbeat: serverTimestamp() }).catch(() => {});
  joinedSession = null; sessionStorage.removeItem('br_active_session_id'); localStorage.removeItem('br_last_session_code');
  await signOut(auth); showLogin(); notify('Kamu sudah keluar. Profil tersimpan, tetapi login berikutnya pada perangkat ini akan membuat identitas sesi baru.', 'success');
});
window.addEventListener('beforeunload', () => { if (heartbeatTimer) clearInterval(heartbeatTimer); if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler); });
