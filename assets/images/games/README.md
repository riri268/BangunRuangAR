# BangunRuangAR – Games Asset Pack HD

Paket ini disusun dari audit ZIP proyek `BangunRuangAR.zip` dan aset tambahan khusus Games.

## Prinsip desain
- Menjaga gaya visual proyek asli: ilustrasi 3D kartun, warna cerah/pastel, tepi bersih, bayangan lembut.
- Tidak mengganti aset lama yang sudah berkualitas.
- Peta pulau dibuat tanpa objek bangun ruang. Tujuh model GLB harus dirender sebagai objek terpisah di atas pulau agar dapat dipilih dengan klik.
- Judul, label pulau, tombol, panel, progress bar, dan kartu permainan sebaiknya dibuat sebagai HTML/CSS agar tajam, responsif, mudah diakses, dan benar-benar interaktif.
- Hindari memasukkan teks ke gambar banner/peta; teks ditambahkan lewat HTML.

## Struktur
- `background/`: background asli dari proyek.
- `banner/`: area disiapkan untuk komposisi banner HTML menggunakan karakter siswa/siswi.
- `island/`: peta pulau kosong HD 1672 × 941.
- `characters/`: siswa, siswi, robot asli dari proyek.
- `icons/shapes/`: tujuh ikon 3D asli 512 × 512 dari folder Eksplorasi3D.
- `icons/modes/`: empat ikon vektor SVG khusus mode permainan.
- `icons/ui/`: ikon dan tombol Games asli.
- `badges/`: lencana vektor scalable.
- `decor/`: disiapkan untuk dekorasi berbasis CSS/elemen peta.

## Aset yang dipakai ulang (bukan dibuat ulang)
- `background/background-games-original.png` <- `assets/images/background_bangunruang.png`
- `characters/siswa.png` <- `assets/images/siswa.png`
- `characters/siswi.png` <- `assets/images/siswi.png`
- `characters/robot-mascot.png` <- `assets/images/ic_robot.png`
- `icons/ui/icon-games-original.png` <- `assets/images/icon_games.png`
- `icons/ui/button-games-original.png` <- `assets/images/button_games.png`
- `icons/shapes/*.png` <- `assets/images/Eksplorasi3D/01_Kubus.png` s.d. `07_Bola.png`

## Aset baru
- `island/island-map-empty-hd.png`: peta tujuh pulau kosong, 1672 × 941.
- `icons/modes/*.svg`: empat ikon vektor untuk Spatial Explorer, Shape Constructor, Net Detective, Geometry Architect.
- `badges/*.svg`: lencana vektor scalable.

## Ukuran dan penggunaan
- Peta: 1672 × 941 px, gunakan `width: 100%; height: auto; object-fit: contain` atau `cover` sesuai frame; hotspot interaktif diposisikan dengan persentase relatif.
- Ikon bangun ruang: 512 × 512 px.
- Karakter: gunakan `object-fit: contain`; jangan crop bagian kepala/tangan.
- SVG: dapat diperbesar tanpa pecah.
- Banner: susun memakai HTML/CSS dan siswa/siswi PNG asli, jangan jadikan satu gambar dengan teks karena teks perlu responsif dan bisa diedit.

## Catatan penting sebelum integrasi
1. Nama tujuh pulau: Kubus, Balok, Prisma, Limas, Tabung, Kerucut, Bola.
2. Klik pulau harus dilakukan lewat hotspot HTML/button di atas gambar peta, bukan pada file PNG.
3. Model GLB dimuat di layer terpisah (mis. `<model-viewer>` atau Three.js yang sudah dipakai proyek). Pastikan jangan mengubah sistem model pada materi sebelum memeriksa implementasi JS proyek.
4. Panel tujuan, progres, dan lencana adalah komponen HTML/CSS, bukan gambar statis.
5. Tidak ada file HTML/CSS/JS proyek asli yang diubah pada tahap persiapan aset ini.
