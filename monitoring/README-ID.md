# BangunRuangAR Monitoring — revisi autentikasi

## Perubahan
- Login guru memeriksa `users/{UID}` dan tidak menampilkan kendali hanya karena Authentication aktif.
- Akun siswa memakai kode unik + PIN enam angka melalui callable Cloud Functions dan Firebase Custom Token.
- Guru dapat membuat akun manual, impor XLSX/CSV, melihat daftar siswa, dan reset PIN.
- PIN awal wajib diganti saat login pertama.
- Tampilan Mode Fokus menggunakan tema pastel ceria dan responsif.
- Firestore Rules membatasi akses berdasarkan UID, peran, dan kepemilikan kelas/sesi.

## Penting: aktifkan peran guru
Firebase Authentication hanya membuktikan identitas email/password. Akun guru juga perlu dokumen peran yang dibuat oleh pemilik proyek melalui Firebase Console (Admin SDK).

1. Buka Firebase Console > Authentication > Users.
2. Salin UID akun guru.
3. Buka Firestore Database > Data.
4. Buat koleksi `users` (jika belum ada), lalu dokumen dengan Document ID = UID tersebut.
5. Tambahkan field:
   - `role` (string): `teacher`
   - `active` (boolean): `true`
   - `email` (string): email guru
   - `name` (string): nama guru
   - `isAdmin` (boolean): `true` hanya untuk pengelola utama yang memang diberi hak admin.
6. Simpan, lalu login ulang.

Untuk guru lain, buat dokumen `users/{UID}` dengan `role=teacher`, `active=true`, dan `isAdmin=false`. Guru hanya dapat mengelola siswa yang dibuat oleh UID-nya.

## Deploy
Jalankan dari folder `monitoring`:
```bash
firebase deploy --only firestore:rules
firebase deploy --only functions
```
Pastikan `firebase.json` menunjuk ke folder `functions`, `functions/package.json` menggunakan Node 20, dan proyek Firebase yang dipilih benar.

Cloud Functions deployment memerlukan paket Firebase Blaze dan dapat menimbulkan biaya. Periksa estimasi biaya dan aktifkan billing hanya jika sudah disetujui.

## File konfigurasi
`public/js/firebase-config.js` harus berisi konfigurasi Web App yang benar. Jangan pernah menaruh service-account JSON, private key, SMTP password, atau kredensial Admin SDK di folder `public`.

## Impor Excel
Header kolom yang dikenali:
- `Nama` (wajib)
- `Kelas` (wajib)
- `Sekolah` (opsional)

Setelah impor, unduh file `Kredensial_Siswa_BangunRuangAR.xlsx` pada saat itu juga. PIN hanya ditampilkan saat dibuat/reset dan tidak bisa dipulihkan dari database.

## Batasan Mode Fokus
Website hanya dapat mencatat status halaman terlihat/tersembunyi saat sesi. Website tidak dapat mengunci perangkat atau mengetahui aplikasi lain yang dibuka. Untuk pembatasan aplikasi, gunakan Screen Pinning Android atau Guided Access iOS secara manual.
