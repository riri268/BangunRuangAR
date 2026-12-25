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

  // Modul Latihan Soal berkomunikasi dengan pengelola SRL melalui API publik.
  const readSRLPlan = () => window.BangunRuangSRL?.getPlan?.() || null;
  const normalizeStrategies = (value) => {
    if (Array.isArray(value)) return value.filter((item) => typeof item === "string" && item.trim());
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return [];
      try { const parsed = JSON.parse(trimmed); if (Array.isArray(parsed)) return parsed.filter(Boolean); } catch (_) {}
      return trimmed.split("||").map((item) => item.trim()).filter(Boolean);
    }
    return [];
  };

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
    const plan = readSRLPlan() || {};
    const purpose = plan.srlPlanPurpose || "";
    const target = plan.srlPlanTarget || "";
    const strategy = normalizeStrategies(plan.srlPlanStrategy);
    const confidence = plan.srlPlanConfidence || "";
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
      const matches = [];
      if (strategy.includes("Mengamati model 3D") && ["net", "cube", "cuboid", "prism", "pyramid", "cylinder", "cone", "sphere", "rotate", "views", "section", "compare"].includes(q.visual)) matches.push(0);
      if (strategy.includes("Mengingat materi dan rumus") && /rumus|menghitung|volume|luas/.test(text)) matches.push(0);
      if (strategy.includes("Membaca pembahasan") && ["C1", "C2", "C3"].includes(q.level)) matches.push(0);
      if (strategy.includes("Mencoba soal secara mandiri") && ["C3", "C4", "C5"].includes(q.level)) matches.push(0);
      return matches.length ? 0 : 1;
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
      if (["belum_yakin", "kurang_yakin"].includes(confidence)) return ["C1", "C2", "C3"].includes(q.level) ? 0 : 1;
      if (confidence === "sangat_yakin") return ["C4", "C5"].includes(q.level) ? 0 : 1;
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
    const activePlan = readSRLPlan() || {};
    const planStrategy = normalizeStrategies(activePlan.srlPlanStrategy);
    const planConfidence = activePlan.srlPlanConfidence || "";
    const strategyHints = {
      "Mengamati model 3D": "Amati bentuk dan bagian model 3D.",
      "Mengingat materi dan rumus": "Ingat kembali konsep atau rumus yang sesuai.",
      "Mencoba soal secara mandiri": "Coba selesaikan sendiri terlebih dahulu.",
      "Membaca pembahasan": "Perhatikan pembahasan dan catat bagian yang perlu dipahami lagi.",
    };
    const strategyHint = planStrategy.map((item) => strategyHints[item]).filter(Boolean).join(" Lalu ");
    $("questionScoreHint").textContent = ["belum_yakin", "kurang_yakin"].includes(planConfidence)
      ? `Tidak perlu terburu-buru. ${strategyHint || "Amati ilustrasi dan pikirkan langkah penyelesaian."}`
      : (strategyHint || "Amati ilustrasi, pikirkan strategi, lalu pilih jawaban.");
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
    const completedPlan = readSRLPlan();
    const goal = completedPlan?.srlPlanTarget || "";
    if (completedPlan && activePlanId && completedPlan.id === activePlanId &&
        completedPlan.activities?.includes("practice") &&
        (completedPlan.launchedActivities || []).includes("practice")) {
      window.BangunRuangSRL?.reportPracticeResult?.({
        planId: activePlanId,
        score: points,
        correctAnswers: score,
        totalQuestions: questions.length,
        topics: [...new Set(questions.map((q) => q.topic))],
      });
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
      const currentPlan = readSRLPlan();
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

  // Jembatan terbatas dari pengelola SRL ke modul Latihan Soal.
  window.BangunRuangLatihan = {
    configureFromPlan(plan) {
      const validTopics = [...new Set((plan?.topics || []).filter((key) => topics[key]))];
      if (!validTopics.length) return false;
      selected = new Set(validTopics);
      syncSelection();
      if (["mudah", "sedang", "sulit"].includes(plan.srlPlanDifficulty)) difficultySelect.value = plan.srlPlanDifficulty;
      const available = validTopics.length * 5;
      const duration = Number(plan.srlPlanDuration || 30);
      const preferred = duration <= 30 ? 5 : duration <= 45 ? 10 : 15;
      const supported = [...countSelect.options].filter((option) => !option.disabled).map((option) => Number(option.value)).filter((value) => value <= available);
      countSelect.value = String(supported.filter((value) => value <= preferred).pop() || supported[supported.length - 1] || Math.min(5, available));
      activePlanId = plan.id || null;
      return true;
    },
    startFromPlan(plan) {
      if (!this.configureFromPlan(plan)) return false;
      startingFromPlan = true;
      $("latihanStart")?.click();
      startingFromPlan = false;
      return !workspace.hidden;
    },
  };

  // Inisialisasi tampilan latihan; pengelolaan rencana SRL berada di rencana-belajar.js.
  syncSelection();
})();
