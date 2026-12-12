# BangunRuangAR — Mode Fokus dan Akun Siswa

## Isi paket revisi
- `public/kendali-guru.html` — dashboard khusus guru.
- `public/mode-fokus.html` — halaman login dan ruang belajar siswa.
- `public/css/mode-fokus.css` — tampilan pastel dengan latar halaman putih.
- `public/js/mode-fokus.js` — autentikasi guru, pengelolaan akun siswa, impor Excel/CSV, reset PIN, sesi belajar, pemantauan, dan laporan.
- `public/js/activity-tracker.js` — pencatatan aktivitas hanya untuk akun siswa yang login.
- `functions/student-auth.js` — callable functions untuk membuat akun, login kode+PIN, mengganti PIN, dan reset PIN.
- `firestore.rules` — aturan akses berdasarkan peran.

## Penting sebelum menyalin
1. Salin folder `monitoring` ke proyek BangunRuangAR dan izinkan file dengan nama sama diganti.
2. **Jangan hapus atau mengganti** `monitoring/public/js/firebase-config.js`. Pertahankan konfigurasi Firebase Web milik proyek.
3. Halaman Mode Fokus memakai gambar yang sudah ada pada folder proyek: `assets/images/logo_cube_only.png`, `icon_materi.png`, `icon_games.png`, `icon_kuis.png`, `avatar-siswa-1.png`, dan `avatar-siswi-berhijab.png`. Pastikan arsip `assets.zip` sudah diekstrak sehingga folder `assets/images` tersedia di root proyek.
4. Jalankan melalui Live Server atau hosting HTTPS, bukan dengan membuka file HTML langsung.

## Mengaktifkan akun guru
Firebase Authentication saja belum memberi hak guru. Untuk setiap akun guru, buat dokumen melalui Firebase Console > Firestore Database > Data:
- Collection: `users`
- Document ID: UID akun guru dari Authentication > Users
- `role`: string `teacher`
- `active`: boolean `true`
- `name`: string nama guru
- `email`: string email guru
- `isAdmin`: boolean `true` hanya untuk pengelola utama; `false` untuk guru biasa

Rules mengizinkan guru membaca dokumen miliknya sendiri, tetapi tidak mengizinkan browser mengubah peran.

## Deploy (setelah meninjau biaya Blaze)
Dari terminal, masuk ke folder `monitoring`:

```bash
cd monitoring/functions
npm install
cd ..
firebase deploy --only firestore:rules,functions
```

Cloud Functions deployment memerlukan Firebase Blaze dan dapat menimbulkan biaya. Jangan upgrade atau deploy sebelum pemilik proyek menyetujui biaya.

## Catatan
- PIN siswa 6 angka di-hash menggunakan bcrypt dan tidak dapat dibaca dari browser.
- PIN awal hanya ditampilkan ketika akun dibuat atau di-reset. Simpan hasil unduhan kredensial secara aman.
- Website tidak dapat mengunci seluruh perangkat. Screen pinning/Guided Access harus diaktifkan melalui sistem operasi.
- Status tab tersembunyi bukan bukti bahwa siswa membuka aplikasi tertentu.


## Pemisahan halaman akses (revisi portal)

- Halaman masuk siswa: `public/mode-fokus.html`
- Halaman khusus guru: `public/kendali-guru.html`
- JavaScript masuk siswa: `public/js/portal-siswa.js`
- JavaScript kendali guru: `public/js/mode-fokus.js`

Siswa diarahkan ke `mode-fokus.html`. Halaman tersebut tidak menampilkan tautan/tombol Kendali Guru.
Guru membuka `kendali-guru.html` secara langsung dan harus login dengan akun Firebase yang memiliki dokumen `users/{UID}` dengan `role: "teacher"` dan `active: true`.

Kedua halaman memakai konfigurasi yang sama pada `public/js/firebase-config.js`.
Jangan mengganti file konfigurasi proyek yang sudah benar.

### Catatan keamanan dan deployment

1. Jangan menaruh password, SMTP password, service-account JSON, atau private key di folder `public`.
2. Deploy Firestore Rules dan Cloud Functions hanya setelah memeriksa aturan dan secret.
3. Halaman siswa tidak dapat mengunci aplikasi lain. Screen pinning / Guided Access perlu diaktifkan pada sistem operasi perangkat.
4. URL `kendali-guru.html` yang tidak ditautkan dari halaman siswa bukan pengganti keamanan. Proteksi sesungguhnya tetap melalui Firebase Authentication, pemeriksaan peran, Cloud Functions, dan Firestore Rules.


## Revisi Kendali Guru: pemantauan dan laporan

- Tombol `Impor dan Buat Akun Siswa` tersedia kembali di bawah area pemilihan file. Tombol `Unduh Template Excel` tetap terpisah dan berada di tengah.
- Tab Pantau Aktivitas berlangganan perubahan sesi, peserta, dan activityLogs secara real-time melalui Firestore `onSnapshot`.
- Tab Laporan menampilkan status dokumen `sessionReports` milik guru dan menyediakan ekspor rekap CSV.
- Cloud Function `sendSessionReports` menyimpan `teacherUid`, identitas siswa, jumlah catatan, dan ringkasan event pada dokumen laporan.
- Aturan baca `sessionReports` dibatasi pada guru pemilik laporan.

Catatan operasional:
1. Pemantauan langsung memerlukan guru login, Firestore Rules terbaru, dan sesi yang dibuat oleh guru tersebut.
2. Peserta hanya muncul setelah siswa login, bergabung ke kode sesi, dan mengonfirmasi kesiapan ketika sesi aktif.
3. Aktivitas selain heartbeat/visibilitas hanya muncul jika halaman materi, kuis, latihan, atau game memanggil `window.BRActivityTracker.track({ type: 'material_opened' })` atau jenis event yang diizinkan.
4. Laporan email tetap memerlukan deploy Cloud Functions, secret SMTP, dan dokumen `settings/reportRecipients`. Jika konfigurasi itu belum ada, status laporan dapat gagal dan perlu diperiksa di Firebase Functions Logs.
5. Rekap CSV hanya memuat dokumen laporan yang berhasil/tercatat di `sessionReports`; bukan pengganti email atau bukti siswa memahami materi.


## Penyatuan pengelolaan akun siswa

Pengelolaan akun siswa dipusatkan pada `public/kendali-guru.html` melalui tab **Kelola Akun Siswa**. Halaman ini sudah menyediakan pembuatan akun manual, impor Excel/CSV, daftar siswa, dan reset PIN melalui `public/js/mode-fokus.js`.

Halaman lama `public/kelola-siswa.html` kini hanya menjadi pengarah ke `kendali-guru.html` agar bookmark atau tautan lama tetap berfungsi. Implementasi duplikat `public/css/kelola-siswa.css` dan `public/js/kelola-siswa.js` dihapus dari paket karena tidak lagi digunakan.

Tidak ada koleksi Firestore, Cloud Functions, aturan keamanan, konfigurasi Firebase, atau modul portal siswa yang dihapus. Data akun siswa tetap menggunakan koleksi dan fungsi Firebase yang sama.


## Pemisahan final halaman siswa dan guru

- `public/mode-fokus.html` hanya untuk siswa. Halaman ini memuat login kode siswa + PIN, penggantian PIN awal, gabung sesi, instruksi Mode Fokus, dan status sesi.
- `public/js/portal-siswa.js` adalah satu-satunya pengendali autentikasi dan alur sesi siswa.
- `public/css/portal-siswa.css` mengatur tampilan portal siswa. Header merek tambahan di atas kartu login disembunyikan agar panel login menjadi fokus dan berada di tengah area utama.
- `public/kendali-guru.html` hanya untuk guru.
- `public/js/mode-fokus.js` hanya menangani fungsi guru. Panel login/sesi siswa lama dan handler siswa yang duplikat sudah dikeluarkan dari halaman guru.
- Jika sesi guru masih aktif saat portal siswa dibuka, formulir login siswa tetap terlihat. Login kode + PIN siswa akan mengganti sesi Authentication aktif menjadi sesi siswa melalui Firebase Custom Token. Pada halaman guru, guru juga dapat beralih kembali dengan login guru atau tombol Keluar.

Kedua halaman tetap menggunakan proyek Firebase dan konfigurasi `public/js/firebase-config.js` yang sama. Pemisahan tampilan dan JavaScript bukan pengganti keamanan Firebase: role claims, Cloud Functions, dan Firestore Rules tetap menjadi pengendali hak akses.


## Perbaikan pemantauan sesi

- Kontrol pemantauan berada di tab **Pantau Aktivitas** dan mengarahkan guru ke pengaturan sesi.
- Tombol **Mulai pembelajaran & pemantauan** mengaktifkan sesi; tombol **Akhiri pembelajaran & pemantauan** menghentikan sesi dan meminta pembuatan laporan.
- Portal siswa menyimpan ID sesi setelah siswa mengonfirmasi kesiapan. Tracker dapat dipanggil dari halaman utama melalui `window.BRActivityTracker.track(...)` jika halaman utama dan portal berada pada origin yang sama.
- Heartbeat memperbarui `lastHeartbeat` pada dokumen peserta, bukan membuat catatan aktivitas setiap 30 detik. Dengan demikian, daftar aktivitas tidak dipenuhi catatan koneksi.
- Status Online ditentukan dari heartbeat yang diterima dalam 90 detik terakhir. Ini merupakan indikator koneksi halaman, bukan bukti siswa sedang memperhatikan layar.
- Riwayat pemantauan menampilkan maksimal 200 catatan terbaru untuk membatasi pembacaan data.

### Integrasi yang masih wajib dilakukan pada website utama

Tambahkan pemanggilan tracker pada event yang benar di `index.html`/modul utama:
```js
window.BRActivityTracker?.track({
  type: 'material_opened',
  material: 'Kubus'
});
```
Jenis event yang didukung:
- `material_opened`
- `video_opened`
- `exploration_opened`
- `practice_completed`
- `quiz_completed`
- `game_completed`
- `reflection_saved`

Pemanggilan harus dilakukan ketika siswa benar-benar membuka/menyelesaikan aktivitas, bukan hanya saat halaman dimuat. Tracker sesi ini hanya mengirim aktivitas jika siswa login dan telah bergabung pada sesi yang sedang aktif. Untuk pencatatan lintas sesi, diperlukan rancangan koleksi Firestore dan aturan akses tambahan yang terpisah.

## Tahap 2 — penguatan Firebase Authentication dan Firestore Rules

- Callable Functions akun siswa tetap menggunakan region `asia-southeast2`, sama dengan konfigurasi client pada halaman guru dan siswa.
- Proses login siswa memeriksa ulang hash PIN di dalam transaksi sebelum menerbitkan sesi login. Jika PIN di-reset pada saat login berlangsung, PIN lama ditolak.
- Firestore Rules memvalidasi durasi dan kode sesi, transisi status sesi, data peserta, timestamp heartbeat, avatar, serta metadata activity log. Hash PIN pada `studentCodes` tetap tidak dapat dibaca/ditulis dari browser.
- File `public/js/firebase-config.js` dipertahankan; jangan menggantinya dengan konfigurasi contoh.

Pemeriksaan lokal pada paket ini: `node --check functions/student-auth.js` dan `node --check functions/index.js` berhasil. Firestore Rules belum diuji melalui Emulator Suite dan belum di-deploy ke proyek Firebase.

Setelah meninjau perubahan dan menyetujui deployment, jalankan dari folder proyek yang berisi `firebase.json`:

```bash
cd functions
npm install
cd ..
firebase deploy --only firestore:rules,functions
```

Deployment Cloud Functions memerlukan paket Firebase Blaze dan dapat menimbulkan biaya. Kegagalan CORS pada browser tidak diselesaikan dengan menambahkan header CORS sembarangan: pastikan callable function sudah berhasil di-deploy ke region `asia-southeast2`, lalu uji ulang.
