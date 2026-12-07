import { firebaseConfig } from './firebase-config.js';
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, signInWithEmailAndPassword,
  onAuthStateChanged, signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore, collection, addDoc, doc, getDoc, getDocs, query,
  where, updateDoc, serverTimestamp, onSnapshot, orderBy, limit
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

const $ = (id) => document.getElementById(id);
const REGION = 'asia-southeast2';
let app, auth, db, functions, currentUser = null, currentRole = null;
let joinedSession = null;
let latestCredential = null;
let stopSessionsWatch = null, stopReportsWatch = null;
let stopParticipantsWatch = null, stopActivityWatch = null;
let selectedMonitorSession = null;
let latestReports = [];
let bulkCredentials = [];
const configured = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);

function message(text, type = 'info') {
  const el = $('message');
  if (!el) return;

  // Notifikasi tetap tampil sampai pengguna menutupnya secara manual.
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


function stopMonitorDetailWatches() {
  if (stopParticipantsWatch) stopParticipantsWatch();
  if (stopActivityWatch) stopActivityWatch();
  stopParticipantsWatch = null; stopActivityWatch = null;
}
function activityLabel(event, payload = {}) {
  const title = payload.title || payload.material || payload.activityName || '';
  const labels = {
    material_opened: 'Membuka materi',
    video_opened: 'Menonton video',
    exploration_opened: 'Melakukan eksplorasi 3D',
    practice_completed: 'Menyelesaikan latihan soal',
    quiz_completed: 'Menyelesaikan kuis',
    game_completed: 'Menyelesaikan misi Games',
    reflection_saved: 'Menyimpan refleksi',
    page_visible: 'Kembali ke halaman belajar',
    page_hidden: 'Meninggalkan tab belajar',
    activity: 'Melakukan aktivitas belajar'
  };
  const label = labels[event] || 'Aktivitas belajar';
  return title ? `${label}: ${title}` : label;
}
function participantIsOnline(participant) {
  const stamp = participant.lastHeartbeat?.toMillis ? participant.lastHeartbeat.toMillis() : 0;
  return participant.status === 'active' && stamp > 0 && (Date.now() - stamp) < 90000;
}
function renderMonitorActivity(participants, logs) {
  const host = $('monitorActivityList');
  if (!host) return;
  const byStudent = new Map();
  logs.filter(log => log.event !== 'heartbeat').forEach(log => {
    const id = log.studentId || 'unknown';
    const previous = byStudent.get(id) || { count: 0, last: null, events: {} };
    previous.count += 1;
    previous.events[log.event || 'activity'] = (previous.events[log.event || 'activity'] || 0) + 1;
    const millis = log.at?.toMillis ? log.at.toMillis() : 0;
    if (!previous.last || millis > previous.last.millis) previous.last = {
      millis, event: log.event || 'activity', payload: log.payload || {}
    };
    byStudent.set(id, previous);
  });
  const participantCount = participants.length;
  const activeCount = participants.filter(participantIsOnline).length;
  $('monitorParticipantCount').textContent = String(participantCount);
  $('monitorEventCount').textContent = String(logs.length);
  if (!participants.length) {
    host.innerHTML = '<p class="empty-state">Belum ada siswa yang bergabung pada sesi ini.</p>';
    return;
  }
  host.replaceChildren();
  participants.forEach(p => {
    const stat = byStudent.get(p.studentId) || { count: 0, last: null };
    const row = document.createElement('article'); row.className = 'monitor-activity-row';
    const details = document.createElement('div');
    const name = document.createElement('strong'); name.textContent = p.name || 'Siswa';
    const meta = document.createElement('small');
    const lastText = stat.last
      ? `${activityLabel(stat.last.event, stat.last.payload)} · ${new Date(stat.last.millis).toLocaleString('id-ID')}`
      : 'Belum ada aktivitas materi/penilaian yang tercatat';
    meta.textContent = `${p.studentClass || '-'} · ${stat.count} aktivitas · Terakhir: ${lastText}`;
    details.append(name, meta);
    const status = document.createElement('span'); status.className = 'monitor-status';
    status.textContent = participantIsOnline(p) ? 'Online' : (p.status === 'left' ? 'Keluar' : 'Tidak aktif');
    status.classList.toggle('is-offline', !participantIsOnline(p));
    row.append(details, status); host.append(row);
  });
}
function watchMonitorSession(sessionId, sessionData) {
  stopMonitorDetailWatches();
  selectedMonitorSession = sessionId;
  $('monitorSelectedSession').textContent = `${sessionData.className || 'Kelas'} · ${sessionData.lessonName || 'Materi'} · ${sessionData.status || '—'}`;
  $('monitorActivityList').innerHTML = '<p class="empty-state">Memuat aktivitas sesi...</p>';
  const participantsRef = collection(db, 'classSessions', sessionId, 'participants');
  const logsRef = collection(db, 'classSessions', sessionId, 'activityLogs');
  let participants = [], logs = [];
  const render = () => renderMonitorActivity(participants, logs);
  stopParticipantsWatch = onSnapshot(participantsRef, snap => { participants = snap.docs.map(d => ({ id: d.id, ...d.data() })); render(); }, error => {
    $('monitorActivityList').textContent = 'Peserta tidak dapat dimuat: ' + friendlyError(error);
  });
  stopActivityWatch = onSnapshot(query(logsRef, orderBy('at', 'desc'), limit(200)), snap => {
    logs = snap.docs.map(d => d.data());
    render();
  }, error => {
    $('monitorActivityList').textContent = 'Aktivitas tidak dapat dimuat: ' + friendlyError(error);
  });
}
function loadTeacherMonitoring() {
  if (!db || !currentUser || currentRole !== 'teacher') return;
  if (stopSessionsWatch) stopSessionsWatch();
  $('monitorSessionList').innerHTML = '<p class="empty-state">Memuat sesi pembelajaran...</p>';
  const sessionsQuery = query(collection(db, 'classSessions'), where('teacherUid', '==', currentUser.uid));
  stopSessionsWatch = onSnapshot(sessionsQuery, snap => {
    const sessions = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a,b) => ((b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
    $('monitorActiveCount').textContent = String(sessions.filter(s => s.status === 'active').length);
    if (!sessions.length) {
      $('monitorSessionList').innerHTML = '<p class="empty-state">Belum ada sesi. Buat sesi belajar terlebih dahulu.</p>';
      $('monitorParticipantCount').textContent = '0'; $('monitorEventCount').textContent = '0';
      stopMonitorDetailWatches(); selectedMonitorSession = null;
      return;
    }
    const host = $('monitorSessionList'); host.replaceChildren();
    sessions.forEach(session => {
      const button = document.createElement('button'); button.type = 'button';
      button.className = 'monitor-session-button' + (session.id === selectedMonitorSession ? ' selected' : '');
      const title = document.createElement('strong'); title.textContent = `${session.className || 'Kelas'} · ${session.lessonName || 'Materi'}`;
      const meta = document.createElement('small');
      meta.textContent = `${session.code || '-'} · ${session.durationMinutes || '-'} menit · ${session.status || '—'}`;
      button.append(title, meta);
      button.addEventListener('click', () => {
        host.querySelectorAll('.monitor-session-button').forEach(el => el.classList.remove('selected'));
        button.classList.add('selected'); watchMonitorSession(session.id, session);
      });
      host.append(button);
    });
    const selected = sessions.find(s => s.id === selectedMonitorSession) || sessions[0];
    const selectedButton = [...host.children].find((_,i) => sessions[i]?.id === selected.id);
    selectedButton?.classList.add('selected');
    if (selected.id !== selectedMonitorSession) watchMonitorSession(selected.id, selected);
  }, error => {
    $('monitorSessionList').textContent = 'Sesi tidak dapat dimuat: ' + friendlyError(error);
  });
}
function loadTeacherReports() {
  if (!db || !currentUser || currentRole !== 'teacher') return;
  if (stopReportsWatch) stopReportsWatch();
  $('reportList').innerHTML = '<p class="empty-state">Memuat laporan...</p>';
  const reportsQuery = query(collection(db, 'sessionReports'), where('teacherUid', '==', currentUser.uid));
  stopReportsWatch = onSnapshot(reportsQuery, snap => {
    latestReports = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a,b) => ((b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
    const host = $('reportList'); host.replaceChildren();
    if (!latestReports.length) {
      host.innerHTML = '<p class="empty-state">Belum ada laporan. Laporan diproses setelah sesi berakhir dan peserta memiliki catatan keikutsertaan.</p>';
      return;
    }
    latestReports.forEach(report => {
      const row = document.createElement('article'); row.className = 'report-row';
      const details = document.createElement('div');
      const title = document.createElement('strong'); title.textContent = report.studentName || report.studentId || 'Laporan siswa';
      const meta = document.createElement('small'); meta.textContent = `Sesi: ${report.sessionId || '-'} · ${report.status || 'diproses'}`;
      details.append(title, meta);
      const state = document.createElement('span'); state.className = 'monitor-status'; state.textContent = report.status || '—';
      row.append(details,state); host.append(row);
    });
  }, error => { $('reportList').textContent = 'Laporan tidak dapat dimuat: ' + friendlyError(error); });
}

if (configured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app, REGION);
  onAuthStateChanged(auth, async user => {
    currentUser = user;
    if (!user) {
      [stopSessionsWatch, stopReportsWatch].forEach(stop => { if (stop) stop(); });
      stopSessionsWatch = stopReportsWatch = null; stopMonitorDetailWatches();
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
        $('teacherLogout').hidden = false;
        $('teacherWelcome').hidden = false;
        $('teacherWelcome').textContent = 'Sesi siswa sedang aktif. Masuk dengan akun guru untuk beralih, atau pilih Keluar.';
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
        loadTeacherMonitoring(); loadTeacherReports();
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
  [stopSessionsWatch, stopReportsWatch].forEach(stop => { if (stop) stop(); });
  stopSessionsWatch = stopReportsWatch = null; stopMonitorDetailWatches();
  message('Kamu sudah keluar dari akun guru.');
});

const createStudentAccount = (...args) => { if (!functions) throw new Error('Firebase belum dikonfigurasi.'); return httpsCallable(functions, 'createStudentAccount')(...args); };
const resetStudentPin = (...args) => { if (!functions) throw new Error('Firebase belum dikonfigurasi.'); return httpsCallable(functions, 'resetStudentPin')(...args); };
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
if ($('importStudents')) $('importStudents').addEventListener('click', async () => {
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
$('refreshMonitoring')?.addEventListener('click', loadTeacherMonitoring);
$('refreshReports')?.addEventListener('click', loadTeacherReports);
$('openSessionControls')?.addEventListener('click', () => {
  activateTab('sessionsPanel');
  document.querySelector('.session-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

$('exportReports')?.addEventListener('click', () => {
  if (!latestReports.length) return message('Belum ada data laporan untuk diunduh.', 'warning');
  const columns = ['Nama Siswa','UID Siswa','ID Sesi','Status','Jumlah Aktivitas','Ringkasan Aktivitas'];
  const escapeCsv = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const rows = latestReports.map(report => [
    report.studentName || '', report.studentId || '', report.sessionId || '',
    report.status || '', report.totalEvents ?? '', JSON.stringify(report.activitySummary || {})
  ]);
  const csv = '\uFEFF' + [columns, ...rows].map(row => row.map(escapeCsv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a'); link.href = url;
  link.download = 'Laporan_Aktivitas_BangunRuangAR.csv'; link.click();
  URL.revokeObjectURL(url);
});
