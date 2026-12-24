/* Interaksi Latihan Soal BangunRuang — fokus visual-spasial dan dukungan SRL */
(() => {
  const body = document.body;
  const topicGrid = document.getElementById("latihanTopicGrid");
  const builder = document.getElementById("latihanBuilder");
  const workspace = document.getElementById("latihanWorkspace");
  const resultPanel = document.getElementById("latihanResult");
  if (!topicGrid || !builder || !workspace || !resultPanel) return;

  const $ = (id) => document.getElementById(id);
  const topicButtons = [...topicGrid.querySelectorAll("[data-latihan-topic]")];
  const countSelect = $("latihanQuestionCount");
  const difficultySelect = $("latihanDifficulty");
  const selectionNote = $("latihanSelectionNote");

  const topics = {
  "kubus": {
    "name": "Kubus",
    "qs": [
      {
        "prompt": "Kubus memiliki ... sisi berbentuk persegi yang sama besar.",
        "choices": [
          "6",
          "4",
          "8",
          "12"
        ],
        "answer": 0,
        "explanation": "Kubus mempunyai 6 sisi berbentuk persegi yang kongruen.",
        "level": "C1",
        "indicator": "Mengenali jumlah dan bentuk sisi kubus",
        "visual": "cube"
      },
      {
        "prompt": "Jaring-jaring kubus yang benar tersusun atas ...",
        "choices": [
          "6 persegi sama besar",
          "4 persegi dan 2 lingkaran",
          "2 persegi dan 4 segitiga",
          "6 persegi panjang berbeda ukuran"
        ],
        "answer": 0,
        "explanation": "Jaring-jaring kubus terdiri atas enam persegi kongruen yang dapat dilipat menjadi kubus.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan bangun ruang",
        "visual": "net"
      },
      {
        "prompt": "Sebuah kubus memiliki panjang rusuk 4 cm. Volume kubus tersebut adalah ...",
        "choices": [
          "16 cm³",
          "48 cm³",
          "64 cm³",
          "96 cm³"
        ],
        "answer": 2,
        "explanation": "V = s × s × s = 4 × 4 × 4 = 64 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume kubus",
        "visual": "cube"
      },
      {
        "prompt": "Kubus dengan panjang rusuk 5 cm akan dilapisi seluruh permukaannya. Luas bahan minimum yang diperlukan adalah ...",
        "choices": [
          "25 cm²",
          "100 cm²",
          "125 cm²",
          "150 cm²"
        ],
        "answer": 3,
        "explanation": "Luas permukaan kubus = 6s² = 6 × 5² = 150 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas seluruh sisi kubus",
        "visual": "cube"
      },
      {
        "prompt": "Raka menyatakan bahwa kerangka kubus dengan rusuk 3 cm membutuhkan kawat 9 cm karena kubus memiliki 3 arah rusuk. Penilaian yang tepat adalah ...",
        "choices": [
          "9 cm",
          "18 cm",
          "27 cm",
          "36 cm"
        ],
        "answer": 3,
        "explanation": "Pernyataan Raka tidak tepat. Kubus memiliki 12 rusuk, sehingga panjang kawat = 12 × 3 = 36 cm.",
        "level": "C5",
        "indicator": "Menerapkan konsep panjang kerangka kubus",
        "visual": "cube"
      }
    ]
  },
  "balok": {
    "name": "Balok",
    "qs": [
      {
        "prompt": "Balok mempunyai berapa sisi, rusuk, dan titik sudut secara berurutan?",
        "choices": [
          "6 sisi, 12 rusuk, 8 titik sudut",
          "6 sisi, 8 rusuk, 12 titik sudut",
          "4 sisi, 12 rusuk, 8 titik sudut",
          "6 sisi, 12 rusuk, 6 titik sudut"
        ],
        "answer": 0,
        "explanation": "Balok mempunyai 6 sisi, 12 rusuk, dan 8 titik sudut.",
        "level": "C1",
        "indicator": "Mengenali unsur-unsur balok",
        "visual": "cuboid"
      },
      {
        "prompt": "Jaring-jaring balok tersusun atas ...",
        "choices": [
          "6 persegi panjang, dengan sisi berhadapan berpasangan sama ukuran",
          "6 lingkaran",
          "2 segitiga dan 4 persegi",
          "3 persegi dan 3 lingkaran"
        ],
        "answer": 0,
        "explanation": "Jaring-jaring balok terdiri atas enam bidang persegi panjang. Tiga pasang sisi yang berhadapan memiliki ukuran sama.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan sisi balok",
        "visual": "net"
      },
      {
        "prompt": "Sebuah balok memiliki panjang 8 cm, lebar 4 cm, dan tinggi 3 cm. Volumenya adalah ...",
        "choices": [
          "15 cm³",
          "48 cm³",
          "96 cm³",
          "128 cm³"
        ],
        "answer": 2,
        "explanation": "V = p × l × t = 8 × 4 × 3 = 96 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume balok",
        "visual": "cuboid"
      },
      {
        "prompt": "Balok berukuran 8 cm × 4 cm × 3 cm. Luas permukaannya adalah ...",
        "choices": [
          "96 cm²",
          "112 cm²",
          "128 cm²",
          "136 cm²"
        ],
        "answer": 3,
        "explanation": "L = 2(pl + pt + lt) = 2(32 + 24 + 12) = 136 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas tiga pasang sisi balok",
        "visual": "cuboid"
      },
      {
        "prompt": "Dina menghitung kerangka balok berukuran 8 cm × 4 cm × 3 cm dengan rumus p + l + t. Evaluasi yang benar adalah ...",
        "choices": [
          "15 cm",
          "30 cm",
          "45 cm",
          "60 cm"
        ],
        "answer": 3,
        "explanation": "Rumus Dina belum tepat karena setiap ukuran muncul pada empat rusuk. Panjang kerangka = 4(8 + 4 + 3) = 60 cm.",
        "level": "C5",
        "indicator": "Menerapkan rumus panjang kerangka balok",
        "visual": "cuboid"
      }
    ]
  },
  "prisma": {
    "name": "Prisma Segitiga",
    "qs": [
      {
        "prompt": "Prisma segitiga memiliki ...",
        "choices": [
          "2 sisi segitiga dan 3 sisi tegak persegi panjang",
          "1 sisi segitiga dan 4 sisi persegi",
          "2 lingkaran dan 1 persegi panjang",
          "3 sisi segitiga dan 2 sisi persegi panjang"
        ],
        "answer": 0,
        "explanation": "Prisma segitiga memiliki 5 sisi: dua segitiga kongruen sebagai alas dan tutup, serta tiga persegi panjang sebagai sisi tegak.",
        "level": "C1",
        "indicator": "Mengenali unsur dan sisi prisma segitiga",
        "visual": "prism"
      },
      {
        "prompt": "Jaring-jaring prisma segitiga yang tepat terdiri atas ...",
        "choices": [
          "2 segitiga kongruen dan 3 persegi panjang",
          "1 segitiga dan 2 persegi panjang",
          "3 segitiga dan 2 lingkaran",
          "2 persegi dan 3 segitiga"
        ],
        "answer": 0,
        "explanation": "Jaring-jaring prisma segitiga memuat dua alas segitiga kongruen dan tiga sisi tegak berbentuk persegi panjang.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan prisma segitiga",
        "visual": "net"
      },
      {
        "prompt": "Sebuah prisma segitiga memiliki luas alas 12 cm² dan panjang prisma 7 cm. Volume prisma adalah ...",
        "choices": [
          "19 cm³",
          "42 cm³",
          "84 cm³",
          "96 cm³"
        ],
        "answer": 2,
        "explanation": "V = luas alas × panjang prisma = 12 × 7 = 84 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume prisma segitiga",
        "visual": "prism"
      },
      {
        "prompt": "Alas prisma segitiga sama sisi memiliki panjang sisi 4 cm. Keliling alasnya 12 cm dan panjang prisma 8 cm. Luas selimut prisma adalah ...",
        "choices": [
          "24 cm²",
          "48 cm²",
          "72 cm²",
          "96 cm²"
        ],
        "answer": 3,
        "explanation": "Luas selimut = keliling alas × panjang prisma = 12 × 8 = 96 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas selimut prisma",
        "visual": "prism"
      },
      {
        "prompt": "Seorang siswa menghitung luas permukaan prisma segitiga dengan 12 + (12 × 5), tanpa menghitung alas yang kedua. Penilaian yang tepat adalah ...",
        "choices": [
          "36 cm²",
          "60 cm²",
          "84 cm²",
          "96 cm²"
        ],
        "answer": 2,
        "explanation": "Perhitungan itu belum tepat karena prisma memiliki dua alas segitiga. Luas permukaan = 2(12) + 12(5) = 84 cm².",
        "level": "C5",
        "indicator": "Mengevaluasi luas seluruh permukaan prisma",
        "visual": "prism"
      }
    ]
  },
  "limas": {
    "name": "Limas Segiempat",
    "qs": [
      {
        "prompt": "Limas segiempat beraturan memiliki ...",
        "choices": [
          "1 alas persegi dan 4 sisi tegak segitiga",
          "2 alas persegi dan 4 sisi tegak",
          "1 alas lingkaran dan 1 selimut",
          "4 alas segitiga dan 1 sisi persegi panjang"
        ],
        "answer": 0,
        "explanation": "Limas segiempat memiliki satu alas persegi dan empat sisi tegak berbentuk segitiga.",
        "level": "C1",
        "indicator": "Mengenali sisi-sisi limas segiempat",
        "visual": "pyramid"
      },
      {
        "prompt": "Jaring-jaring limas segiempat tersusun atas ...",
        "choices": [
          "1 persegi dan 4 segitiga",
          "2 persegi dan 4 segitiga",
          "1 persegi panjang dan 4 lingkaran",
          "4 persegi panjang dan 1 segitiga"
        ],
        "answer": 0,
        "explanation": "Jaring-jaring limas segiempat terdiri atas satu persegi sebagai alas dan empat segitiga sebagai sisi tegak.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan limas",
        "visual": "net"
      },
      {
        "prompt": "Luas alas limas 36 cm² dan tinggi tegaknya 9 cm. Volume limas adalah ...",
        "choices": [
          "108 cm³",
          "162 cm³",
          "216 cm³",
          "324 cm³"
        ],
        "answer": 0,
        "explanation": "V = ⅓ × luas alas × t = ⅓ × 36 × 9 = 108 cm³. Tinggi yang digunakan adalah tinggi tegak limas.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume limas",
        "visual": "pyramid"
      },
      {
        "prompt": "Sebuah limas segiempat memiliki sisi alas a = 6 cm dan tinggi sisi tegak s = 5 cm. Luas selimutnya adalah ...",
        "choices": [
          "30 cm²",
          "60 cm²",
          "90 cm²",
          "120 cm²"
        ],
        "answer": 1,
        "explanation": "Luas selimut = 4 × (½ × a × s) = 2as = 2 × 6 × 5 = 60 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas empat sisi tegak limas",
        "visual": "pyramid"
      },
      {
        "prompt": "Limas segiempat memiliki luas alas 36 cm² dan luas selimut 60 cm². Luas permukaannya adalah ...",
        "choices": [
          "24 cm²",
          "60 cm²",
          "96 cm²",
          "216 cm²"
        ],
        "answer": 2,
        "explanation": "Luas permukaan = luas alas + luas selimut = 36 + 60 = 96 cm².",
        "level": "C5",
        "indicator": "Menerapkan hubungan luas alas dan luas selimut limas",
        "visual": "pyramid"
      }
    ]
  },
  "tabung": {
    "name": "Tabung",
    "qs": [
      {
        "prompt": "Tabung tertutup memiliki ...",
        "choices": [
          "2 sisi datar berbentuk lingkaran dan 1 sisi lengkung",
          "1 sisi datar dan 2 sisi segitiga",
          "3 sisi datar berbentuk persegi",
          "2 alas lingkaran dan 1 titik puncak"
        ],
        "answer": 0,
        "explanation": "Tabung memiliki dua sisi datar berbentuk lingkaran (alas dan tutup) serta satu sisi lengkung (selimut).",
        "level": "C1",
        "indicator": "Mengenali sisi-sisi tabung",
        "visual": "cylinder"
      },
      {
        "prompt": "Jaring-jaring tabung tertutup terdiri atas ...",
        "choices": [
          "1 persegi panjang dan 2 lingkaran",
          "2 persegi panjang dan 1 lingkaran",
          "1 juring dan 1 lingkaran",
          "3 lingkaran"
        ],
        "answer": 0,
        "explanation": "Selimut tabung dibentangkan menjadi persegi panjang, sedangkan alas dan tutupnya berupa dua lingkaran.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan tabung",
        "visual": "net"
      },
      {
        "prompt": "Tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, volumenya adalah ...",
        "choices": [
          "440 cm³",
          "770 cm³",
          "1.540 cm³",
          "3.080 cm³"
        ],
        "answer": 2,
        "explanation": "V = πr²t = 22/7 × 7² × 10 = 1.540 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume tabung",
        "visual": "cylinder"
      },
      {
        "prompt": "Tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Dengan π = 22/7, luas selimutnya adalah ...",
        "choices": [
          "220 cm²",
          "440 cm²",
          "594 cm²",
          "748 cm²"
        ],
        "answer": 1,
        "explanation": "Luas selimut = 2πrt = 2 × 22/7 × 7 × 10 = 440 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas selimut tabung",
        "visual": "cylinder"
      },
      {
        "prompt": "Tabung berjari-jari 7 cm dan tinggi 10 cm dibuat dalam dua bentuk: tertutup dan tanpa tutup. Berapa selisih luas permukaan keduanya (π = 22/7)?",
        "choices": [
          "440 cm²",
          "594 cm²",
          "748 cm²",
          "902 cm²"
        ],
        "answer": 1,
        "explanation": "Selisihnya adalah luas satu tutup lingkaran: πr² = 22/7 × 7² = 154 cm². Luas tertutup 748 cm² dan tanpa tutup 594 cm².",
        "level": "C5",
        "indicator": "Memilih rumus luas permukaan tabung terbuka",
        "visual": "cylinder"
      }
    ]
  },
  "kerucut": {
    "name": "Kerucut",
    "qs": [
      {
        "prompt": "Kerucut memiliki ...",
        "choices": [
          "1 alas lingkaran, 1 selimut lengkung, dan 1 titik puncak",
          "2 alas lingkaran dan 1 tutup",
          "6 sisi datar dan 8 titik sudut",
          "1 alas persegi dan 4 sisi segitiga"
        ],
        "answer": 0,
        "explanation": "Kerucut memiliki dua sisi (alas lingkaran dan selimut lengkung), satu rusuk lengkung, serta satu titik puncak.",
        "level": "C1",
        "indicator": "Mengenali unsur-unsur kerucut",
        "visual": "cone"
      },
      {
        "prompt": "Jaring-jaring kerucut terdiri atas ...",
        "choices": [
          "1 lingkaran dan 1 juring lingkaran",
          "2 lingkaran dan 1 persegi panjang",
          "1 persegi dan 4 segitiga",
          "1 lingkaran dan 1 persegi panjang"
        ],
        "answer": 0,
        "explanation": "Ketika dibuka, alas kerucut berupa lingkaran dan selimutnya berupa juring lingkaran.",
        "level": "C2",
        "indicator": "Menghubungkan jaring-jaring dengan kerucut",
        "visual": "net"
      },
      {
        "prompt": "Kerucut memiliki jari-jari 3 cm dan tinggi 4 cm. Dengan π = 3,14, volumenya adalah ...",
        "choices": [
          "12,56 cm³",
          "28,26 cm³",
          "37,68 cm³",
          "113,04 cm³"
        ],
        "answer": 2,
        "explanation": "V = ⅓ × π × r² × t = ⅓ × 3,14 × 9 × 4 = 37,68 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume kerucut",
        "visual": "cone"
      },
      {
        "prompt": "Kerucut memiliki jari-jari 5 cm dan tinggi tegak 12 cm. Panjang garis pelukisnya adalah ...",
        "choices": [
          "7 cm",
          "10 cm",
          "13 cm",
          "17 cm"
        ],
        "answer": 2,
        "explanation": "Garis pelukis s = √(r² + t²) = √(5² + 12²) = √169 = 13 cm.",
        "level": "C4",
        "indicator": "Menganalisis hubungan jari-jari, tinggi, dan garis pelukis",
        "visual": "cone"
      },
      {
        "prompt": "Bima menghitung luas selimut kerucut berjari-jari 7 cm dan garis pelukis 10 cm dengan rumus π × r × t. Evaluasi yang tepat adalah ...",
        "choices": [
          "154 cm²",
          "220 cm²",
          "374 cm²",
          "440 cm²"
        ],
        "answer": 2,
        "explanation": "Rumus Bima tidak tepat karena luas selimut memakai garis pelukis (s), bukan tinggi tegak (t). Luas selimut = π × 7 × 10 = 220 cm².",
        "level": "C5",
        "indicator": "Menerapkan rumus luas permukaan kerucut",
        "visual": "cone"
      }
    ]
  },
  "bola": {
    "name": "Bola",
    "qs": [
      {
        "prompt": "Bola memiliki ...",
        "choices": [
          "1 permukaan lengkung tanpa rusuk dan titik sudut",
          "6 sisi datar dan 12 rusuk",
          "2 sisi datar dan 1 titik puncak",
          "1 alas lingkaran dan 1 selimut"
        ],
        "answer": 0,
        "explanation": "Bola dibatasi satu permukaan lengkung dan tidak memiliki rusuk maupun titik sudut.",
        "level": "C1",
        "indicator": "Mengenali karakteristik permukaan bola",
        "visual": "sphere"
      },
      {
        "prompt": "Jika bola dipotong oleh bidang yang melalui titik pusatnya, bentuk penampangnya adalah ...",
        "choices": [
          "Segitiga",
          "Lingkaran",
          "Persegi",
          "Juring lingkaran"
        ],
        "answer": 1,
        "explanation": "Penampang bola oleh bidang yang melalui pusat berbentuk lingkaran. Potongan tersebut membagi bola menjadi dua belahan sama besar.",
        "level": "C2",
        "indicator": "Memahami penampang dan pembagian bola",
        "visual": "section"
      },
      {
        "prompt": "Jari-jari sebuah bola 3 cm. Dengan π = 3,14, volumenya adalah ...",
        "choices": [
          "28,26 cm³",
          "56,52 cm³",
          "113,04 cm³",
          "226,08 cm³"
        ],
        "answer": 2,
        "explanation": "V = ⁴⁄₃ × π × r³ = ⁴⁄₃ × 3,14 × 3³ = 113,04 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume bola",
        "visual": "sphere"
      },
      {
        "prompt": "Diameter sebuah bola 14 cm. Dengan π = 22/7, luas permukaannya adalah ...",
        "choices": [
          "154 cm²",
          "308 cm²",
          "616 cm²",
          "1.232 cm²"
        ],
        "answer": 2,
        "explanation": "Jari-jari = 14 ÷ 2 = 7 cm. Luas permukaan = 4πr² = 4 × 22/7 × 7² = 616 cm².",
        "level": "C4",
        "indicator": "Menghubungkan diameter dan jari-jari untuk luas permukaan",
        "visual": "sphere"
      },
      {
        "prompt": "Sebuah bola berjari-jari 3 cm dibelah tepat melalui titik pusatnya. Dengan π = 3,14, volume satu belahan bola adalah ...",
        "choices": [
          "28,26 cm³",
          "56,52 cm³",
          "113,04 cm³",
          "226,08 cm³"
        ],
        "answer": 1,
        "explanation": "Volume setengah bola = ²⁄₃ × π × r³ = ²⁄₃ × 3,14 × 27 = 56,52 cm³.",
        "level": "C5",
        "indicator": "Menerapkan rumus volume setengah bola",
        "visual": "section"
      }
    ]
  }
};

  let selected = new Set(["kubus"]);
  let questions = [];
  let current = 0;
  let score = 0;
  let answered = [];
  let activePlanId = null;
  let startingFromPlan = false;
  let lastConfig = { count: 5, difficulty: "sedang" };

  const difficultyOrder = {
    mudah: ["C1", "C2", "C3", "C4", "C5"],
    sedang: ["C2", "C3", "C4", "C1", "C5"],
    sulit: ["C3", "C4", "C5", "C2", "C1"],
  };

  function syncSelection() {
    topicButtons.forEach((button) => {
      const active = selected.has(button.dataset.latihanTopic);
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const available = selected.size * 5;
    [...countSelect.options].forEach((option) => {
      option.disabled = Number(option.value) > available;
    });
    if (Number(countSelect.value) > available)
      countSelect.value = String(Math.min(5, available));
    selectionNote.textContent =
      `${selected.size} materi dipilih · ${available} soal tersedia · 5 indikator kognitif per materi`;
  }

  topicButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const key = button.dataset.latihanTopic;
      if (selected.has(key)) {
        if (selected.size === 1) {
          window.showToast?.("Pilih minimal satu materi, ya!");
          return;
        }
        selected.delete(key);
      } else selected.add(key);
      syncSelection();
    }),
  );

  function showBuilder() {
    builder.hidden = false;
    workspace.hidden = true;
    resultPanel.hidden = true;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $("latihanBack").addEventListener("click", showBuilder);

  function buildQuestions() {
    const purpose = $("srlPlanPurpose")?.value || "";
    const target = $("srlPlanTarget")?.value || "";
    const strategy = $("srlPlanStrategy")?.value || "";
    const confidence = $("srlPlanConfidence")?.value || "";
    const order = difficultyOrder[difficultySelect.value] || difficultyOrder.sedang;

    const targetTerms = {
      "Memahami sifat dan unsur bangun ruang": ["sisi", "rusuk", "titik sudut", "sifat", "unsur", "bentuk"],
      "Mengenali dan memahami jaring-jaring": ["jaring-jaring", "jaring", "lipat"],
      "Menghitung luas permukaan": ["luas", "permukaan", "seluruh sisi"],
      "Menghitung volume": ["volume", "isi"],
      "Menyelesaikan soal penerapan": ["penerapan", "menganalisis", "analisis", "penilaian", "kawat", "bahan"],
    };
    const terms = targetTerms[target] || [];
    const strategyRank = (q) => {
      const text = `${q.prompt} ${q.indicator} ${q.explanation}`.toLocaleLowerCase("id");
      if (strategy === "Mengamati model 3D") return ["net", "cube", "cuboid", "prism", "pyramid", "cylinder", "cone", "sphere", "rotate", "views", "section", "compare"].includes(q.visual) ? 0 : 1;
      if (strategy === "Mengingat materi dan rumus") return /rumus|menghitung|volume|luas/.test(text) ? 0 : 1;
      if (strategy === "Membaca pembahasan") return ["C1", "C2", "C3"].includes(q.level) ? 0 : 1;
      if (strategy === "Mencoba soal secara mandiri") return ["C3", "C4", "C5"].includes(q.level) ? 0 : 1;
      return 0;
    };
    const targetRank = (q) => {
      if (!terms.length) return 1;
      const text = `${q.prompt} ${q.indicator} ${q.explanation}`.toLocaleLowerCase("id");
      return terms.some((term) => text.includes(term)) ? 0 : 1;
    };
    const purposeRank = (q) => {
      if (purpose === "new") return ["C1", "C2"].includes(q.level) ? 0 : 1;
      if (purpose === "review") return ["C2", "C3"].includes(q.level) ? 0 : 1;
      if (purpose === "deepen" || purpose === "practice") return ["C3", "C4", "C5"].includes(q.level) ? 0 : 1;
      return 0;
    };
    const confidenceRank = (q) => {
      if (confidence === "berusaha") return ["C1", "C2", "C3"].includes(q.level) ? 0 : 1;
      if (confidence === "yakin") return ["C4", "C5"].includes(q.level) ? 0 : 1;
      return 0;
    };

    const selectedTopics = [...selected];
    const perTopic = selectedTopics.map((key) => {
      const topic = topics[key];
      return topic.qs.map((q, index) => ({ ...q, topic: topic.name, id: `${key}-${index}` }))
        .sort((a, b) => targetRank(a) - targetRank(b) || strategyRank(a) - strategyRank(b) || purposeRank(a) - purposeRank(b) || confidenceRank(a) - confidenceRank(b) || order.indexOf(a.level) - order.indexOf(b.level));
    });

    // Round-robin menjaga sebaran materi; target hanya memprioritaskan soal yang relevan.
    const pool = [];
    for (let i = 0; i < 5; i++) perTopic.forEach((items) => { if (items[i]) pool.push(items[i]); });
    return pool.slice(0, Number(countSelect.value));
  }

  function visualSvg(type, topic) {
    const common = 'stroke="#174b9a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
    const shapes = {
      cube: `<path d="M90 55 160 20 230 55 160 92Z" fill="#d8b4fe" ${common}/><path d="M90 55v82l70 38V92Z" fill="#a855f7" ${common}/><path d="M160 92v83l70-38V55Z" fill="#7e22ce" ${common}/><path d="M90 55 160 92 230 55" fill="none" ${common}/>`,
      cuboid: `<path d="M55 70 160 25 255 65 150 112Z" fill="#93c5fd" ${common}/><path d="M55 70v72l95 42v-72Z" fill="#38bdf8" ${common}/><path d="M150 112v72l105-42V65Z" fill="#2563eb" ${common}/>`,
      prism: `<path d="M65 120 115 42 165 120Z" fill="#fde68a" ${common}/><path d="M65 120h120l50-78H115Z" fill="#facc15" ${common}/><path d="M165 120 215 42v78l-50 78Z" fill="#eab308" ${common}/><path d="M65 120 115 42 165 120 215 42" ${common}/>`,
      pyramid: `<path d="M160 25 65 150 255 150Z" fill="#86efac" ${common}/><path d="M160 25 160 180 65 150Z" fill="#4ade80" ${common}/><path d="M160 25 255 150 160 180Z" fill="#16a34a" ${common}/><path d="M65 150 160 180 255 150" ${common}/>`,
      cylinder: `<ellipse cx="160" cy="48" rx="75" ry="25" fill="#f9a8d4" ${common}/><path d="M85 48v105c0 34 150 34 150 0V48" fill="#ec4899" ${common}/><path d="M85 153c0 34 150 34 150 0" fill="none" ${common}/><path d="M160 23v155" stroke="#fff" stroke-width="3" opacity=".7"/>`,
      cone: `<ellipse cx="160" cy="155" rx="82" ry="25" fill="#e9d5ff" ${common}/><path d="M160 25 78 155c0 34 164 34 164 0Z" fill="#a855f7" ${common}/><path d="M160 25 160 180" fill="none" stroke="#fff" stroke-width="3" opacity=".65"/>`,
      sphere: `<circle cx="160" cy="100" r="78" fill="#fbbf24" stroke="#b45309" stroke-width="4"/><ellipse cx="130" cy="72" rx="23" ry="14" fill="#fff" opacity=".65"/><path d="M91 111c20 44 80 65 126 27" stroke="#fff" stroke-width="4" opacity=".55" fill="none"/>`,
      net: `<g ${common} fill="#dbeafe"><rect x="24" y="86" width="68" height="68"/><rect x="92" y="86" width="68" height="68"/><rect x="160" y="86" width="68" height="68"/><rect x="228" y="86" width="68" height="68"/><rect x="92" y="18" width="68" height="68"/><rect x="92" y="154" width="68" height="68"/></g>`,
      rotate: `<path d="M160 50 220 82 160 115 100 82Z" fill="#d8b4fe" ${common}/><path d="M100 82v70l60 35v-72Z" fill="#a855f7" ${common}/><path d="M160 115v72l60-35V82Z" fill="#7e22ce" ${common}/><path d="M70 55a112 75 0 0 1 172 7" fill="none" stroke="#0ea5e9" stroke-width="10" fill="none"/><path d="m226 38 20 25-32 4" fill="none" stroke="#0ea5e9" stroke-width="9" stroke-linecap="round"/>`,
      views: `<g ${common}><rect x="30" y="35" width="105" height="70" rx="7" fill="#bfdbfe"/><rect x="185" y="35" width="105" height="70" rx="7" fill="#bfdbfe"/><rect x="108" y="145" width="105" height="70" rx="7" fill="#bfdbfe"/></g><g fill="#1e40af" font-size="15" font-weight="800"><text x="58" y="125">DEPAN</text><text x="215" y="125">SAMPING</text><text x="140" y="238">ATAS</text></g>`,
      section: `<path d="M75 65 160 25 245 65 160 108Z" fill="#bfdbfe" ${common}/><path d="M75 65v100l85 45v-102Z" fill="#60a5fa" ${common}/><path d="M160 108v102l85-45V65Z" fill="#2563eb" ${common}/><path d="M75 115h170" fill="none" stroke="#ef4444" stroke-width="6" stroke-dasharray="9 7"/>`,
      compare: `<path d="M75 135 120 65 165 135Z" fill="#c084fc" ${common}/><path d="M195 135V65c0-24 70-24 70 0v70c0 24-70 24-70 0Z" fill="#60a5fa" ${common}/><path d="M195 65c0-24 70-24 70 0" fill="none" ${common}/>`,
    };
    let drawing = shapes[type] || shapes.cube;
    if (type === "net" && topic === "Prisma Segitiga") {
      drawing = `<g stroke="#174b9a" stroke-width="4" stroke-linejoin="round"><rect x="82" y="88" width="52" height="84" fill="#bfdbfe"/><rect x="134" y="88" width="52" height="84" fill="#93c5fd"/><rect x="186" y="88" width="52" height="84" fill="#60a5fa"/><path d="M82 88 160 32 238 88Z" fill="#fde68a"/><path d="M82 172 160 228 238 172Z" fill="#facc15"/></g>`;
    } else if (type === "net" && topic === "Limas Segiempat") {
      drawing = `<g stroke="#174b9a" stroke-width="4" stroke-linejoin="round"><rect x="125" y="88" width="70" height="70" fill="#86efac"/><path d="M125 88 160 22 195 88Z" fill="#bbf7d0"/><path d="M195 88 261 123 195 158Z" fill="#4ade80"/><path d="M125 158 160 224 195 158Z" fill="#22c55e"/><path d="M125 88 59 123 125 158Z" fill="#a3e635"/></g>`;
    } else if (type === "net" && topic === "Tabung") {
      drawing = `<g stroke="#174b9a" stroke-width="4"><rect x="82" y="78" width="156" height="96" fill="#f9a8d4"/><ellipse cx="160" cy="78" rx="78" ry="24" fill="#fbcfe8"/><ellipse cx="160" cy="174" rx="78" ry="24" fill="#ec4899"/></g>`;
    }
    if (type === "net" && topic === "Balok") {
      drawing = `<g stroke="#174b9a" stroke-width="4" stroke-linejoin="round">
        <rect x="42" y="92" width="62" height="66" fill="#bfdbfe"/>
        <rect x="104" y="92" width="88" height="66" fill="#93c5fd"/>
        <rect x="192" y="92" width="62" height="66" fill="#60a5fa"/>
        <rect x="254" y="92" width="24" height="66" fill="#bfdbfe"/>
        <rect x="104" y="34" width="88" height="58" fill="#dbeafe"/>
        <rect x="104" y="158" width="88" height="58" fill="#3b82f6"/>
      </g>`;
    } else if (type === "net" && topic === "Kerucut") {
      drawing = `<g stroke="#6d28d9" stroke-width="4" stroke-linejoin="round">
        <circle cx="78" cy="126" r="43" fill="#e9d5ff"/>
        <path d="M185 125 L245 40 A105 105 0 0 1 245 210 Z" fill="#c4b5fd"/>
        <path d="M185 125 L245 40" fill="none"/>
        <path d="M185 125 L245 210" fill="none"/>
      </g><text x="78" y="194" text-anchor="middle" fill="#4c1d95" font-size="14" font-weight="800">ALAS</text>
        <text x="225" y="232" text-anchor="middle" fill="#4c1d95" font-size="14" font-weight="800">JURING</text>`;
    }
    if (type === "section" && topic === "Bola") {
      drawing = `<circle cx="160" cy="115" r="82" fill="#fbbf24" stroke="#b45309" stroke-width="4"/>
        <circle cx="160" cy="115" r="49" fill="#fde68a" stroke="#dc2626" stroke-width="5"/>
        <path d="M160 33V197" stroke="#dc2626" stroke-width="3" stroke-dasharray="7 6"/>`;
    } else if (type === "section" && topic === "Tabung") {
      drawing = `<g stroke="#174b9a" stroke-width="4" stroke-linejoin="round">
        <path d="M78 54 Q160 25 242 54 L242 190 Q160 219 78 190 Z" fill="#f9a8d4"/>
        <path d="M78 54V190 M242 54V190" fill="none"/>
        <rect x="78" y="88" width="164" height="68" fill="#bfdbfe" stroke="#dc2626" stroke-width="4"/>
      </g>`;
    } else if (type === "section" && topic === "Kerucut") {
      drawing = `<g stroke="#6d28d9" stroke-width="4" stroke-linejoin="round">
        <path d="M160 28 L72 190 L248 190 Z" fill="#ddd6fe"/>
        <path d="M112 112 Q160 130 208 112" fill="none" stroke="#dc2626" stroke-width="5"/>
        <ellipse cx="160" cy="112" rx="48" ry="15" fill="#f5d0fe" stroke="#dc2626" stroke-width="4"/>
      </g>`;
    }
    return `<svg viewBox="0 0 320 250" role="img" aria-label="Ilustrasi visual bangun ruang" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="vbg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff8ff"/><stop offset="1" stop-color="#f4eaff"/></linearGradient></defs><rect x="5" y="5" width="310" height="240" rx="24" fill="url(#vbg)"/><circle cx="270" cy="42" r="7" fill="#fff" opacity=".9"/><circle cx="48" cy="205" r="5" fill="#93c5fd"/>${drawing}</svg>`;
  }

  function renderQuestion() {
    const q = questions[current];
    $("questionTopic").textContent = q.topic;
    $("questionCounter").textContent = `Soal ${current + 1} dari ${questions.length}`;
    $("questionLevel").textContent = `Level kognitif ${q.level}`;
    $("questionNumberBadge").textContent = String(current + 1).padStart(2, "0");
    $("questionText").textContent = q.prompt;
    const context = $("questionContext");
    if (context) context.textContent = `Indikator visual-spasial: ${q.indicator}`;
    const visual = $("questionVisual");
    visual.hidden = false;

    // Model yang ditampilkan mengikuti kebutuhan visual pada soal.
    // Soal jaring-jaring hanya menampilkan jaring-jaring; soal bentuk ruang hanya menampilkan bentuk 3D.
    const modelKeys = {
      "Kubus": "kubus", "Balok": "balok", "Prisma Segitiga": "prisma",
      "Limas Segiempat": "limas", "Tabung": "tabung",
      "Kerucut": "kerucut", "Bola": "bola"
    };
    const netKeys = {
      "Kubus": "jaring-kubus", "Balok": "jaring-balok", "Prisma Segitiga": "jaring-prisma",
      "Limas Segiempat": "jaring-limas", "Tabung": "jaring-tabung", "Kerucut": "jaring-kerucut"
    };
    const interactiveVisuals = ["cube", "cuboid", "prism", "pyramid", "cylinder", "cone", "sphere", "rotate", "net", "section", "views", "compare"];
    if (interactiveVisuals.includes(q.visual) && modelKeys[q.topic]) {
      const isNetQuestion = q.visual === "net" && Boolean(netKeys[q.topic]);
      const modelFile = isNetQuestion ? netKeys[q.topic] : modelKeys[q.topic];
      const modelLabel = isNetQuestion ? `Jaring-jaring ${q.topic}` : `Model 3D ${q.topic}`;
      const camera = isNetQuestion ? "0deg 78deg 4.8m" : "35deg 72deg 3.2m";
      const topicArt = {
        "Kubus": "dekor_kubus_pastel_3d.png",
        "Balok": "dekor_balok_pastel_3d.png",
        "Prisma Segitiga": "dekor_prisma_pastel_3d.png",
        "Limas Segiempat": "dekor_limas_pastel_3d.png",
        "Tabung": "dekor_tabung_pastel_3d.png",
        "Kerucut": "dekor_kerucut_pastel_3d.png",
        "Bola": "dekor_bola_pastel_3d.png"
      };
      visual.innerHTML = `
        <div class="question-3d-stage ${isNetQuestion ? "is-net-question" : "is-solid-question"}">
          <div class="question-stage-heading">
            <span class="question-stage-label">${isNetQuestion ? "EKSPLORASI JARING-JARING" : "EKSPLORASI BANGUN RUANG"} 3D</span>
            <img class="question-stage-topic-art" src="assets/images/latihansoal/decorations/${topicArt[q.topic]}" alt="" aria-hidden="true">
          </div>
          <model-viewer class="question-model-viewer"
            src="assets/models/latihansoal/${modelFile}.glb"
            alt="${modelLabel}"
            camera-controls
            auto-rotate
            auto-rotate-delay="0"
            rotation-per-second="14deg"
            interaction-prompt="auto"
            interaction-prompt-style="basic"
            shadow-intensity="0.8"
            exposure="1.18"
            camera-orbit="${camera}"
            min-camera-orbit="auto auto 2m"
            max-camera-orbit="auto auto 9m"
            environment-image="neutral"
            loading="eager">
          </model-viewer>
          <div class="question-stage-caption">Geser objek untuk memutar · Scroll untuk memperbesar atau memperkecil</div>
          <div class="question-stage-actions">
            <button type="button" data-question-3d="rotate" aria-pressed="true">Ⅱ Jeda</button>
            <button type="button" data-question-3d="zoom-in">＋ Perbesar</button>
            <button type="button" data-question-3d="zoom-out">－ Perkecil</button>
            <button type="button" data-question-3d="reset">↻ Reset</button>
          </div>
        </div>`;
      const model = visual.querySelector("model-viewer");
      const rotateButton = visual.querySelector('[data-question-3d="rotate"]');
      let autoRotate = true;
      let zoom = isNetQuestion ? 4.8 : 3.2;
      const updateOrbit = () => {
        model.cameraOrbit = `${isNetQuestion ? 0 : 35}deg ${isNetQuestion ? 78 : 72}deg ${zoom.toFixed(1)}m`;
      };
      rotateButton.addEventListener("click", () => {
        autoRotate = !autoRotate;
        if (autoRotate) model.setAttribute("auto-rotate", "");
        else model.removeAttribute("auto-rotate");
        rotateButton.textContent = autoRotate ? "Ⅱ Jeda" : "▶ Putar";
        rotateButton.setAttribute("aria-pressed", String(autoRotate));
      });
      visual.querySelector('[data-question-3d="zoom-in"]').addEventListener("click", () => {
        zoom = Math.max(2, zoom - .4); updateOrbit();
      });
      visual.querySelector('[data-question-3d="zoom-out"]').addEventListener("click", () => {
        zoom = Math.min(9, zoom + .4); updateOrbit();
      });
      visual.querySelector('[data-question-3d="reset"]').addEventListener("click", () => {
        zoom = isNetQuestion ? 4.8 : 3.2;
        model.cameraOrbit = camera;
        model.cameraTarget = "auto auto auto";
        model.setAttribute("auto-rotate", "");
        autoRotate = true;
        rotateButton.textContent = "Ⅱ Jeda";
        rotateButton.setAttribute("aria-pressed", "true");
      });
    } else {
      visual.innerHTML = visualSvg(q.visual, q.topic);
    }
    $("questionProgressFill").style.width = `${(current / questions.length) * 100}%`;
    $("answerFeedback").hidden = true;
    $("answerFeedback").classList.remove("is-wrong");
    $("questionNext").disabled = true;
    $("questionNext").textContent = current === questions.length - 1 ? "Lihat Hasil →" : "Soal Berikutnya →";
    const planStrategy = $("srlPlanStrategy")?.value || "";
    const planConfidence = $("srlPlanConfidence")?.value || "";
    const strategyHints = {
      "Mengamati model 3D": "Amati bentuk dan bagian model 3D sebelum menentukan jawaban.",
      "Mengingat materi dan rumus": "Ingat kembali konsep atau rumus yang sesuai sebelum menjawab.",
      "Mencoba soal secara mandiri": "Coba selesaikan sendiri terlebih dahulu; pembahasan tersedia setelah menjawab.",
      "Membaca pembahasan": "Perhatikan pembahasan setelah menjawab dan catat bagian yang perlu dipahami lagi.",
      "Menggabungkan beberapa strategi": "Amati model, ingat konsep, lalu gunakan pembahasan untuk memeriksa jawaban.",
    };
    $("questionScoreHint").textContent = planConfidence === "berusaha"
      ? `Tidak perlu terburu-buru. ${strategyHints[planStrategy] || "Amati ilustrasi dan pikirkan langkah penyelesaian."}`
      : (strategyHints[planStrategy] || "Amati ilustrasi, pikirkan strategi, lalu pilih jawaban.");
    const list = $("answerList");
    list.replaceChildren();
    const letters = ["A", "B", "C", "D"];
    q.choices.forEach((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-option";
      button.innerHTML = `<span class="answer-letter">${letters[index]}</span><span></span>`;
      button.querySelector("span:last-child").textContent = choice;
      button.addEventListener("click", () => chooseAnswer(index));
      list.append(button);
    });
  }

  function chooseAnswer(index) {
    if (answered[current]) return;
    const q = questions[current];
    const correct = index === q.answer;
    answered[current] = {
      correct, chosen: index, correctText: q.choices[q.answer],
      explanation: q.explanation, prompt: q.prompt, topic: q.topic,
      level: q.level, indicator: q.indicator,
    };
    if (correct) score++;
    [...$("answerList").children].forEach((button, i) => {
      button.disabled = true;
      if (i === q.answer) button.classList.add("correct");
      else if (i === index) button.classList.add("incorrect");
    });
    const feedback = $("answerFeedback");
    feedback.hidden = false;
    feedback.classList.toggle("is-wrong", !correct);
    $("feedbackTitle").textContent = correct
      ? "Hebat, jawabanmu benar! ✨"
      : "Belum tepat, yuk pahami pembahasannya.";
    $("feedbackExplanation").textContent =
      `${q.explanation} Jawaban yang benar: ${q.choices[q.answer]}`;
    $("questionScoreHint").textContent = correct
      ? "Kamu mendapatkan 20 poin. Periksa kembali alasan jawabanmu."
      : "Tidak apa-apa. Gunakan pembahasan untuk memperbaiki pemahamanmu.";
    $("questionNext").disabled = false;
  }

  function finish() {
    workspace.hidden = true;
    resultPanel.hidden = false;
    const points = Math.round((score / questions.length) * 100);
    window.recordLearningProgress?.("latihan", "latihan", null, {
      score: points,
      total: questions.length,
      topics: [...new Set(questions.map((q) => q.topic))],
    });
    window.trackBangunRuangActivity?.("practice_completed", {
      title: "Latihan Soal",
      score: points,
      total: questions.length,
    });
    $("resultScore").textContent = `${points}`;
    const targetField = $("srlPlanTarget");
    const goal = targetField?.value ? targetField.selectedOptions[0]?.textContent?.trim() : "";
    const completedPlan = readSavedPlan();
    if (completedPlan && (!activePlanId || completedPlan.id === activePlanId)) {
      completedPlan.resultScore = points;
      completedPlan.correctAnswers = score;
      completedPlan.totalQuestions = questions.length;
      completedPlan.actualTopics = [...new Set(questions.map((q) => q.topic))];
      localStorage.setItem(planKey, JSON.stringify(completedPlan));
      savedPlan = completedPlan;
      window.dispatchEvent(new CustomEvent("br:srl-activity-completed", { detail: { activity: "practice", score: points } }));
    }
    $("resultSummary").textContent =
      `Kamu menjawab benar ${score} dari ${questions.length} soal. ${goal ? `Target belajarmu: “${goal}”. ` : ""}${points >= 80 ? "Luar biasa! Pemahamanmu sudah sangat baik." : points >= 60 ? "Bagus! Periksa kembali soal yang belum tepat." : "Tetap semangat. Pelajari pembahasan dan coba lagi."}`;
    $("resultReview").hidden = true;
    $("latihanReview").textContent = "Lihat Ringkasan Jawaban";
    const attempts = Number(localStorage.getItem("br_latihan_attempts") || 0) + 1;
    localStorage.setItem("br_latihan_attempts", String(attempts));
    $("reflectionSaved").textContent = "";
    $("reflectionText").value = "";
    $("reflectionConfidence").value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("questionNext").addEventListener("click", () => {
    if (current < questions.length - 1) {
      current++;
      renderQuestion();
    } else finish();
  });

  $("latihanStart").addEventListener("click", () => {
    if (!startingFromPlan) {
      const currentPlan = readSavedPlan();
      activePlanId = currentPlan?.status === "in_progress" ? currentPlan.id : null;
    }
    if (!selected.size) {
      window.showToast?.("Pilih minimal satu materi sebelum mulai.");
      return;
    }
    lastConfig = { count: Number(countSelect.value), difficulty: difficultySelect.value };
    questions = buildQuestions();
    current = 0;
    score = 0;
    answered = [];
    builder.hidden = true;
    resultPanel.hidden = true;
    workspace.hidden = false;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("latihanRetry").addEventListener("click", () => {
    countSelect.value = String(Math.min(lastConfig.count, selected.size * 5));
    difficultySelect.value = lastConfig.difficulty;
    $("latihanStart").click();
  });

  $("latihanReview").addEventListener("click", () => {
    const box = $("resultReview");
    box.hidden = !box.hidden;
    $("latihanReview").textContent = box.hidden ? "Lihat Ringkasan Jawaban" : "Tutup Ringkasan";
    if (!box.hidden) {
      box.replaceChildren();
      answered.forEach((item, i) => {
        const row = document.createElement("div");
        row.className = "review-item";
        const title = document.createElement("strong");
        title.textContent = `${i + 1}. ${item.topic} · ${item.level} — ${item.correct ? "Benar" : "Perlu dipelajari"}`;
        const text = document.createElement("p");
        text.textContent = `${item.prompt} Jawaban benar: ${item.correctText}. ${item.explanation} Indikator: ${item.indicator}.`;
        row.append(title, text);
        box.append(row);
      });
    }
  });

  $("saveReflection").addEventListener("click", () => {
    const confidence = $("reflectionConfidence").value;
    const reflection = $("reflectionText").value.trim();
    if (!confidence || !reflection) {
      $("reflectionSaved").textContent = "Pilih tingkat keyakinan dan tuliskan refleksimu terlebih dahulu.";
      return;
    }
    const entry = {
      date: new Date().toISOString(),
      confidence,
      reflection,
      score: Math.round((score / questions.length) * 100),
      topics: [...new Set(questions.map((q) => q.topic))],
    };
    const history = JSON.parse(localStorage.getItem("br_latihan_reflections") || "[]");
    history.push(entry);
    localStorage.setItem("br_latihan_reflections", JSON.stringify(history.slice(-30)));
    $("reflectionSaved").textContent = "Refleksi tersimpan di perangkat ini. Terima kasih sudah mengevaluasi belajarmu!";
  });

  document.querySelectorAll('[data-page="Latihan Soal"]').forEach((button) => {
    button.addEventListener("click", () => {
      body.classList.remove("page-materi", "page-explorasi3d", "page-video");
      body.classList.add("page-latihan-soal");
      showBuilder();
      topicGrid.querySelectorAll("button").forEach((b) => { b.hidden = false; });
      const search = $("searchInput");
      if (search) search.value = "";
      syncSelection();
    });
  });
  document.querySelectorAll('[data-page]:not([data-page="Latihan Soal"])').forEach((button) => {
    button.addEventListener("click", () => body.classList.remove("page-latihan-soal"));
  });

  $("searchInput")?.addEventListener("input", (event) => {
    if (!body.classList.contains("page-latihan-soal")) return;
    const query = event.target.value.trim().toLocaleLowerCase("id");
    let shown = 0;
    topicButtons.forEach((button) => {
      const matches = topics[button.dataset.latihanTopic].name.toLocaleLowerCase("id").includes(query);
      button.hidden = !matches;
      if (matches) shown++;
    });
    if (query && !shown) window.showToast?.("Materi tidak ditemukan. Coba kata kunci lain.");
  });

  if (new URLSearchParams(location.search).get("page") === "latihan") {
    body.classList.add("page-latihan-soal");
    document.querySelectorAll(".nav-link").forEach((link) =>
      link.classList.toggle("active", link.dataset.page === "Latihan Soal"),
    );
  }
  // Rencana Belajarku: rencana memakai materi yang dipilih pada kartu latihan di bawah.
  const planFieldsWrap = $("srlPlanFields");
  const planMessage = $("srlPlanMessage");
  const planKey = "br_srl_learning_plan_v2";
  const planFields = ["srlPlanPurpose","srlPlanTarget","srlPlanStrategy","srlPlanDifficulty","srlPlanConfidence","srlPlanDuration"];
  const planMaterialWrap = $("srlPlanMaterials");
  const planActivityWrap = $("srlPlanActivities");
  const readChecked = (wrap) => [...(wrap?.querySelectorAll('input[type="checkbox"]:checked') || [])].map((input) => input.value);
  const setChecked = (wrap, values) => wrap?.querySelectorAll('input[type="checkbox"]').forEach((input) => { input.checked = values.includes(input.value); });
  const activityNames = { material:"Materi", video:"Video", explore:"Eksplorasi 3D", practice:"Latihan Soal", quiz:"Kuis" };
  const materialNames = { kubus:"Kubus", balok:"Balok", prisma:"Prisma", limas:"Limas", tabung:"Tabung", kerucut:"Kerucut", bola:"Bola" };
  const multiSelectLabels = {
    srlPlanMaterials: materialNames,
    srlPlanActivities: activityNames,
  };
  const refreshMultiSelectSummaries = () => Object.entries(multiSelectLabels).forEach(([id, labels]) => {
    const menu = $(id);
    const summary = menu?.closest(".srl-multiselect")?.querySelector(".srl-multiselect-summary");
    if (!menu || !summary) return;
    const chosen = [...menu.querySelectorAll('input[type="checkbox"]:checked')].map((input) => labels[input.value] || input.value);
    summary.textContent = chosen.length ? chosen.join(", ") : (id === "srlPlanMaterials" ? "Pilih materi bangun ruang" : "Pilih aktivitas belajar");
    summary.title = summary.textContent;
  });
  document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((dropdown) => {
    const trigger = dropdown.querySelector(".srl-multiselect-trigger");
    const menu = dropdown.querySelector(".srl-multiselect-menu");
    trigger?.addEventListener("click", () => {
      const opening = menu?.hidden;
      document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".srl-multiselect-menu")?.setAttribute("hidden", "");
        other.querySelector(".srl-multiselect-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (opening && menu) {
        menu.hidden = false;
        dropdown.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
    menu?.addEventListener("change", refreshMultiSelectSummaries);
  });
  document.addEventListener("click", (event) => {
    if (event.target.closest("#srlPlanCard .srl-multiselect")) return;
    document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((dropdown) => {
      dropdown.classList.remove("is-open");
      dropdown.querySelector(".srl-multiselect-menu")?.setAttribute("hidden", "");
      dropdown.querySelector(".srl-multiselect-trigger")?.setAttribute("aria-expanded", "false");
    });
  });
  const readSavedPlan = () => { try { return JSON.parse(localStorage.getItem(planKey) || "null"); } catch (_) { return null; } };
  let savedPlan = readSavedPlan();
  const setPlanMessage = (message) => { if (planMessage) planMessage.textContent = message; };
  if (savedPlan) {
    planFields.forEach((id) => { if ($(id) && savedPlan[id] != null) $(id).value = savedPlan[id]; });
    if (Array.isArray(savedPlan.topics) && savedPlan.topics.length) {
      selected = new Set(savedPlan.topics.filter((key) => topics[key]));
      setChecked(planMaterialWrap, savedPlan.topics);
      if (Array.isArray(savedPlan.activities)) setChecked(planActivityWrap, savedPlan.activities);
      refreshMultiSelectSummaries();
      if (!selected.size) selected = new Set(["kubus"]);
      syncSelection();
      setPlanMessage(`Rencana tersimpan dimuat: ${savedPlan.topics.map((key) => topics[key]?.name).filter(Boolean).join(", ")}. Kamu dapat menyesuaikannya.`);
    }
  }
  const updatePlanPreview = () => {
    const purpose = $("srlPlanPurpose")?.selectedOptions?.[0]?.textContent?.trim();
    const target = $("srlPlanTarget")?.selectedOptions?.[0]?.textContent?.trim();
    const strategy = $("srlPlanStrategy")?.value;
    const confidence = $("srlPlanConfidence")?.value;
    const duration = $("srlPlanDuration")?.value;
    if (!purpose && !target && !strategy) return;
    const confidenceNote = confidence === "berusaha" ? "Latihan akan dimulai dengan urutan soal yang lebih bertahap." : confidence === "yakin" ? "Soal dengan tantangan lebih tinggi akan diprioritaskan." : "Urutan soal disesuaikan dengan tingkat kesulitan pilihanmu.";
    setPlanMessage(`Rencana sementara: ${purpose || "tujuan belum dipilih"} · target ${target || "belum dipilih"} · strategi ${strategy || "belum dipilih"} · ${duration || 30} menit. ${confidenceNote}`);
  };
  ["srlPlanPurpose","srlPlanTarget","srlPlanStrategy","srlPlanConfidence","srlPlanDifficulty","srlPlanDuration"].forEach((id) => $(id)?.addEventListener("change", updatePlanPreview));
  [planMaterialWrap, planActivityWrap].forEach((wrap) => wrap?.addEventListener("change", updatePlanPreview));
  refreshMultiSelectSummaries();

  $("srlResetPlan")?.addEventListener("click", () => {
    // Reset menghapus rencana tersimpan agar tombol Mulai tidak memakai pilihan lama.
    planFields.forEach((id) => {
      const field = $(id);
      if (!field) return;
      if (field.tagName === "SELECT") field.selectedIndex = 0;
      else field.value = "";
    });
    if ($("srlPlanDifficulty")) $("srlPlanDifficulty").value = "sedang";
    if ($("srlPlanDuration")) $("srlPlanDuration").value = "30";
    setChecked(planMaterialWrap, ["kubus"]);
    setChecked(planActivityWrap, ["material"]);
    refreshMultiSelectSummaries();
    localStorage.removeItem(planKey);
    savedPlan = null;
    activePlanId = null;
    window.dispatchEvent(new CustomEvent("br:srl-plan-reset"));
    selected = new Set(["kubus"]);
    syncSelection();
    setPlanMessage("Rencana direset. Pilih kembali materi dan aktivitas yang ingin kamu lakukan.");
    window.showToast?.("Rencana belajar berhasil direset.");
  });
  // Ekspor rencana belajar: tersedia secara lokal tanpa layanan/server tambahan.
  const planExportValue = (id) => {
    const field = $(id);
    if (!field) return "—";
    return field.selectedOptions?.[0]?.textContent?.trim() || field.value || "—";
  };
  const planLabels = {
    srlPlanPurpose: { new:"Mempelajari materi baru", review:"Mengulangi materi", deepen:"Memperdalam pemahaman", practice:"Mempersiapkan latihan soal", test:"Menguji kemampuan" },
    srlPlanTarget: { "Memahami sifat dan unsur bangun ruang":"Memahami sifat dan unsur", "Mengenali dan memahami jaring-jaring":"Mengenali jaring-jaring", "Menghitung luas permukaan":"Menghitung luas permukaan", "Menghitung volume":"Menghitung volume", "Menyelesaikan soal penerapan":"Menyelesaikan soal penerapan" },
    srlPlanConfidence: { yakin:"Yakin", cukup:"Cukup yakin", berusaha:"Perlu berusaha" },
    srlPlanDifficulty: { mudah:"Mudah", sedang:"Sedang", sulit:"Sulit" },
  };
  const savedPlanLabel = (id, plan) => planLabels[id]?.[plan[id]] || plan[id] || "—";
  const getPlanExportRows = (plan) => [
    ["Materi yang dipilih", (plan.topics || []).map((key) => topics[key]?.name).filter(Boolean).join(", ") || "—"],
    ["Aktivitas Belajar", (plan.activities || []).map((key) => activityNames[key] || key).join(" → ") || "—"],
    ["Tujuan Belajar", savedPlanLabel("srlPlanPurpose", plan)],
    ["Target Belajar", savedPlanLabel("srlPlanTarget", plan)],
    ["Strategi Belajar", savedPlanLabel("srlPlanStrategy", plan)],
    ["Keyakinan Diri", savedPlanLabel("srlPlanConfidence", plan)],
    ["Tingkat Kesulitan", savedPlanLabel("srlPlanDifficulty", plan)],
    ["Durasi Belajar", `${plan.srlPlanDuration || "—"} menit`],
    ["Status Rencana", plan.status === "completed" ? "Selesai" : (plan.status === "in_progress" ? "Sedang dikerjakan" : "Direncanakan")],
    ["Hasil Latihan", plan.resultScore != null ? `${plan.resultScore}% (${plan.correctAnswers}/${plan.totalQuestions} benar)` : "Belum dikerjakan"],
    ["Disimpan Pada", new Date(plan.savedAt || Date.now()).toLocaleString("id-ID")],
  ];
  const escapeExportHtml = (value) => String(value ?? "—").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const planExportDocument = (plan, title) => {
    const rows = getPlanExportRows(plan);
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeExportHtml(title)}</title>
      <style>body{font-family:Arial,sans-serif;color:#26345c;margin:32px}h1{color:#54249a;margin-bottom:6px}p{color:#58647c}table{border-collapse:collapse;width:100%;margin-top:22px}th,td{border:1px solid #cbd5e8;padding:10px;text-align:left;vertical-align:top}th{background:#eee9ff;width:32%}tr:nth-child(even) td{background:#f8faff}.foot{margin-top:24px;font-size:12px;color:#68748a}</style></head>
      <body><h1>Rencana Belajarku</h1><p>BangunRuangAR · Catatan perencanaan belajar siswa</p><table><tbody>${rows.map(([label,value]) => `<tr><th>${escapeExportHtml(label)}</th><td>${escapeExportHtml(value)}</td></tr>`).join("")}</tbody></table><p class="foot">Dokumen dibuat dari fitur Rencana Belajarku BangunRuangAR.</p></body></html>`;
  };
  const downloadPlanBlob = (content, mime, filename) => {
    const blob = new Blob(["\ufeff", content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  const closePlanExportDialog = () => {
    const dialog = $("srlPlanExportDialog");
    if (dialog) dialog.remove();
  };
  const exportSavedPlan = (format) => {
    const plan = readSavedPlan();
    if (!plan) {
      setPlanMessage("Simpan rencana terlebih dahulu sebelum mengunduh dokumen.");
      return;
    }
    const savedDate = new Date(plan.savedAt || Date.now());
    const safeDate = Number.isNaN(savedDate.getTime()) ? new Date().toISOString().slice(0,10) : savedDate.toISOString().slice(0,10);
    const baseName = `Rencana-Belajar-BangunRuangAR-${safeDate}`;
    const html = planExportDocument(plan, "Rencana Belajarku");
    if (format === "excel") {
      // Format SpreadsheetML berbasis HTML (.xls), dapat dibuka langsung di Microsoft Excel.
      downloadPlanBlob(html, "application/vnd.ms-excel;charset=utf-8", `${baseName}.xls`);
      setPlanMessage("Rencana berhasil diekspor ke Excel. Buka file .xls menggunakan Microsoft Excel atau aplikasi spreadsheet yang kompatibel.");
    } else if (format === "word") {
      // Dokumen HTML berformat Word (.doc), kompatibel untuk dibuka dan diedit di Microsoft Word.
      downloadPlanBlob(html, "application/msword;charset=utf-8", `${baseName}.doc`);
      setPlanMessage("Rencana berhasil diekspor ke Word. File .doc dapat dibuka dan diedit menggunakan Microsoft Word.");
    } else if (format === "pdf") {
      const printWindow = window.open("", "_blank");
      if (!printWindow) {
        setPlanMessage("Jendela PDF diblokir browser. Izinkan pop-up untuk situs ini, lalu coba ekspor PDF kembali.");
        window.showToast?.("Izinkan pop-up browser untuk membuat PDF.");
        return;
      }
      printWindow.document.open();
      printWindow.document.write(`${html}<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},250);});<\/script>`);
      printWindow.document.close();
      setPlanMessage("Jendela cetak dibuka. Pilih ‘Save as PDF’ atau ‘Simpan sebagai PDF’ pada tujuan printer.");
    }
    closePlanExportDialog();
  };
  const showPlanExportDialog = () => {
    closePlanExportDialog();
    const overlay = document.createElement("div");
    overlay.id = "srlPlanExportDialog";
    overlay.setAttribute("role", "presentation");
    Object.assign(overlay.style, { position:"fixed", inset:"0", zIndex:"10050", display:"grid", placeItems:"center", padding:"18px", background:"rgba(31,27,65,.42)" });
    const panel = document.createElement("section");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "srlPlanExportTitle");
    Object.assign(panel.style, { width:"min(460px,100%)", boxSizing:"border-box", padding:"22px", borderRadius:"20px", border:"1px solid #d9d0f3", background:"linear-gradient(145deg,#fff 0%,#f4f1ff 100%)", boxShadow:"0 18px 55px rgba(35,22,86,.25)", color:"#27265c", fontFamily:"inherit" });
    const heading = document.createElement("h3");
    heading.id = "srlPlanExportTitle";
    heading.textContent = "Unduh Rencana Belajar";
    Object.assign(heading.style, { margin:"0 0 7px", fontSize:"20px", fontWeight:"800" });
    const description = document.createElement("p");
    description.textContent = "Rencana sudah tersimpan di perangkat ini. Pilih format dokumen yang ingin kamu unduh.";
    Object.assign(description.style, { margin:"0 0 16px", fontSize:"13px", lineHeight:"1.5", color:"#59627c" });
    const options = document.createElement("div");
    Object.assign(options.style, { display:"grid", gridTemplateColumns:"1fr", gap:"9px" });
    const choices = [
      ["excel", "📊  Excel (.xls)", "Tabel rencana belajar"],
      ["word", "📝  Word (.doc)", "Dokumen yang dapat diedit"],
      ["pdf", "📄  PDF", "Buka dialog cetak / simpan PDF"],
    ];
    choices.forEach(([format,label,sub]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<strong>${label}</strong><small>${sub}</small>`;
      Object.assign(button.style, { display:"flex", flexDirection:"column", alignItems:"flex-start", gap:"3px", padding:"11px 14px", border:"1px solid #cfc4f0", borderRadius:"12px", background:"#fff", color:"#35266f", cursor:"pointer", font:"inherit", textAlign:"left" });
      button.querySelector("small").style.cssText = "font-size:11px;color:#68718a";
      button.addEventListener("click", () => exportSavedPlan(format));
      options.append(button);
    });
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Nanti saja";
    Object.assign(close.style, { marginTop:"13px", padding:"8px 14px", border:"1px solid #d8d1eb", borderRadius:"999px", background:"#f4f0ff", color:"#5b4b89", cursor:"pointer", font:"inherit", fontSize:"12px", fontWeight:"700" });
    close.addEventListener("click", closePlanExportDialog);
    panel.append(heading, description, options, close);
    overlay.append(panel);
    overlay.addEventListener("click", (event) => { if (event.target === overlay) closePlanExportDialog(); });
    document.body.append(overlay);
    close.focus();
  };

  $("srlSavePlan")?.addEventListener("click", () => {
    const topicsChosen = readChecked(planMaterialWrap);
    const activitiesChosen = readChecked(planActivityWrap);
    const required = ["srlPlanPurpose","srlPlanTarget","srlPlanStrategy","srlPlanConfidence"];
    if (!topicsChosen.length || !activitiesChosen.length || required.some((id) => !$(id)?.value)) {
      setPlanMessage("Pilih minimal satu materi, satu aktivitas, serta lengkapi tujuan, target, strategi, dan keyakinan diri.");
      window.showToast?.("Lengkapi rencana belajarmu terlebih dahulu.");
      return;
    }
    selected = new Set(topicsChosen);
    syncSelection();
    savedPlan = { id: `plan-${Date.now()}`, topics: topicsChosen, activities: activitiesChosen, ...Object.fromEntries(planFields.map((id) => [id, $(id).value])), status: "planned", completedActivities: [], currentActivityIndex: 0, savedAt: new Date().toISOString() };
    localStorage.setItem(planKey, JSON.stringify(savedPlan));
    window.dispatchEvent(new CustomEvent("br:srl-plan-saved", { detail: { plan: savedPlan } }));
    setPlanMessage(`Rencana tersimpan: ${topicsChosen.map((key) => materialNames[key]).join(", ")} · aktivitas ${activitiesChosen.map((key) => activityNames[key]).join(" → ")} · ${savedPlan.srlPlanDuration} menit.`);
    window.showToast?.("Rencana belajarmu berhasil disimpan.");
    showPlanExportDialog();
  });
  $("srlStartPlan")?.addEventListener("click", () => {
    const plan = readSavedPlan();
    if (!plan) {
      setPlanMessage("Simpan rencanamu terlebih dahulu sebelum memulai latihan sesuai rencana.");
      window.showToast?.("Simpan rencana belajar terlebih dahulu.");
      return;
    }

    // Gunakan data rencana yang benar-benar disimpan, bukan perubahan form yang belum disimpan.
    planFields.forEach((id) => {
      const field = $(id);
      if (field && plan[id] != null) field.value = plan[id];
    });

    const plannedTopics = [...new Set((plan.topics || []).filter((key) => topics[key]))];
    const plannedActivities = [...new Set((plan.activities || ["material"]).filter((key) => Object.hasOwn(activityNames, key)))];
    if (!plannedTopics.length || !plannedActivities.length) {
      setPlanMessage("Rencana belum memiliki materi atau aktivitas yang valid. Periksa pilihan lalu simpan kembali.");
      window.showToast?.("Pilih dan simpan minimal satu materi latihan.");
      return;
    }
    const requiredPlanValues = ["srlPlanPurpose", "srlPlanTarget", "srlPlanStrategy", "srlPlanConfidence"];
    if (requiredPlanValues.some((id) => !plan[id])) {
      setPlanMessage("Rencana tersimpan belum lengkap. Lengkapi tujuan, target, strategi, dan keyakinan diri, lalu simpan kembali.");
      window.showToast?.("Lengkapi rencana belajar terlebih dahulu.");
      return;
    }

    selected = new Set(plannedTopics);
    setChecked(planMaterialWrap, plannedTopics);
    setChecked(planActivityWrap, plannedActivities);
    syncSelection();
    if (difficultySelect && ["mudah", "sedang", "sulit"].includes(plan.srlPlanDifficulty)) {
      difficultySelect.value = plan.srlPlanDifficulty;
    }
    if (countSelect) {
      const maxAvailable = selected.size * 5;
      const duration = Number(plan.srlPlanDuration || 30);
      const preferred = duration <= 30 ? 5 : duration <= 45 ? 10 : 15;
      const supportedCounts = [...countSelect.options]
        .filter((option) => !option.disabled)
        .map((option) => Number(option.value))
        .filter((value) => value <= maxAvailable);
      const chosenCount = supportedCounts.filter((value) => value <= preferred).pop()
        || supportedCounts[supportedCounts.length - 1]
        || 5;
      countSelect.value = String(chosenCount);
    }

    const targetText = planLabels.srlPlanTarget?.[plan.srlPlanTarget] || plan.srlPlanTarget;
    const topicKey = plannedTopics[0];
    const topicName = topics[topicKey]?.name || "Kubus";

    // Target menentukan bagian materi yang dibuka; strategi menentukan
    // pendekatan aktivitasnya. Siswa tidak otomatis dilempar ke latihan soal.
    const resolvePlanRoute = () => {
      const purpose = plan.srlPlanPurpose;
      const strategy = plan.srlPlanStrategy;
      const target = plan.srlPlanTarget;
      const difficulty = plan.srlPlanDifficulty || "sedang";
      const confidence = plan.srlPlanConfidence || "cukup";
      const duration = Number(plan.srlPlanDuration || 30);
      const stageByTarget = {
        "Memahami sifat dan unsur bangun ruang": "shape",
        "Mengenali dan memahami jaring-jaring": "build",
        "Menghitung luas permukaan": "formula",
        "Menghitung volume": "formula",
        "Menyelesaikan soal penerapan": "formula",
      };
      const stage = stageByTarget[target] || "observe";
      const lowConfidence = confidence === "berusaha";
      const highConfidence = confidence === "yakin";
      const foundationalTarget = [
        "Memahami sifat dan unsur bangun ruang",
        "Mengenali dan memahami jaring-jaring",
      ].includes(target);
      const needsScaffold = lowConfidence || (difficulty === "sulit" && confidence !== "yakin");
      const challengeReady = highConfidence && difficulty === "sulit";
      let page = "material";
      let next = [];
      let reason = "Mempelajari bagian Materi sesuai target";
      let guidance = "";

      // Tujuan belajar menentukan aktivitas utama; kesulitan dan keyakinan
      // mengatur bantuan dan urutan pendukung tanpa menghapus pilihan siswa.
      if (purpose === "test") {
        page = "quiz";
        reason = "Menguji kemampuan melalui Kuis";
      } else if (purpose === "practice") {
        page = "practice";
        reason = "Mengerjakan Latihan Soal sesuai tingkat kesulitan";
      } else if (purpose === "review") {
        page = "material";
        reason = "Mengulangi bagian Materi yang sesuai target";
        if (needsScaffold) next = ["video", "practice"];
        else if (strategy === "Mengamati model 3D") next = ["explore", "practice"];
        else next = ["practice"];
      } else if (needsScaffold && (purpose === "new" || purpose === "deepen")) {
        page = "video";
        next = ["material", ...(foundationalTarget ? ["explore"] : []), "practice"];
        reason = "Memulai dengan video dan penguatan konsep sebelum latihan";
      } else if (strategy === "Mengamati model 3D") {
        page = "explore";
        next = ["material", "practice"];
        reason = "Mengamati model 3D untuk membangun pemahaman visual";
      } else if (strategy === "Mengingat materi dan rumus") {
        page = "video";
        next = ["material", "practice"];
        reason = "Meninjau penjelasan melalui video sebelum mempelajari target";
      } else if (strategy === "Mencoba soal secara mandiri") {
        page = "material";
        next = ["practice"];
        reason = "Meninjau konsep inti terlebih dahulu, kemudian mencoba soal secara mandiri";
      } else if (strategy === "Menggabungkan beberapa strategi") {
        page = foundationalTarget ? "explore" : "video";
        next = ["material", "practice"];
        reason = foundationalTarget
          ? "Mengamati model 3D, membaca materi, lalu mengerjakan latihan"
          : "Menonton video, membaca materi, lalu mengerjakan latihan";
      } else {
        page = "material";
        next = ["practice"];
        reason = "Membaca pembahasan Materi sesuai target";
      }

      if (challengeReady && purpose !== "test" && purpose !== "practice") {
        guidance = "Keyakinanmu tinggi dan target cukup menantang; setelah memahami konsep, lanjutkan ke soal tantangan.";
        if (!next.includes("practice")) next.push("practice");
      } else if (needsScaffold) {
        guidance = "Karena kamu memilih perlu berusaha atau targetnya menantang, gunakan video/pembahasan sebagai bantuan sebelum mengerjakan soal.";
      } else if (difficulty === "mudah") {
        guidance = "Mulai dari contoh dan soal dasar, lalu naikkan tantangan setelah merasa siap.";
      } else {
        guidance = "Ikuti urutan konsep, eksplorasi, dan latihan untuk memeriksa pemahaman.";
      }

      // Durasi menjadi perkiraan cakupan kegiatan, bukan batas waktu otomatis.
      const timePlan = duration <= 15
        ? "Fokus pada satu aktivitas utama dan satu pemeriksaan singkat."
        : duration <= 30
          ? "Selesaikan aktivitas utama, lalu lanjutkan satu aktivitas penguatan."
          : duration <= 45
            ? "Sisihkan waktu untuk konsep, eksplorasi, dan latihan."
            : "Gunakan sesi untuk konsep, eksplorasi, latihan, dan pemeriksaan hasil.";

      return { page, stage, next, reason, guidance, timePlan, difficulty, confidence, duration };
    };
    const planRoute = resolvePlanRoute();
    // Aktivitas yang dipilih siswa menjadi rute awal; tujuan, strategi,
    // kesulitan, keyakinan, dan durasi tetap dipakai untuk rekomendasi/pengaturan.
    const completedBeforeStart = new Set(plan.completedActivities || []);
    let resumeIndex = Math.min(Math.max(0, Number(plan.currentActivityIndex) || 0), plannedActivities.length - 1);
    while (resumeIndex < plannedActivities.length && completedBeforeStart.has(plannedActivities[resumeIndex])) resumeIndex++;
    if (resumeIndex >= plannedActivities.length) {
      setPlanMessage("Semua aktivitas rencana ini sudah selesai. Buat rencana baru jika ingin memulai sesi berikutnya.");
      window.showToast?.("Rencana belajar sudah selesai.");
      return;
    }
    const firstActivity = plannedActivities[resumeIndex];
    const activityRoute = { material:"material", video:"video", explore:"explore", practice:"practice", quiz:"quiz" };
    plan.currentActivityIndex = resumeIndex;
    planRoute.page = activityRoute[firstActivity] || planRoute.page;
    planRoute.next = plannedActivities.slice(resumeIndex + 1).map((key) => activityRoute[key]);
    planRoute.reason = `Aktivitas sesuai urutan rencanamu: ${activityNames[firstActivity]}`;
    plan.status = "in_progress";
    plan.startedAt = new Date().toISOString();
    plan.actualTopics = plannedTopics;
    plan.currentTopicIndex = 0;
    plan.currentTopic = topicKey;
    plan.routePage = planRoute.page;
    plan.routeStage = planRoute.stage || null;
    plan.nextSuggestedPages = planRoute.next || [];
    plan.recommendation = { difficulty: planRoute.difficulty, confidence: planRoute.confidence, duration: planRoute.duration, guidance: planRoute.guidance, timePlan: planRoute.timePlan };
    plan.lastActivityAt = plan.startedAt;
    localStorage.setItem(planKey, JSON.stringify(plan));
    savedPlan = plan;
    activePlanId = plan.id;
    plan.currentActivityIndex = Math.max(0, Number(plan.currentActivityIndex) || 0);
    window.dispatchEvent(new CustomEvent("br:srl-plan-started", { detail: { plan } }));

    const topicNames = plannedTopics.map((key) => topics[key]?.name).filter(Boolean);
    const additionalTopicsNote = topicNames.length > 1
      ? ` Materi berikutnya dalam rencanamu: ${topicNames.slice(1).join(", ")}.`
      : "";
    const nextStepsNote = (planRoute.next || []).length
      ? ` Langkah berikutnya: ${(planRoute.next || []).map((page) => page === "material" ? "Materi" : page === "practice" ? "Latihan Soal" : page === "video" ? "Video" : page === "explore" ? "Eksplorasi 3D" : page).join(" → ")}.`
      : "";
    setPlanMessage(`Rencana dimulai: ${topicName} · ${targetText} · ${plan.srlPlanStrategy}. ${planRoute.reason}. ${planRoute.guidance} ${planRoute.timePlan}${nextStepsNote}${additionalTopicsNote} Setelah aktivitas selesai, periksa hasilnya di Progres Belajar.`);
    window.trackBangunRuangActivity?.("srl_plan_started", {
      title: `Rencana belajar ${topicName}`,
      material: topicName,
      purpose: plan.srlPlanPurpose,
      target: plan.srlPlanTarget,
      strategy: plan.srlPlanStrategy,
      difficulty: plan.srlPlanDifficulty,
      confidence: plan.srlPlanConfidence,
      duration: plan.srlPlanDuration,
      destination: planRoute.page,
    });

    const materialOpeners = {
      kubus: { opener: "openKubusMaterial", view: "kubusView", step: "kubus" },
      balok: { opener: "openBalokMaterial", view: "balokView", step: "kubus" },
      prisma: { opener: "openPrismaMaterial", view: "prismaView", step: "prisma" },
      limas: { opener: "openLimasMaterial", view: "limasView", step: "kubus" },
      tabung: { opener: "openTabungMaterial", view: "tabungView", step: "tabung" },
      kerucut: { opener: "openKerucutMaterial", view: "kerucutView", step: "kubus" },
      bola: { opener: "openBolaMaterial", view: "bolaView", step: "bola" },
    };
    const shapeKeys = {
      kubus: "kubus", balok: "balok", prisma: "prisma",
      limas: "limas", tabung: "tabung", kerucut: "kerucut", bola: "bola",
    };

    if (planRoute.page === "practice") {
      // Pertahankan alur latihan, pembahasan, skor, dan evaluasi yang sudah ada.
      const previewQuestions = buildQuestions();
      if (!previewQuestions.length) {
        plan.status = "planned";
        delete plan.startedAt;
        localStorage.setItem(planKey, JSON.stringify(plan));
        savedPlan = plan;
        activePlanId = null;
        setPlanMessage("Soal belum dapat disiapkan. Periksa materi dan pengaturan latihan, lalu coba kembali.");
        window.showToast?.("Belum ada soal yang dapat dimulai.");
        return;
      }
      startingFromPlan = true;
      $("latihanStart").click();
      startingFromPlan = false;
      if (!workspace.hidden) {
        window.showToast?.(`Latihan ${topicName} dimulai sesuai rencana.`);
      } else {
        plan.status = "planned";
        delete plan.startedAt;
        localStorage.setItem(planKey, JSON.stringify(plan));
        savedPlan = plan;
        activePlanId = null;
        setPlanMessage("Latihan belum berhasil dibuka. Silakan coba kembali.");
      }
      return;
    }

    if (planRoute.page === "quiz") {
      if (typeof window.navigateToPage === "function") window.navigateToPage("Kuis");
      const quizOpener = window.openKuisForPlan;
      if (typeof quizOpener !== "function" || !quizOpener({ topic: topicName, topics: plannedTopics.map((key) => topics[key]?.name).filter(Boolean), difficulty: plan.srlPlanDifficulty, planId: plan.id })) {
        plan.status = "planned";
        delete plan.startedAt;
        localStorage.setItem(planKey, JSON.stringify(plan));
        savedPlan = plan;
        activePlanId = null;
        setPlanMessage("Halaman Kuis belum siap dibuka. Silakan muat ulang halaman dan coba kembali.");
        window.showToast?.("Kuis belum dapat dibuka.");
        return;
      }
      window.showToast?.(`Kuis ${topicName} disiapkan sesuai rencana. Setelah selesai, hasilnya tercatat di Progres Belajar.`);
      return;
    }

    if (planRoute.page === "video") {
      if (typeof window.navigateToPage === "function") window.navigateToPage("Video");
      const opened = window.openVideoForPlan?.(topicKey);
      if (!opened) {
        plan.status = "planned";
        delete plan.startedAt;
        localStorage.setItem(planKey, JSON.stringify(plan));
        savedPlan = plan;
        activePlanId = null;
        setPlanMessage(`Video ${topicName} belum dapat dibuka. Kamu dapat memulai dari halaman Materi.`);
        return;
      }
      const nextText = (planRoute.next || []).map((page) => page === "material" ? "Materi" : page === "practice" ? "Latihan Soal" : page === "video" ? "Video" : page === "explore" ? "Eksplorasi 3D" : page).join(" → ");
      window.showToast?.(`Video ${topicName} dibuka. Setelah menonton, lanjutkan ke ${nextText || "Materi"} sesuai rencana.`);
      return;
    }

    if (planRoute.page === "explore") {
      if (typeof window.navigateToPage === "function") {
        window.navigateToPage("Eksplorasi 3D");
        window.setTimeout(() => {
          const shapeButton = document.querySelector(`.shape-option[data-shape="${shapeKeys[topicKey]}"]`);
          if (shapeButton) {
            shapeButton.click();
            window.showToast?.(`Amati model 3D ${topicName}, lalu lanjutkan sesuai target belajarmu.`);
          } else {
            window.showToast?.("Halaman Eksplorasi 3D terbuka, tetapi model pilihan belum ditemukan.");
          }
        }, 180);
      } else {
        window.showToast?.("Halaman Eksplorasi 3D belum dapat dibuka.");
      }
      return;
    }

    const materialConfig = materialOpeners[topicKey];
    const opener = window[materialConfig?.opener];
    if (typeof opener !== "function") {
      plan.status = "planned";
      delete plan.startedAt;
      localStorage.setItem(planKey, JSON.stringify(plan));
      savedPlan = plan;
      activePlanId = null;
      setPlanMessage(`Pembuka materi ${topicName} belum tersedia. Silakan muat ulang halaman.`);
      window.showToast?.(`Materi ${topicName} belum dapat dibuka.`);
      return;
    }

    window.registerPlannedMaterial?.(topicName);
    opener();
    if (planRoute.stage && planRoute.stage !== "observe") {
      window.setTimeout(() => {
        const materialView = document.getElementById(materialConfig.view);
        const stageButton = materialView?.querySelector(
          `[data-${materialConfig.step}-step="${planRoute.stage}"]`
        );
        if (stageButton) stageButton.click();
        window.showToast?.(`${topicName}: bagian ${targetText.toLocaleLowerCase("id")} dibuka. Silakan pelajari penjelasannya.`);
      }, 180);
    } else {
      const nextText = (planRoute.next || []).map((page) => page === "practice" ? "Latihan Soal" : page === "material" ? "Materi" : page).join(" → ");
      window.showToast?.(nextText
        ? `Materi ${topicName} dibuka. Setelah mempelajarinya, lanjutkan ke ${nextText}.`
        : `Materi ${topicName} dibuka sesuai rencana belajarmu.`);
    }
  });

  syncSelection();
})();
