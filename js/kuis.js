/* Kuis BangunRuang — evaluasi pemahaman (terpisah dari Latihan Soal). */
(() => {
  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const view = $("kuisView");
  if (!view) return;
  const home = $("kuisHome"),
    setup = $("kuisSetup"),
    play = $("kuisPlay"),
    result = $("kuisResult");

  const topicSelect = $("kuisTopic");

  // Gunakan kembali aset robot yang sudah tersedia di folder tampilankuis.
  const quizMascotAssets = {
    motivation: "assets/images/kuis/tampilankuis/robot_motivasi.png",
    result: "assets/images/kuis/tampilankuis/robothasil.png",
    star: "assets/images/kuis/tampilankuis/star_badge.png",
  };

  function applyQuizMascots() {
    // Tampilkan aset robot motivasi saja; hapus teks HTML lama di sampingnya.
    const mascotTip = view.querySelector(".quiz-mascot-tip");
    if (mascotTip) {
      let mascot = mascotTip.querySelector("img");
      if (!mascot) mascot = document.createElement("img");
      mascot.src = quizMascotAssets.motivation;
      mascot.alt = "Robot BangunRuang memberi arahan mengerjakan kuis";
      mascot.loading = "eager";
      mascotTip.classList.add("quiz-mascot-only");
      mascotTip.replaceChildren(mascot);
    }

    // Pastikan halaman hasil menggunakan robot hasil dari folder aset.
    const resultVisual = result?.querySelector(".kuis-result-visual");
    if (resultVisual) {
      let resultRobot = resultVisual.querySelector("img.kuis-result-robot");
      if (!resultRobot) {
        resultRobot = resultVisual.querySelector("img:not(.kuis-result-star)");
      }
      if (!resultRobot) {
        resultRobot = document.createElement("img");
        resultVisual.prepend(resultRobot);
      }
      resultRobot.classList.add("kuis-result-robot");
      resultRobot.src = quizMascotAssets.result;
      resultRobot.alt = "Robot BangunRuang merayakan hasil kuis";

      const star = resultVisual.querySelector("img.kuis-result-star");
      if (star) {
        star.src = quizMascotAssets.star;
        star.alt = "Lencana bintang";
      }
    }
  }

  const shapeAssetInfo = {
    Kubus: { file: "kubus.glb", icon: "01_Kubus.png" },
    Balok: { file: "balok.glb", icon: "02_Balok.png" },
    Prisma: { file: "prisma.glb", icon: "03_Prisma.png" },
    Limas: { file: "limas.glb", icon: "04_Limas.png" },
    Tabung: { file: "tabung.glb", icon: "05_Tabung.png" },
    Kerucut: { file: "kerucut.glb", icon: "06_Kerucut.png" },
    Bola: { file: "bola.glb", icon: "07_Bola.png" },
  };
  function updateSetupShape(topic) {
    const asset = shapeAssetInfo[topic] || shapeAssetInfo.Kubus;
    const model = $("kuisSetupModel");
    const icon = $("kuisTopicIcon");
    const caption = $("kuisModelCaption");

    if (model) {
      const nextSrc = `assets/models/bangun-ruang/${asset.file}`;

      // Samakan aturan kamera dengan halaman Eksplorasi 3D.
      model.setAttribute("camera-controls", "");
      model.setAttribute("touch-action", "pan-y");
      model.setAttribute("min-camera-orbit", "auto auto 1.9m");
      model.setAttribute("max-camera-orbit", "auto auto 6.2m");
      model.setAttribute("camera-orbit", "35deg 72deg 3.1m");
      model.setAttribute("camera-target", "auto auto auto");
      model.setAttribute("field-of-view", "32deg");
      model.setAttribute("auto-rotate", "");
      model.setAttribute("auto-rotate-delay", "0");
      model.setAttribute("rotation-per-second", "24deg");
      model.setAttribute("interaction-prompt", "none");
      model.removeAttribute("disable-zoom");

      // Normalisasi ukuran GLB dilakukan setiap kali model selesai dimuat,
      // agar semua bangun ruang tampil pada skala yang relatif konsisten.
      if (!model.dataset.kuisCameraReady) {
        model.addEventListener("load", () => {
          try {
            const dimensions = model.getDimensions();
            const largestSide = Math.max(
              dimensions.x,
              dimensions.y,
              dimensions.z,
            );
            if (Number.isFinite(largestSide) && largestSide > 0) {
              const uniformScale = Math.max(
                0.1,
                Math.min(10, 1.55 / largestSide),
              );
              model.scale = `${uniformScale} ${uniformScale} ${uniformScale}`;
            }
          } catch (_) {
            // Gunakan skala bawaan GLB jika dimensi model tidak tersedia.
          }

          model.setAttribute("camera-orbit", "35deg 72deg 3.1m");
          model.setAttribute("camera-target", "auto auto auto");
          model.setAttribute("auto-rotate", "");
          model.setAttribute("auto-rotate-delay", "0");
          model.setAttribute("rotation-per-second", "24deg");
        });
        model.dataset.kuisCameraReady = "true";
      }

      // Reset skala sebelum mengganti objek agar skala objek sebelumnya
      // tidak terbawa ke model berikutnya.
      model.scale = "1 1 1";
      if (model.getAttribute("src") !== nextSrc) {
        model.setAttribute("src", nextSrc);
      }
      model.setAttribute("alt", `Model 3D ${topic}`);
    }

    if (icon) {
      icon.src = `assets/images/kuis/tampilankuis/${asset.icon}`;
      icon.alt = `Ikon ${topic}`;
    }
    if (caption) caption.textContent = `${topic} 3D Interaktif`;
  }
  const topics = [
    "Kubus",
    "Balok",
    "Prisma",
    "Limas",
    "Tabung",
    "Kerucut",
    "Bola",
  ];
  // Bank soal diselaraskan dengan tujuh materi yang tersedia di BangunRuangAR.
  // Format setiap soal: [pertanyaan, pilihan, indeks jawaban, pembahasan, level kognitif].
  const bank = {
    Kubus: [
      ["Berapa banyak sisi berbentuk persegi yang dimiliki kubus?", ["4 sisi", "6 sisi", "8 sisi", "12 sisi"], 1, "Kubus memiliki enam sisi dan seluruh sisinya berbentuk persegi yang sama besar.", "C1"],
      ["Sebuah kubus memiliki 12 rusuk yang sama panjang. Jika satu rusuk panjangnya 4 cm, panjang seluruh kerangkanya adalah ...", ["16 cm", "32 cm", "48 cm", "64 cm"], 2, "Panjang kerangka kubus = 12 × s = 12 × 4 = 48 cm.", "C3"],
      ["Jaring-jaring kubus tersusun atas ...", ["6 persegi yang sama besar", "4 persegi dan 2 segitiga", "2 persegi dan 4 persegi panjang", "6 persegi panjang berbeda ukuran"], 0, "Kubus memiliki enam sisi persegi yang sama besar. Ketika dibuka, keenam sisi itu membentuk jaring-jaring.", "C2"],
      ["Panjang rusuk sebuah kubus 4 cm. Volume kubus tersebut adalah ...", ["16 cm³", "48 cm³", "64 cm³", "96 cm³"], 2, "V = s³ = 4 × 4 × 4 = 64 cm³.", "C3"],
      ["Sebuah kubus memiliki panjang rusuk 5 cm. Luas seluruh permukaannya adalah ...", ["100 cm²", "125 cm²", "150 cm²", "180 cm²"], 2, "Luas permukaan = 6 × s² = 6 × 25 = 150 cm².", "C3"],
      ["Panjang rusuk kubus A adalah 3 cm. Kubus B memiliki panjang rusuk dua kali kubus A. Perbandingan volume B terhadap A adalah ...", ["2 : 1", "4 : 1", "6 : 1", "8 : 1"], 3, "Volume berubah menurut pangkat tiga rusuk. Jika rusuk menjadi 2 kali, volume menjadi 2³ = 8 kali.", "C4"],
      ["Dina menghitung luas permukaan kubus dengan rusuk 4 cm sebagai 6 × 4 = 24 cm². Penilaian yang tepat terhadap cara Dina adalah ...", ["Benar, karena kubus memiliki 6 sisi", "Salah, karena luas satu sisi harus dihitung 4 × 4 lalu dikalikan 6 sehingga hasilnya 96 cm²", "Salah, karena 4 harus dikalikan 12 sehingga hasilnya 48 cm²", "Benar, tetapi satuannya seharusnya cm³"], 1, "Luas satu sisi adalah 4 × 4 = 16 cm². Karena ada enam sisi, luas permukaan = 6 × 16 = 96 cm². Dina belum menguadratkan panjang sisi.", "C5"],
    ],
    Balok: [
      ["Balok memiliki ... sisi.", ["4 sisi", "6 sisi", "8 sisi", "12 sisi"], 1, "Balok memiliki enam sisi. Sisi-sisi yang berhadapan memiliki bentuk dan ukuran yang sama.", "C1"],
      ["Berapa banyak rusuk yang dimiliki balok?", ["8 rusuk", "10 rusuk", "12 rusuk", "14 rusuk"], 2, "Balok memiliki 12 rusuk.", "C1"],
      ["Jaring-jaring balok tersusun atas ...", ["6 lingkaran", "2 persegi dan 4 segitiga", "6 persegi panjang yang membentuk sisi-sisi balok", "4 persegi dan 2 lingkaran"], 2, "Jaring-jaring balok terdiri atas enam sisi berbentuk persegi panjang; beberapa pasang sisi dapat berupa persegi jika ukurannya sama.", "C2"],
      ["Sebuah balok berukuran panjang 8 cm, lebar 4 cm, dan tinggi 3 cm. Volumenya adalah ...", ["72 cm³", "88 cm³", "96 cm³", "120 cm³"], 2, "V = p × l × t = 8 × 4 × 3 = 96 cm³.", "C3"],
      ["Balok berukuran 5 cm × 3 cm × 2 cm. Luas permukaannya adalah ...", ["31 cm²", "52 cm²", "62 cm²", "72 cm²"], 2, "L = 2(pl + pt + lt) = 2(15 + 10 + 6) = 62 cm².", "C3"],
      ["Sebuah balok memiliki p = 8 cm, l = 5 cm, dan t = 3 cm. Jika seluruh 12 rusuknya akan diberi pita, panjang pita minimum adalah ...", ["32 cm", "48 cm", "64 cm", "80 cm"], 2, "Panjang kerangka balok = 4(p + l + t) = 4(8 + 5 + 3) = 64 cm.", "C4"],
      ["Sebuah kotak berbentuk balok berukuran 10 cm × 6 cm × 4 cm. Raka menyatakan volumenya 240 cm³. Evaluasi yang tepat adalah ...", ["Benar, karena 10 × 6 × 4 = 240 cm³", "Salah, karena seharusnya 2 × (10 × 6 + 10 × 4 + 6 × 4) = 248 cm³", "Salah, karena volume dihitung dengan 4 × (10 + 6 + 4) = 80 cm³", "Benar, tetapi satuannya cm²"], 0, "Pernyataan Raka benar. Volume balok = panjang × lebar × tinggi = 10 × 6 × 4 = 240 cm³.", "C5"],
    ],
    Prisma: [
      ["Materi prisma yang dipelajari menggunakan alas berbentuk ...", ["Lingkaran", "Segitiga sama sisi", "Persegi", "Segilima"], 1, "Materi BangunRuangAR membahas prisma segitiga dengan alas segitiga sama sisi.", "C1"],
      ["Prisma segitiga memiliki ... sisi, ... rusuk, dan ... titik sudut.", ["5 sisi, 9 rusuk, 6 titik sudut", "6 sisi, 9 rusuk, 5 titik sudut", "5 sisi, 8 rusuk, 6 titik sudut", "4 sisi, 6 rusuk, 5 titik sudut"], 0, "Prisma segitiga memiliki dua sisi alas segitiga dan tiga sisi tegak, sembilan rusuk, serta enam titik sudut.", "C2"],
      ["Alas prisma segitiga sama sisi memiliki panjang sisi 4 cm. Luas alasnya adalah ...", ["4√3 cm²", "8√3 cm²", "12√3 cm²", "16√3 cm²"], 0, "Luas segitiga sama sisi = (√3/4) × a² = (√3/4) × 16 = 4√3 cm².", "C3"],
      ["Luas alas prisma segitiga 12 cm² dan panjang prisma 8 cm. Volume prisma adalah ...", ["20 cm³", "48 cm³", "96 cm³", "120 cm³"], 2, "Volume prisma = luas alas × panjang/tinggi prisma = 12 × 8 = 96 cm³.", "C3"],
      ["Alas prisma segitiga sama sisi memiliki sisi 5 cm dan panjang prisma 10 cm. Luas selimutnya adalah ...", ["75 cm²", "100 cm²", "125 cm²", "150 cm²"], 3, "Keliling alas = 3 × 5 = 15 cm. Luas selimut = keliling alas × panjang prisma = 15 × 10 = 150 cm².", "C3"],
      ["Luas alas prisma tetap. Panjang prisma diperbesar menjadi 3 kali semula. Perubahan volume prisma adalah ...", ["Tetap", "Menjadi 2 kali", "Menjadi 3 kali", "Menjadi 9 kali"], 2, "Volume = luas alas × panjang prisma. Jika luas alas tetap dan panjang prisma menjadi tiga kali, volume juga menjadi tiga kali.", "C4"],
      ["Sebuah prisma segitiga memiliki luas alas 10 cm², keliling alas 12 cm, dan panjang prisma 7 cm. Beni menghitung luas permukaannya dengan 10 + (12 × 7) = 94 cm². Evaluasi yang tepat adalah ...", ["Benar, karena luas alas cukup dihitung satu kali", "Salah, karena dua alas harus dihitung: 2 × 10 + 12 × 7 = 104 cm²", "Salah, karena luas selimut harus dikurangi luas alas", "Benar, tetapi satuannya cm³"], 1, "Luas permukaan prisma = 2 × luas alas + luas selimut = 2(10) + (12 × 7) = 104 cm². Kedua alas segitiga harus dihitung.", "C5"],
    ],
    Limas: [
      ["Limas yang dipelajari pada materi ini memiliki alas berbentuk ...", ["Lingkaran", "Segitiga", "Persegi", "Persegi panjang"], 2, "Materi ini membahas limas segiempat beraturan dengan alas berbentuk persegi.", "C1"],
      ["Limas segiempat memiliki ... sisi, ... rusuk, dan ... titik sudut.", ["5 sisi, 8 rusuk, 5 titik sudut", "6 sisi, 8 rusuk, 6 titik sudut", "5 sisi, 12 rusuk, 8 titik sudut", "4 sisi, 8 rusuk, 5 titik sudut"], 0, "Limas segiempat memiliki satu alas persegi dan empat sisi tegak segitiga, delapan rusuk, serta lima titik sudut.", "C2"],
      ["Luas alas limas segiempat 36 cm² dan tinggi tegaknya 9 cm. Volume limas adalah ...", ["108 cm³", "162 cm³", "216 cm³", "324 cm³"], 0, "V = ⅓ × luas alas × tinggi = ⅓ × 36 × 9 = 108 cm³.", "C3"],
      ["Sisi alas persegi sebuah limas 6 cm. Luas alasnya adalah ...", ["12 cm²", "24 cm²", "36 cm²", "48 cm²"], 2, "Luas persegi = sisi × sisi = 6 × 6 = 36 cm².", "C3"],
      ["Jaring-jaring limas segiempat terdiri atas ...", ["Satu persegi dan empat segitiga", "Dua persegi dan empat segitiga", "Satu lingkaran dan satu juring", "Empat persegi panjang dan dua segitiga"], 0, "Jaring-jaring limas segiempat terdiri atas satu alas persegi dan empat sisi tegak berbentuk segitiga.", "C2"],
      ["Luas alas limas tetap dan tinggi tegaknya menjadi 2 kali semula. Volume limas akan ...", ["Tetap", "Menjadi setengah", "Menjadi 2 kali", "Menjadi 4 kali"], 2, "Volume limas = ⅓ × luas alas × tinggi. Jika luas alas tetap dan tinggi menjadi dua kali, volume juga menjadi dua kali.", "C4"],
      ["Sebuah limas segiempat beraturan memiliki sisi alas 6 cm dan tinggi sisi tegak (apotema) 5 cm. Seorang siswa menghitung luas permukaan hanya dengan menjumlahkan luas alas dan satu segitiga. Penilaian yang tepat adalah ...", ["Benar, karena limas hanya memiliki satu sisi tegak", "Salah, karena ada empat segitiga: 36 + 4 × (½ × 6 × 5) = 96 cm²", "Salah, karena luas alas harus dihitung dua kali", "Benar, jika hasilnya dinyatakan dalam cm³"], 1, "Limas memiliki empat sisi tegak segitiga. Luas permukaan = 36 + 4(½ × 6 × 5) = 36 + 60 = 96 cm².", "C5"],
    ],
    Tabung: [
      ["Tabung memiliki ... sisi, yaitu ...", ["2 sisi datar berbentuk lingkaran", "3 sisi: 2 lingkaran datar dan 1 sisi lengkung", "4 sisi datar berbentuk persegi", "1 sisi datar dan 2 sisi lengkung"], 1, "Tabung memiliki dua sisi datar berbentuk lingkaran (alas dan tutup) serta satu sisi lengkung (selimut).", "C1"],
      ["Tabung memiliki ... rusuk lengkung dan ... titik sudut.", ["1 rusuk lengkung dan 2 titik sudut", "2 rusuk lengkung dan 0 titik sudut", "2 rusuk lurus dan 2 titik sudut", "3 rusuk lengkung dan 1 titik sudut"], 1, "Tabung memiliki dua rusuk lengkung pada pertemuan selimut dengan alas dan tutup, serta tidak memiliki titik sudut.", "C2"],
      ["Jari-jari tabung 7 cm dan tinggi 10 cm. Jika π = 22/7, volumenya adalah ...", ["770 cm³", "1.100 cm³", "1.540 cm³", "2.200 cm³"], 2, "V = πr²t = (22/7) × 7² × 10 = 1.540 cm³.", "C3"],
      ["Tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, luas selimutnya adalah ...", ["220 cm²", "440 cm²", "616 cm²", "748 cm²"], 1, "Luas selimut = 2πrt = 2 × (22/7) × 7 × 10 = 440 cm².", "C3"],
      ["Tabung tertutup memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, luas permukaannya adalah ...", ["440 cm²", "594 cm²", "748 cm²", "880 cm²"], 2, "Luas permukaan tertutup = 2πr(r + t) = 2 × (22/7) × 7 × 17 = 748 cm².", "C3"],
      ["Sebuah tabung tanpa tutup memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, bagian yang dihitung untuk luas permukaannya adalah ...", ["Dua lingkaran dan satu selimut", "Satu lingkaran dan satu selimut", "Satu lingkaran saja", "Selimut saja"], 1, "Tabung terbuka tanpa tutup memiliki satu alas dan satu selimut. Luasnya = πr² + 2πrt.", "C4"],
      ["Dua tabung memiliki luas alas yang sama. Tinggi tabung kedua 2 kali tinggi tabung pertama. Kesimpulan yang tepat tentang volumenya adalah ...", ["Volume tabung kedua sama", "Volume tabung kedua 2 kali volume pertama", "Volume tabung kedua 4 kali volume pertama", "Volume tabung kedua 8 kali volume pertama"], 1, "Volume tabung = luas alas × tinggi. Jika luas alas tetap dan tinggi menjadi dua kali, volume juga menjadi dua kali.", "C5"],
    ],
    Kerucut: [
      ["Kerucut memiliki ... titik puncak.", ["0", "1", "2", "3"], 1, "Kerucut memiliki satu titik puncak.", "C1"],
      ["Garis miring yang menghubungkan puncak kerucut dengan tepi lingkaran alas disebut ...", ["Jari-jari", "Diameter", "Garis pelukis", "Tinggi tegak"], 2, "Garis pelukis adalah garis miring dari puncak ke titik pada keliling alas. Tinggi tegak berbeda karena diukur tegak lurus ke alas.", "C2"],
      ["Jari-jari kerucut 3 cm dan tinggi tegak 4 cm. Volume kerucut adalah ...", ["9π cm³", "12π cm³", "18π cm³", "36π cm³"], 1, "V = ⅓πr²t = ⅓ × π × 3² × 4 = 12π cm³.", "C3"],
      ["Kerucut memiliki jari-jari 5 cm dan tinggi tegak 12 cm. Panjang garis pelukisnya adalah ...", ["10 cm", "12 cm", "13 cm", "17 cm"], 2, "Garis pelukis s = √(r² + t²) = √(5² + 12²) = √169 = 13 cm.", "C3"],
      ["Kerucut dengan jari-jari 7 cm dan garis pelukis 10 cm memiliki luas selimut ... (π = 22/7)", ["154 cm²", "220 cm²", "374 cm²", "440 cm²"], 1, "Luas selimut = πrs = (22/7) × 7 × 10 = 220 cm².", "C3"],
      ["Dua kerucut memiliki jari-jari alas sama. Tinggi kerucut kedua 3 kali tinggi pertama. Perbandingan volume kerucut kedua terhadap pertama adalah ...", ["1 : 3", "1 : 1", "2 : 3", "3 : 1"], 3, "Volume kerucut = ⅓ × luas alas × tinggi. Dengan luas alas sama, volume berbanding lurus dengan tinggi, sehingga perbandingannya 3 : 1.", "C4"],
      ["Sebuah kerucut memiliki jari-jari 7 cm dan garis pelukis 10 cm. Siswa menghitung luas permukaan hanya dengan πrs = 220 cm². Evaluasi yang tepat adalah ... (π = 22/7)", ["Benar, karena luas permukaan hanya selimut", "Salah, harus ditambah luas alas πr² = 154 cm² sehingga totalnya 374 cm²", "Salah, harus dikurangi luas alas sehingga hasilnya 66 cm²", "Benar, tetapi satuannya cm³"], 2, "πrs hanya menghitung luas selimut. Luas permukaan kerucut = luas alas + luas selimut = 154 + 220 = 374 cm².", "C5"],
    ],
    Bola: [
      ["Bola memiliki ... permukaan lengkung.", ["1", "2", "3", "Tidak memiliki permukaan"], 0, "Bola memiliki satu permukaan lengkung dan tidak mempunyai rusuk maupun titik sudut.", "C1"],
      ["Jika diameter bola 14 cm, jari-jarinya adalah ...", ["5 cm", "6 cm", "7 cm", "14 cm"], 2, "Jari-jari adalah setengah diameter, sehingga r = 14 ÷ 2 = 7 cm.", "C2"],
      ["Rumus luas permukaan bola adalah ...", ["L = πr²", "L = 2πr", "L = 4πr²", "L = ⅓πr³"], 2, "Luas permukaan bola = 4 × π × r².", "C2"],
      ["Jari-jari bola 3 cm. Volumenya adalah ...", ["12π cm³", "24π cm³", "36π cm³", "48π cm³"], 2, "V = 4/3 × π × r³ = 4/3 × π × 27 = 36π cm³.", "C3"],
      ["Jari-jari bola 5 cm. Luas permukaannya adalah ...", ["25π cm²", "50π cm²", "75π cm²", "100π cm²"], 3, "L = 4πr² = 4 × π × 5² = 100π cm².", "C3"],
      ["Sebuah bola dipotong melalui bidang yang melewati titik pusat sehingga terbentuk dua bagian sama besar. Volume setiap bagian adalah ...", ["⅓ volume bola", "½ volume bola", "⅔ volume bola", "Sama dengan volume bola"], 1, "Bidang melalui pusat membagi bola menjadi dua bagian sama besar. Volume setiap setengah bola adalah setengah volume bola utuh.", "C4"],
      ["Jari-jari sebuah bola diperbesar menjadi 2 kali semula. Pernyataan yang tepat adalah ...", ["Luas permukaan dan volume sama-sama menjadi 2 kali", "Luas permukaan menjadi 4 kali dan volume menjadi 8 kali", "Luas permukaan menjadi 8 kali dan volume menjadi 4 kali", "Luas permukaan dan volume sama-sama menjadi 4 kali"], 1, "Luas permukaan bergantung pada r² sehingga menjadi 2² = 4 kali. Volume bergantung pada r³ sehingga menjadi 2³ = 8 kali.", "C5"],
    ],
  };
  const typeInfo = {
    materi: {
      title: "Kuis Per Materi",
      desc: "Pilih satu bangun ruang untuk mengukur pemahamanmu. Terdiri dari 7 soal.",
      icon: "assets/images/kuis/icon_kuispermateri.png",
      count: 7,
    },
    campuran: {
      title: "Kuis Campuran",
      desc: "Uji pemahamanmu melalui 10 soal yang mencakup ketujuh bangun ruang.",
      icon: "assets/images/kuis/icon_kuiscampuran.png",
      count: 10,
    },
    tantangan: {
      title: "Kuis Tantangan",
      desc: "Hadapi 10 soal penalaran yang didominasi analisis dan evaluasi (C4–C5).",
      icon: "assets/images/kuis/icontantangan.png",
      count: 10,
    },
  };
  let selectedType = "materi",
    questions = [],
    index = 0,
    score = 0,
    answers = [],
    timer = null,
    seconds = 600,
    selectedDurationMinutes = 10,
    isPaused = false,
    planDifficulty = "",
    activePlanId = null,
    planQuizTopics = [],
    planQuestionCount = 0;

  // Dipanggil oleh Rencana Belajarku untuk menyiapkan kuis per materi.
  window.openKuisForPlan = ({ topic, topics: plannedTopics = [], difficulty, planId } = {}) => {
    const validTopics = ["Kubus", "Balok", "Prisma", "Limas", "Tabung", "Kerucut", "Bola"];
    const topicList = [...new Set((plannedTopics.length ? plannedTopics : [topic]).filter((name) => validTopics.includes(name)))];
    planQuizTopics = topicList.length ? topicList : ["Kubus"];
    const selectedTopic = planQuizTopics[0];
    selectedType = "materi";
    topicSelect.disabled = false;
    topicSelect.value = selectedTopic;
    planDifficulty = ["mudah", "sedang", "sulit"].includes(difficulty) ? difficulty : "";
    planQuestionCount = 5 * planQuizTopics.length;
    activePlanId = planId || null;
    const info = typeInfo[selectedType];
    $("kuisSetupTitle").textContent = planQuizTopics.length > 1 ? "Kuis Rencana Belajarku" : info.title;
    $("kuisSetupDescription").textContent = `Kuis disiapkan untuk ${planQuizTopics.join(", ")} dengan tingkat kesulitan ${planDifficulty || "sedang"}.`;
    $("kuisCountLabel").textContent = `${planQuestionCount} soal`;
    updateSetupShape(selectedTopic);
    body.classList.remove("page-materi", "page-explorasi3d", "page-video", "page-latihan-soal");
    body.classList.add("page-kuis");
    showOnly(setup);
    applyQuizMascots();
    return true;
  };
  const showToast = (msg) => {
    if (typeof window.showToast === "function") window.showToast(msg);
  };
  const showOnly = (target) => {
    [home, setup, play, result].forEach((el) => (el.hidden = el !== target));
  };
  function openKuis() {
    body.classList.remove(
      "page-materi",
      "page-explorasi3d",
      "page-video",
      "page-latihan-soal",
    );
    body.classList.add("page-kuis");
    showOnly(home);
  }
  document.querySelectorAll("[data-page]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (btn.dataset.page === "Kuis") {
        openKuis();
        showToast("Pilih jenis kuis yang ingin kamu kerjakan.");
      } else body.classList.remove("page-kuis");
    }),
  );
  document.querySelectorAll("[data-quiz]").forEach((btn) =>
    btn.addEventListener("click", () => {
      selectedType = btn.dataset.quiz;
      planDifficulty = "";
      activePlanId = null;
      planQuizTopics = [];
      planQuestionCount = 0;
      const info = typeInfo[selectedType];
      $("kuisSetupTitle").textContent = info.title;
      $("kuisSetupDescription").textContent = info.desc;
      $("kuisCountLabel").textContent = `${info.count} soal`;
      topicSelect.disabled = selectedType !== "materi";
      topicSelect.value = "Kubus";
      updateSetupShape(topicSelect.value);
  applyQuizMascots();
      showOnly(setup);
    }),
  );
  topicSelect.addEventListener("change", () =>
    updateSetupShape(topicSelect.value),
  );

  // Pengaturan durasi kuis mandiri: hanya mengganti isi kartu waktu yang sudah ada.
  function setupQuizDurationControl() {
    const durationChip = view.querySelector(".kuis-info-chips .kuis-info-chip");
    if (!durationChip) return;

    const textWrap = durationChip.querySelector("span");
    if (!textWrap) return;

    textWrap.replaceChildren();

    const durationSelect = document.createElement("select");
    durationSelect.id = "kuisDurationSelect";
    durationSelect.setAttribute("aria-label", "Pilih waktu pengerjaan kuis");
    durationSelect.className = "kuis-duration-select";

    [
      { value: 5, label: "5 menit" },
      { value: 10, label: "10 menit" },
      { value: 15, label: "15 menit" },
      { value: 20, label: "20 menit" },
      { value: 30, label: "30 menit" },
      { value: 45, label: "45 menit" },
    ].forEach((option) => {
      const item = document.createElement("option");
      item.value = String(option.value);
      item.textContent = option.label;
      durationSelect.appendChild(item);
    });

    durationSelect.value = String(selectedDurationMinutes);
    durationSelect.addEventListener("change", () => {
      const nextDuration = Number(durationSelect.value);
      if (Number.isFinite(nextDuration) && nextDuration > 0) {
        selectedDurationMinutes = nextDuration;
      }
    });

    const helper = document.createElement("small");
    helper.textContent = "Atur sebelum mulai";

    textWrap.append(durationSelect, helper);
  }

  setupQuizDurationControl();
  updateSetupShape(topicSelect.value);
  $("kuisBack").addEventListener("click", () => showOnly(home));
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function startQuiz() {
    let pool = [];
    if (selectedType === "materi") {
      const topicsForPlan = planQuizTopics.length ? planQuizTopics : [topicSelect.value];
      if (planQuizTopics.length) {
        const rank = (level) => {
          const groups = { mudah: ["C1", "C2", "C3"], sedang: ["C2", "C3", "C4"], sulit: ["C4", "C5", "C3"] };
          const position = (groups[planDifficulty] || groups.sedang).indexOf(level);
          return position < 0 ? 99 : position;
        };
        pool = topicsForPlan.flatMap((topic) =>
          [...bank[topic]]
            .sort((a, b) => rank(a[4]) - rank(b[4]))
            .slice(0, 5)
            .map((q) => ({ ...q, topic })),
        );
      } else {
        pool = bank[topicSelect.value].map((q) => ({ ...q, topic: topicSelect.value }));
      }
    } else if (selectedType === "campuran") {
      // Satu soal dari setiap bangun ruang, ditambah tiga soal acak yang berbeda.
      const onePerTopic = topics.map((topic) => {
        const selected = shuffle(bank[topic])[0];
        return { ...selected, topic };
      });
      const used = new Set(onePerTopic.map((q) => `${q.topic}|${q[0]}`));
      const additional = shuffle(
        topics.flatMap((topic) => bank[topic]
          .filter((q) => !used.has(`${topic}|${q[0]}`))
          .map((q) => ({ ...q, topic }))),
      ).slice(0, 3);
      pool = shuffle([...onePerTopic, ...additional]);
    } else {
      // Tantangan selalu mencakup ketujuh materi: satu soal C4/C5 per materi,
      // lalu tiga soal C4/C5 tambahan dari bank yang belum terpilih.
      const onePerTopic = topics.map((topic) => {
        const advanced = bank[topic].filter((q) => ["C4", "C5"].includes(q[4]));
        return { ...shuffle(advanced)[0], topic };
      });
      const used = new Set(onePerTopic.map((q) => `${q.topic}|${q[0]}`));
      const additional = shuffle(
        topics.flatMap((topic) => bank[topic]
          .filter((q) => ["C4", "C5"].includes(q[4]) && !used.has(`${topic}|${q[0]}`))
          .map((q) => ({ ...q, topic }))),
      ).slice(0, 3);
      pool = shuffle([...onePerTopic, ...additional]);
    }
    questions = (planQuizTopics.length ? pool : shuffle(pool))
      .slice(0, planQuestionCount || typeInfo[selectedType].count)
      .map((q) => ({
        topic: q.topic || topicSelect.value,
        prompt: q[0],
        choices: q[1],
        answer: q[2],
        explanation: q[3],
        level: q[4],
      }));
    index = 0;
    score = 0;
    answers = [];
    seconds = selectedDurationMinutes * 60;
    isPaused = false;
    $("kuisPlayName").textContent = planQuizTopics.length > 1
      ? `Kuis Rencana Belajarku · ${planQuizTopics.join(", ")}`
      : typeInfo[selectedType].title;
    $("kuisScoreLive").textContent = "0";
    $("kuisPause").textContent = "Ⅱ";
    $("kuisPauseScreen").hidden = true;
    showOnly(play);
    applyQuizMascots();
    renderQuestion();
    startTimer();
  }
  $("kuisConfirm").addEventListener("click", startQuiz);
  function startTimer() {
    clearInterval(timer);
    const timerEl = $("kuisTimer");
    const warningPoints = [
      [120, "Waktu tersisa 2 menit. Periksa kembali jawabanmu, ya!"],
      [60, "Satu menit lagi! Segera selesaikan kuis."],
      [30, "30 detik terakhir! Pilih jawabanmu sekarang."],
    ].filter(([point]) => point < selectedDurationMinutes * 60);
    const warnings = Object.fromEntries(warningPoints);
    timerEl.classList.remove("timer-warning", "timer-critical");
    timerEl.setAttribute("role", "status");
    timerEl.setAttribute("aria-live", "polite");
    const initialMinutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const initialSeconds = String(seconds % 60).padStart(2, "0");
    timerEl.textContent = `${initialMinutes}:${initialSeconds}`;
    timer = setInterval(() => {
      if (isPaused) return;
      seconds--;
      const m = String(Math.floor(seconds / 60)).padStart(2, "0"),
        s = String(seconds % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s}`;
      if (Object.prototype.hasOwnProperty.call(warnings, seconds)) {
        timerEl.classList.add("timer-warning");
        if (seconds <= 60) timerEl.classList.add("timer-critical");
        showToast(warnings[seconds]);
      }
      if (seconds <= 0) {
        clearInterval(timer);
        finishQuiz(true);
      }
    }, 1000);
  }
  function renderQuestion() {
    const q = questions[index];
    $("kuisQuestionTopic").textContent = q.topic.toUpperCase();
    $("kuisQuestionCount").textContent =
      `Soal ${index + 1} dari ${questions.length}`;
    $("kuisScoreLive").textContent = score;
    const shapeFiles = {
      Kubus: "01_Kubus.png",
      Balok: "02_Balok.png",
      Prisma: "03_Prisma.png",
      Limas: "04_Limas.png",
      Tabung: "05_Tabung.png",
      Kerucut: "06_Kerucut.png",
      Bola: "07_Bola.png",
    };
    $("kuisShapeArt").src =
      `assets/images/kuis/tampilankuis/${shapeFiles[q.topic] || shapeFiles.Kubus}`;
    $("kuisShapeArt").alt = `Ilustrasi ${q.topic}`;
    $("kuisLevel").textContent = `Level Kognitif ${q.level}`;
    $("kuisQuestionText").textContent = q.prompt;
    $("kuisProgress").style.width = `${(index / questions.length) * 100}%`;
    $("kuisFeedback").hidden = true;
    $("kuisNext").disabled = true;
    $("kuisNext").textContent =
      index === questions.length - 1 ? "Lihat Hasil ➜" : "Soal Berikutnya ➜";
    const labels = ["A", "B", "C", "D"];
    $("kuisAnswers").innerHTML = "";
    q.choices.forEach((choice, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kuis-answer";
      b.innerHTML = `<b>${labels[i]}</b><span></span>`;
      b.querySelector("span").textContent = choice;
      b.addEventListener("click", () => chooseAnswer(i));
      $("kuisAnswers").appendChild(b);
    });
  }
  function chooseAnswer(choice) {
    const q = questions[index];
    if (answers[index] !== undefined) return;
    answers[index] = choice;
    const correct = choice === q.answer;
    if (correct) score += 20;
    $("kuisScoreLive").textContent = score;
    [...$("kuisAnswers").children].forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      if (i === choice && !correct) b.classList.add("wrong");
    });
    $("kuisFeedback").hidden = false;
    $("kuisFeedback").textContent =
      `${correct ? "✓ Tepat sekali!" : "Belum tepat."} ${q.explanation}`;
    $("kuisNext").disabled = false;
    $("kuisProgress").style.width =
      `${((index + 1) / questions.length) * 100}%`;
  }
  $("kuisNext").addEventListener("click", () => {
    if (index < questions.length - 1) {
      index++;
      renderQuestion();
    } else finishQuiz(false);
  });
  function finishQuiz(timeout) {
    clearInterval(timer);
    isPaused = false;
    $("kuisPauseScreen").hidden = true;
    $("kuisTimer").classList.remove("timer-warning", "timer-critical");
    showOnly(result);
    applyQuizMascots();
    const maxScore = questions.length * 20;
    const percent = Math.round((score / maxScore) * 100);
    const quizTopicNames = [...new Set(questions.map((question) => question.topic).filter(Boolean))];
    const quizTopicResults = quizTopicNames.map((topic) => {
      const items = questions.map((question, questionIndex) => ({ question, answer: answers[questionIndex] }))
        .filter((item) => item.question.topic === topic);
      const correctCount = items.filter((item) => item.answer === item.question.answer).length;
      const incorrectItems = items.filter((item) => item.answer !== item.question.answer);
      return {
        topic,
        score: items.length ? Math.round((correctCount / items.length) * 100) : 0,
        total: items.length,
        weakTopics: incorrectItems.length ? [topic] : [],
        weakIndicators: incorrectItems.map(({ question }) => ({ topic, indicator: question[0] || question.prompt, level: question[4] || question.level || "" })),
      };
    });
    const quizWeakTopics = [...new Set(quizTopicResults.filter((item) => item.weakTopics.length).map((item) => item.topic))];
    const quizWeakIndicators = quizTopicResults.flatMap((item) => item.weakIndicators);
    if (selectedType === "materi" && planQuizTopics.length > 1) {
      planQuizTopics.forEach((topic) => {
        const topicQuestions = questions
          .map((question, questionIndex) => ({ question, answer: answers[questionIndex] }))
          .filter((item) => item.question.topic === topic);
        const topicCorrect = topicQuestions.filter((item) => item.answer === item.question.answer).length;
        const topicPercent = topicQuestions.length ? Math.round((topicCorrect / topicQuestions.length) * 100) : 0;
        window.recordLearningProgress?.("kuis", "materi", topic, {
          score: topicPercent, points: topicCorrect * 20, total: topicQuestions.length,
          weakTopics: topicQuestions.some((item) => item.answer !== item.question.answer) ? [topic] : [],
          weakIndicators: topicQuestions.filter((item) => item.answer !== item.question.answer)
            .map((item) => ({ topic, indicator: item.question[0] || item.question.prompt, level: item.question[4] || item.question.level || "" })),
          topicResults: [{ topic, score: topicPercent, total: topicQuestions.length,
            weakTopics: topicQuestions.some((item) => item.answer !== item.question.answer) ? [topic] : [],
            weakIndicators: topicQuestions.filter((item) => item.answer !== item.question.answer)
              .map((item) => ({ topic, indicator: item.question[0] || item.question.prompt, level: item.question[4] || item.question.level || "" })) }],
        });
      });
    } else {
      window.recordLearningProgress?.(
        "kuis",
        selectedType,
        selectedType === "materi" ? topicSelect.value : null,
        { score: percent, points: score, total: questions.length,
          topics: quizTopicNames, weakTopics: quizWeakTopics,
          weakIndicators: quizWeakIndicators, topicResults: quizTopicResults },
      );
    }
    window.trackBangunRuangActivity?.("quiz_completed", {
      title: selectedType === "materi" ? topicSelect.value : selectedType,
      score: percent,
      points: score,
      total: questions.length,
    });
    if (activePlanId) {
      window.dispatchEvent(new CustomEvent("br:srl-quiz-result", {
        detail: {
          planId: activePlanId,
          score: percent,
          correctAnswers: Math.round(score / 20),
          totalQuestions: questions.length,
          quizTopic: topicSelect.value,
          quizTopics: planQuizTopics.length ? [...planQuizTopics] : [topicSelect.value],
        },
      }));
      activePlanId = null;
      planDifficulty = "";
      planQuizTopics = [];
      planQuestionCount = 0;
      showToast("Kuis selesai. Hasil belajarmu tercatat dan dapat dilihat di Progres Belajar.");
    }
    $("kuisScore").textContent = score;
    $("kuisResultTitle").textContent =
      percent >= 80
        ? "Hebat! Pemahamanmu sangat baik!"
        : percent >= 60
          ? "Bagus! Terus tingkatkan pemahamanmu."
          : "Tetap semangat! Ayo pelajari kembali materinya.";
    $("kuisResultSummary").textContent =
      `Kamu memperoleh ${score} dari ${maxScore} poin (${percent}%).${timeout ? " Waktu pengerjaan telah habis." : ""}`;
    $("kuisReviewList").hidden = true;
  }
  $("kuisQuit").addEventListener("click", () => {
    // Keluar langsung tanpa dialog konfirmasi browser.
    clearInterval(timer);
    timer = null;
    isPaused = false;
    $("kuisPauseScreen").hidden = true;
    $("kuisTimer").classList.remove("timer-warning", "timer-critical");
    showOnly(home);
  });
  $("kuisPause").addEventListener("click", () => {
    isPaused = !isPaused;
    $("kuisPauseScreen").hidden = !isPaused;
    $("kuisPause").textContent = isPaused ? "▶" : "Ⅱ";
    $("kuisPause").setAttribute(
      "aria-label",
      isPaused ? "Lanjutkan kuis" : "Jeda kuis",
    );
  });
  $("kuisResume").addEventListener("click", () => {
    isPaused = false;
    $("kuisPauseScreen").hidden = true;
    $("kuisPause").textContent = "Ⅱ";
    $("kuisPause").setAttribute("aria-label", "Jeda kuis");
  });
  $("kuisReview").addEventListener("click", () => {
    const box = $("kuisReviewList");
    box.innerHTML = "";
    questions.forEach((q, i) => {
      const item = document.createElement("article");
      item.className = "kuis-review-item";
      const title = document.createElement("strong");
      title.textContent = `${i + 1}. ${q.topic} — ${q.prompt}`;
      const p = document.createElement("p");
      const chosen =
        answers[i] === undefined ? "Belum dijawab" : q.choices[answers[i]];
      const status =
        answers[i] === q.answer
          ? "Jawabanmu benar."
          : answers[i] === undefined
            ? "Kamu belum memilih jawaban."
            : "Jawabanmu belum tepat.";
      p.textContent = `${status} Jawabanmu: ${chosen}. Jawaban benar: ${q.choices[q.answer]}. Pembahasan: ${q.explanation}`;
      item.append(title, p);
      box.appendChild(item);
    });
    box.hidden = false;
  });
  $("kuisRetry").addEventListener("click", startQuiz);
  $("kuisHomeButton").addEventListener("click", () => {
    clearInterval(timer);
    isPaused = false;
    $("kuisPauseScreen").hidden = true;
    $("kuisTimer").classList.remove("timer-warning", "timer-critical");
    showOnly(home);
  });
})();
