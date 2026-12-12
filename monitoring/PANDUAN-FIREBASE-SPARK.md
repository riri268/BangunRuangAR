# BangunRuangAR – Arsitektur Firebase Spark

Versi ini menjalankan pembuatan Kode Sesi, PIN Kelas, pendaftaran profil siswa, pemantauan peserta, dan rekap aktivitas dengan Firebase Authentication + Cloud Firestore. Cloud Functions tidak digunakan dan tidak didaftarkan pada `firebase.json`.

## 1. Aktifkan Anonymous Authentication

1. Buka Firebase Console untuk proyek `bangunruangar-3f2f2bfe`.
2. Masuk ke **Authentication** → **Sign-in method**.
3. Aktifkan provider **Anonymous**.
4. Pastikan provider Email/Password untuk akun guru tetap aktif.

Siswa tidak perlu dibuatkan akun satu per satu. Saat pertama masuk dengan Kode Sesi dan PIN Kelas, browser membuat identitas Firebase anonim dan profil siswa disimpan di Firestore.

## 2. Terapkan Firestore Security Rules

Buka terminal di folder `C:\BangunRuangAR\monitoring`, lalu jalankan:

```powershell
firebase.cmd deploy --only firestore:rules
```

Perintah ini hanya menerapkan Firestore Rules. Jangan jalankan `firebase deploy --only functions`; paket Spark yang dipilih tidak menggunakan Cloud Functions.

## 3. Alur data

- `classSessions/{sessionId}`: data sesi, guru pemilik, kelas, materi, durasi, dan status.
- `sessionCodes/{code}`: pencarian kode sesi dan salt publik. Hanya `get` langsung yang diizinkan; daftar kode tidak dapat dibaca.
- `sessionSecrets/{sessionId}`: hash PIN kelas. Klien tidak diizinkan membaca dokumen ini.
- `classSessions/{sessionId}/joinClaims/{studentUid}`: proof hash yang dikirim saat siswa memasukkan PIN. Dokumen ini tidak dapat dibaca klien; Firestore Rules membandingkannya dengan hash PIN rahasia.
- `students/{studentUid}`: profil siswa yang dibuat otomatis saat pertama kali berhasil masuk.
- `classSessions/{sessionId}/participants/{studentUid}`: status keikutsertaan siswa pada satu sesi.
- `classSessions/{sessionId}/activityLogs/{logId}`: log aktivitas pembelajaran.

Satu profil siswa dapat digunakan untuk sesi lain dari guru yang sama. Setiap sesi tetap memiliki Kode Sesi dan PIN Kelas masing-masing.

## 4. Keamanan dan batasan Spark

- PIN asli tidak disimpan pada dokumen Firestore. Browser mengirim SHA-256 dari PIN dengan salt; hash PIN disimpan pada `sessionSecrets` yang tidak dapat dibaca klien.
- Profil siswa hanya dapat dibuat oleh UID anonim yang sama setelah proof PIN diterima oleh Firestore Rules.
- Siswa hanya dapat mengubah kolom profil yang diizinkan. Data guru, sesi, peserta lain, dan log tidak dapat diubah oleh siswa.
- Kode dan PIN kelas adalah gerbang masuk kelas bersama, bukan autentikasi identitas kuat. Jangan gunakan untuk menyimpan data sensitif.
- Firestore Rules tidak menyediakan pembatasan jumlah percobaan PIN yang kuat. Bagikan PIN hanya kepada kelas, buat PIN baru untuk setiap sesi, dan pertimbangkan Firebase App Check sebagai lapisan mitigasi penyalahgunaan.
- Identitas Anonymous Auth melekat pada browser/perangkat. Jika siswa menekan logout atau data situs dihapus, login berikutnya dapat membuat UID anonim baru. Profil lama tetap tersimpan di Firestore; guru dapat melihat catatan lama dan kemungkinan ada profil baru untuk perangkat tersebut.
- Rekap Excel dihitung dari `participants` dan `activityLogs` oleh halaman guru. Pengiriman email laporan terjadwal tidak tersedia pada arsitektur Spark tanpa layanan backend tambahan.

## 5. Pengujian awal

1. Login guru.
2. Buat sesi baru. Pastikan Kode Sesi dan PIN Kelas tampil.
3. Buka portal siswa pada jendela/perangkat lain.
4. Masukkan Kode Sesi dan PIN Kelas yang sama.
5. Lengkapi nama, nama panggilan, dan avatar; kelas diambil dari sesi guru.
6. Pastikan profil muncul di daftar siswa guru.
7. Guru menekan **Mulai pembelajaran & pemantauan**.
8. Siswa menekan **Konfirmasi siap belajar**.
9. Pastikan peserta dan aktivitas tampil di panel pemantauan.
10. Akhiri sesi dan gunakan **Unduh Rekap Excel**.

Uji terlebih dahulu dengan satu akun guru dan dua browser siswa. Jangan hapus koleksi Firestore lama selama pengujian.

## 6. Melanjutkan sesi setelah halaman dimuat ulang

- Guru dapat membuka **Pantau Aktivitas**, lalu memilih sesi yang ingin dilanjutkan.
- Sesi yang masih berstatus `created` dapat dimulai dari panel **Buat Sesi Belajar**.
- Sesi berstatus `active` dapat diakhiri dari panel yang sama.
- PIN kelas sengaja tidak disimpan dalam bentuk teks di Firestore. Setelah halaman dimuat ulang, PIN ditampilkan sebagai titik; gunakan PIN yang sebelumnya sudah dibagikan kepada siswa.
- Sesi yang sudah `ended` hanya dapat dilihat sebagai riwayat dan tidak dapat diaktifkan kembali.
