import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import { getFirestore, doc, getDoc, collection, query, where, getDocs } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-functions.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app, 'asia-southeast2');
const createStudentAccount = httpsCallable(functions, 'createStudentAccount');
const resetStudentPin = httpsCallable(functions, 'resetStudentPin');
const $ = (id) => document.getElementById(id);
let selectedRows = [];
let latestCredentials = [];
let currentTeacher = null;

function notify(message, error = false) {
  const el = $('notice'); el.textContent = message; el.className = `notice show${error ? ' error' : ''}`;
  window.clearTimeout(notify.timer); notify.timer = window.setTimeout(() => el.className = 'notice', 4200);
}
function showCredentials(rows) {
  latestCredentials = rows;
  $('resultCard').hidden = false;
  $('credentialResults').innerHTML = rows.map((r) => `<div class="credential"><b>${escapeHtml(r.name)}</b> <span class="muted">· ${escapeHtml(r.studentClass)}</span><div class="credential-grid"><div><label>KODE SISWA</label><strong>${escapeHtml(r.code)}</strong></div><div><label>PIN AWAL</label><strong>${escapeHtml(r.pin)}</strong></div></div></div>`).join('');
  $('resultCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function assertTeacher(user) {
  const snap = await getDoc(doc(db, 'users', user.uid));
  if (!snap.exists() || snap.data().role !== 'teacher' || snap.data().active !== true) {
    await signOut(auth);
    throw new Error('Akun ini belum diberi peran guru aktif. Admin perlu menyiapkan dokumen users/{UID} dengan role: teacher dan active: true.');
  }
  currentTeacher = snap.data();
  $('teacherLabel').textContent = `Selamat datang, ${currentTeacher.name || user.email || 'Guru'}!`;
  $('loginCard').hidden = true; $('appPanel').hidden = false;
}

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    await signInWithEmailAndPassword(auth, $('email').value.trim(), $('password').value);
    await assertTeacher(auth.currentUser);
    notify('Berhasil masuk sebagai guru.');
    await loadRoster();
  } catch (error) { notify(error.message || 'Login gagal.', true); }
});
onAuthStateChanged(auth, async (user) => {
  if (!user) { $('loginCard').hidden = false; $('appPanel').hidden = true; return; }
  try { await assertTeacher(user); await loadRoster(); } catch (error) { notify(error.message, true); }
});
$('logout').addEventListener('click', async () => { await signOut(auth); notify('Kamu sudah keluar.'); });

document.querySelectorAll('.tab').forEach((button) => button.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === button));
  document.querySelectorAll('.tab-panel').forEach(panel => { panel.hidden = panel.id !== `${button.dataset.tab}Panel`; panel.classList.toggle('active', panel.id === `${button.dataset.tab}Panel`); });
}));

async function createOne(row) {
  const result = await createStudentAccount({ name: row.name, studentClass: row.studentClass, school: row.school || '', classId: row.classId || '' });
  return result.data;
}
$('manualForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = event.submitter; button.disabled = true; button.textContent = 'Membuat akun…';
  try {
    const account = await createOne({ name: $('studentName').value, studentClass: $('studentClass').value, school: $('school').value, classId: $('classId').value });
    showCredentials([account]); $('manualForm').reset(); notify('Akun siswa berhasil dibuat.'); await loadRoster();
  } catch (error) { notify(error.message || 'Gagal membuat akun siswa.', true); }
  finally { button.disabled = false; button.textContent = 'Buat akun siswa'; }
});

$('downloadTemplate').addEventListener('click', () => {
  if (!window.XLSX) return notify('Library Excel belum termuat. Periksa koneksi internet.', true);
  const rows = [{ nama: 'Alya Putri', kelas: 'VIII A', sekolah: 'SMP Contoh', classId: 'VIII-A' }, { nama: 'Bima Pratama', kelas: 'VIII A', sekolah: 'SMP Contoh', classId: 'VIII-A' }];
  const sheet = XLSX.utils.json_to_sheet(rows);
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, 'Daftar Siswa');
  XLSX.writeFile(book, 'Template_Akun_Siswa_BangunRuangAR.xlsx');
});
$('excelFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0]; selectedRows = [];
  if (!file) { $('fileInfo').textContent = 'Belum ada file dipilih.'; $('importExcel').disabled = true; return; }
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const raw = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]], { defval: '' });
    selectedRows = raw.map(row => ({
      name: String(row.nama ?? row.Nama ?? row['Nama Lengkap'] ?? '').trim(),
      studentClass: String(row.kelas ?? row.Kelas ?? row['Kelas'] ?? '').trim(),
      school: String(row.sekolah ?? row.Sekolah ?? '').trim(),
      classId: String(row.classId ?? row.ClassId ?? '').trim()
    })).filter(row => row.name && row.studentClass);
    $('fileInfo').textContent = `${file.name}: ${raw.length} baris dibaca, ${selectedRows.length} baris valid.`;
    $('importExcel').disabled = selectedRows.length === 0 || selectedRows.length > 100;
    if (selectedRows.length > 100) notify('Maksimal 100 akun per proses. Pisahkan file menjadi beberapa bagian.', true);
  } catch (error) { $('fileInfo').textContent = 'File tidak dapat dibaca. Gunakan template Excel.'; notify(error.message, true); }
});
$('importExcel').addEventListener('click', async () => {
  if (!selectedRows.length) return;
  const button = $('importExcel'); button.disabled = true;
  const created = [], failed = [];
  for (let i = 0; i < selectedRows.length; i++) {
    button.textContent = `Memproses ${i + 1}/${selectedRows.length}…`;
    try { created.push(await createOne(selectedRows[i])); }
    catch (error) { failed.push({ name: selectedRows[i].name, error: error.message }); }
  }
  button.textContent = 'Proses dan buat akun'; button.disabled = false;
  if (created.length) showCredentials(created);
  notify(`${created.length} akun berhasil dibuat${failed.length ? `, ${failed.length} gagal` : ''}.` , failed.length > 0);
  if (failed.length) console.warn('Baris yang gagal dibuat:', failed);
  selectedRows = []; $('excelFile').value = ''; $('fileInfo').textContent = 'Proses selesai. Unduh/simpan kredensial yang ditampilkan.';
  await loadRoster();
});

async function loadRoster() {
  if (!auth.currentUser) return;
  const host = $('roster'); host.innerHTML = '<p class="muted">Memuat daftar siswa…</p>';
  try {
    const q = query(collection(db, 'students'), where('teacherUid', '==', auth.currentUser.uid));
    const snap = await getDocs(q);
    if (snap.empty) { host.innerHTML = '<p class="muted">Belum ada akun siswa yang dibuat oleh akun guru ini.</p>'; return; }
    host.innerHTML = snap.docs.map(d => {
      const s = d.data();
      return `<article class="student-row"><div><strong>${escapeHtml(s.name)}</strong><small>${escapeHtml(s.studentClass)} · Kode ${escapeHtml(s.code || '-')} · ${s.active ? 'Aktif' : 'Nonaktif'}</small></div><div class="student-actions"><button data-reset="${escapeHtml(d.id)}">Reset PIN</button></div></article>`;
    }).join('');
    host.querySelectorAll('[data-reset]').forEach(button => button.addEventListener('click', async () => {
      if (!confirm('Buat PIN baru untuk siswa ini? PIN lama tidak dapat dilihat kembali.')) return;
      button.disabled = true;
      try { const result = await resetStudentPin({ studentUid: button.dataset.reset }); showCredentials([{ ...result.data, studentClass: 'PIN baru' }]); notify('PIN baru berhasil dibuat. Berikan secara pribadi kepada siswa.'); }
      catch (error) { notify(error.message || 'Reset PIN gagal.', true); }
      finally { button.disabled = false; }
    }));
  } catch (error) { host.innerHTML = '<p class="muted">Daftar siswa belum dapat dimuat. Periksa Firestore Rules.</p>'; notify(error.message, true); }
}
$('refreshRoster').addEventListener('click', loadRoster);
$('copyResults').addEventListener('click', async () => {
  const text = latestCredentials.map(r => `${r.name}\nKode siswa: ${r.code}\nPIN: ${r.pin}`).join('\n\n');
  try { await navigator.clipboard.writeText(text); notify('Informasi akun disalin. Simpan dengan aman.'); }
  catch { notify('Browser tidak mengizinkan salin otomatis. Salin informasi yang tampil.', true); }
});

$('downloadCredentials').addEventListener('click', () => {
  if (!latestCredentials.length || !window.XLSX) return notify('Belum ada informasi akun untuk diunduh.', true);
  const rows = latestCredentials.map(r => ({ nama: r.name, kelas: r.studentClass, kode_siswa: r.code, pin_awal: r.pin }));
  const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), 'Akun Siswa');
  XLSX.writeFile(book, 'Kredensial_Akun_Siswa_BangunRuangAR.xlsx');
});
