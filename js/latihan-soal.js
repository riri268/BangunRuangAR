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
        "prompt": "Berapa banyak sisi berbentuk persegi yang sama besar pada sebuah kubus?",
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
        "prompt": "Jaring-jaring kubus terdiri atas bangun datar berupa ...",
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
        "prompt": "Sebuah kubus memiliki panjang rusuk 4 cm. Berapa volumenya?",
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
        "prompt": "Sebuah kubus memiliki panjang rusuk 5 cm. Jika seluruh permukaannya akan dilapisi, berapa luas minimum bahan yang diperlukan?",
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
        "prompt": "Raka menyatakan bahwa kerangka kubus dengan panjang rusuk 3 cm membutuhkan kawat sepanjang 9 cm. Berapa panjang kawat yang sebenarnya diperlukan untuk membuat seluruh kerangka kubus?",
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
        "prompt": "Berapakah jumlah sisi, rusuk, dan titik sudut pada sebuah balok secara berurutan?",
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
        "prompt": "Jaring-jaring balok terdiri atas ...",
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
        "prompt": "Sebuah balok memiliki panjang 8 cm, lebar 4 cm, dan tinggi 3 cm. Berapa volumenya?",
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
        "prompt": "Sebuah balok memiliki panjang 8 cm, lebar 4 cm, dan tinggi 3 cm. Berapa luas permukaannya?",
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
        "prompt": "Dina menghitung panjang seluruh kerangka balok berukuran 8 cm × 4 cm × 3 cm menggunakan rumus p + l + t. Berapa panjang kerangka yang benar?",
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
        "prompt": "Sebuah prisma segitiga memiliki ...",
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
        "prompt": "Jaring-jaring prisma segitiga terdiri atas ...",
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
        "prompt": "Luas alas prisma segitiga adalah 12 cm² dan panjang prisma 7 cm. Berapa volumenya?",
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
        "prompt": "Sebuah prisma segitiga memiliki keliling alas 12 cm dan panjang 8 cm. Berapa luas selimutnya?",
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
        "prompt": "Sebuah prisma segitiga memiliki luas alas 12 cm², keliling alas 12 cm, dan panjang 5 cm. Seorang siswa menghitung luas permukaannya dengan 12 + (12 × 5), tanpa menghitung alas kedua. Berapa luas permukaan yang benar?",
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
        "prompt": "Limas segiempat beraturan tersusun atas ...",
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
        "prompt": "Jaring-jaring limas segiempat terdiri atas ...",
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
        "prompt": "Sebuah limas memiliki luas alas 36 cm² dan tinggi tegak lurus alas 9 cm. Berapa volumenya?",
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
        "prompt": "Sebuah limas segiempat beraturan memiliki panjang sisi alas 6 cm dan tinggi setiap sisi tegak 5 cm. Berapa luas selimutnya?",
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
        "prompt": "Sebuah limas segiempat memiliki luas alas 36 cm² dan luas selimut 60 cm². Berapa luas permukaannya?",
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
        "prompt": "Sebuah tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Jika π = 22/7, berapa volumenya?",
        "choices": [
          "440 cm³",
          "770 cm³",
          "1.540 cm³",
          "3.080 cm³"
        ],
        "answer": 2,
        "explanation": "Untuk r = 7 cm, gunakan π = 22/7. V = πr²t = 22/7 × 7² × 10 = 1.540 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume tabung",
        "visual": "cylinder"
      },
      {
        "prompt": "Sebuah tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Jika π = 22/7, berapa luas selimutnya?",
        "choices": [
          "220 cm²",
          "440 cm²",
          "594 cm²",
          "748 cm²"
        ],
        "answer": 1,
        "explanation": "Untuk r = 7 cm, gunakan π = 22/7. Luas selimut = 2πrt = 2 × 22/7 × 7 × 10 = 440 cm².",
        "level": "C4",
        "indicator": "Menganalisis luas selimut tabung",
        "visual": "cylinder"
      },
      {
        "prompt": "Dua tabung memiliki jari-jari 7 cm dan tinggi 10 cm. Tabung pertama tertutup, sedangkan tabung kedua tanpa tutup. Berapa selisih luas permukaan keduanya jika π = 22/7?",
        "choices": [
          "154 cm²",
          "440 cm²",
          "594 cm²",
          "748 cm²"
        ],
        "answer": 0,
        "explanation": "Untuk r = 7 cm, gunakan π = 22/7. Selisih luas = πr² = 22/7 × 7² = 154 cm².",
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
        "prompt": "Sebuah kerucut memiliki jari-jari 3 cm dan tinggi tegak 4 cm. Jika π = 3,14, berapa volumenya?",
        "choices": [
          "12,56 cm³",
          "28,26 cm³",
          "37,68 cm³",
          "113,04 cm³"
        ],
        "answer": 2,
        "explanation": "Gunakan π ≈ 3,14. V = ⅓ × π × r² × t = ⅓ × 3,14 × 3² × 4 = 37,68 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume kerucut",
        "visual": "cone"
      },
      {
        "prompt": "Sebuah kerucut memiliki jari-jari 5 cm dan tinggi tegak 12 cm. Berapa panjang garis pelukisnya?",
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
        "prompt": "Bima menghitung luas selimut kerucut dengan jari-jari 7 cm dan garis pelukis 10 cm menggunakan rumus π × r × t. Berapa luas selimut yang benar?",
        "choices": [
          "154 cm²",
          "220 cm²",
          "374 cm²",
          "440 cm²"
        ],
        "answer": 1,
        "explanation": "Gunakan garis pelukis (s), bukan tinggi tegak (t). Dengan π ≈ 3,14, luas selimut = π × r × s = 3,14 × 7 × 10 = 219,8 ≈ 220 cm².",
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
        "prompt": "Sebuah bola dipotong oleh bidang yang melalui titik pusatnya. Bentuk penampang yang dihasilkan adalah ...",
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
        "prompt": "Sebuah bola memiliki jari-jari 3 cm. Jika π = 3,14, berapa volumenya?",
        "choices": [
          "28,26 cm³",
          "56,52 cm³",
          "113,04 cm³",
          "226,08 cm³"
        ],
        "answer": 2,
        "explanation": "Gunakan π ≈ 3,14. V = ⁴⁄₃ × π × r³ = ⁴⁄₃ × 3,14 × 3³ = 113,04 cm³.",
        "level": "C3",
        "indicator": "Menggunakan rumus volume bola",
        "visual": "sphere"
      },
      {
        "prompt": "Sebuah bola memiliki diameter 14 cm. Jika π = 22/7, berapa luas permukaannya?",
        "choices": [
          "154 cm²",
          "308 cm²",
          "616 cm²",
          "1.232 cm²"
        ],
        "answer": 2,
        "explanation": "Jari-jari = 14 ÷ 2 = 7 cm. Gunakan π = 22/7. Luas permukaan = 4πr² = 4 × 22/7 × 7² = 616 cm².",
        "level": "C4",
        "indicator": "Menghubungkan diameter dan jari-jari untuk luas permukaan",
        "visual": "sphere"
      },
      {
        "prompt": "Sebuah bola berjari-jari 3 cm dibelah menjadi dua bagian sama besar melalui titik pusatnya. Jika π = 3,14, berapa volume satu belahan bola?",
        "choices": [
          "28,26 cm³",
          "56,52 cm³",
          "113,04 cm³",
          "226,08 cm³"
        ],
        "answer": 1,
        "explanation": "Gunakan π ≈ 3,14. Volume setengah bola = ²⁄₃ × π × r³ = ²⁄₃ × 3,14 × 3³ = 56,52 cm³.",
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


  // Menampilkan pecahan pada pembahasan sebagai pecahan bertumpuk
  // (pembilang di atas penyebut), tanpa mengubah isi soal atau perhitungan.
  function formatExplanationFractions(value) {
    const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);

    let html = escapeHTML(value);
    const fraction = (numerator, denominator) =>
      `<span class="latihan-fraction" role="math" aria-label="${numerator} per ${denominator}">` +
      `<span class="latihan-fraction__numerator">${numerator}</span>` +
      `<span class="latihan-fraction__bar"></span>` +
      `<span class="latihan-fraction__denominator">${denominator}</span></span>`;

    // Bentuk pecahan Unicode yang memang digunakan pada bank soal.
    const unicodeFractions = {
      "⅓": ["1", "3"],
      "½": ["1", "2"],
      "⅔": ["2", "3"],
      "¼": ["1", "4"],
      "¾": ["3", "4"],
      "⁴⁄₃": ["4", "3"],
      "²⁄₃": ["2", "3"]
    };
    Object.entries(unicodeFractions).forEach(([symbol, parts]) => {
      html = html.split(symbol).join(fraction(parts[0], parts[1]));
    });

    // Bentuk pecahan angka biasa, misalnya 22/7 atau 1/2.
    html = html.replace(/(\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/g,
      (_match, numerator, denominator) => fraction(numerator, denominator));

    return html;
  }


  // Membaca informasi matematis dari teks soal agar label visual selalu mengikuti soal aktif.
  function getQuestionAnnotations(q) {
    const source = `${q.prompt || ""} ${q.explanation || ""}`;
    const number = (pattern) => {
      const match = source.match(pattern);
      return match ? match[1].replace(",", ".") : "";
    };
    const cm = (v) => v ? `${v} cm` : "";
    const topic = q.topic || "";
    const isNet = q.visual === "net";
    if (isNet) return [];

    if (topic === "Kubus") {
      // Visualisasi mengikuti kebutuhan soal, bukan menampilkan jawaban.
      const prompt = q.prompt || "";
      const sideMatch = prompt.match(/(?:panjang\s+)?rusuk(?:nya)?\s*(?:sebesar|adalah|=)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const side = sideMatch ? sideMatch[1].replace(",", ".") : "";
      const asksCalculation = /volume|luas\s+permukaan|dilapisi|seluruh\s+permukaan|kerangka|kawat/i.test(prompt);
      if (q.visual === "net" || !asksCalculation || !side) return [];

      // Pada soal pelapisan permukaan, bidang sisi dan rusuk ukuran ditunjukkan
      // sebagai dua penanda TERPISAH. Soal hitungan lain cukup menandai rusuk.
      const asksSurface = /luas\s+permukaan|dilapisi|seluruh\s+permukaan/i.test(prompt);
      if (asksSurface) return [`Rusuk = ${cm(side)}`];
      return [`Rusuk = ${cm(side)}`];
    }

    if (topic === "Balok") {
      // Ambil ukuran dari kalimat soal saja; urutan label selalu p, l, t.
      const promptSource = q.prompt || "";
      const promptNumber = (pattern) => {
        const match = promptSource.match(pattern);
        return match ? match[1].replace(",", ".") : "";
      };
      let p = promptNumber(/panjang\s*(?:balok)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      let l = promptNumber(/lebar\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      let t = promptNumber(/tinggi\s*(?:tegak)?\s*(?:balok)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);

      // Soal kerangka dapat menuliskan ukuran ringkas, misalnya
      // "balok berukuran 8 cm × 4 cm × 3 cm" tanpa kata panjang/lebar/tinggi.
      // Urutan ukuran pada soal balok tetap panjang, lebar, lalu tinggi.
      if (!p && !l && !t) {
        const dimensionsMatch = promptSource.match(
          /(?:berukuran|ukuran)\s*(\d+(?:[.,]\d+)?)\s*cm\s*[×xX]\s*(\d+(?:[.,]\d+)?)\s*cm\s*[×xX]\s*(\d+(?:[.,]\d+)?)\s*cm/i
        );
        if (dimensionsMatch) {
          [, p, l, t] = dimensionsMatch;
          p = p.replace(",", ".");
          l = l.replace(",", ".");
          t = t.replace(",", ".");
        }
      }

      if (p || l || t) return [`p = ${cm(p) || "—"}`, `l = ${cm(l) || "—"}`, `t = ${cm(t) || "—"}`];
      return ["6 sisi", "12 rusuk", "8 titik sudut"];
    }

    if (topic === "Prisma Segitiga") {
      const area = number(/luas\s+alas(?:\s+(?:prisma|segitiga)){0,2}\s*(?:adalah|=|:)?\s*(\d+(?:[.,]\d+)?)\s*cm(?:²|2)?/i);
      const length = number(/panjang(?:\s+(?:prisma|kemasan|tenda|wadah|benda|dekorasi))?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const perimeter = number(/keliling alas\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      return [length ? `Panjang ${cm(length)}` : "Panjang prisma", area ? `Luas alas ${area} cm²` : "2 alas segitiga", perimeter ? `Keliling alas ${cm(perimeter)}` : "3 sisi tegak"];
    }

    if (topic === "Limas Segiempat") {
      const height = number(/tinggi(?:\s+tegak(?:\s+lurus\s+alas)?)?\s*(?:limas)?\s*(?:adalah|=)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const base = number(/(?:panjang sisi alas|sisi alas)\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const slant = number(/(?:tinggi sisi tegak|garis pelukis)\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      return [height ? `Tinggi ${cm(height)}` : "Tinggi limas", base ? `Sisi alas ${cm(base)}` : "Alas persegi", slant ? `Tinggi sisi ${cm(slant)}` : "4 sisi segitiga"];
    }

    if (topic === "Tabung") {
      const radius = number(/jari-jari\s*(?:alas)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const height = number(/tinggi(?:\s+tabung)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      return [radius ? `r = ${cm(radius)}` : "Jari-jari alas", height ? `t = ${cm(height)}` : "Tinggi tabung", "Selimut tabung"];
    }

    if (topic === "Kerucut") {
      const radius = number(/jari-jari\s*(?:alas)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const height = number(/tinggi(?:\s+tegak)?\s*(?:kerucut)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      let slant = number(/(?:garis pelukis|pelukis)\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      if (!slant && radius && height) {
        const calculated = Math.sqrt(Number(radius) ** 2 + Number(height) ** 2);
        if (Math.abs(calculated - Math.round(calculated)) < 0.01) slant = String(Math.round(calculated));
      }
      return [radius ? `r = ${cm(radius)}` : "Jari-jari alas", height ? `t = ${cm(height)}` : "Tinggi tegak", slant ? `s = ${cm(slant)}` : "Garis pelukis"];
    }

    if (topic === "Bola") {
      const radius = number(/jari-jari\s*(?:bola)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      const diameter = number(/diameter\s*(?:bola)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
      return [radius ? `r = ${cm(radius)}` : "Jari-jari", diameter ? `d = ${cm(diameter)}` : "Diameter", "Titik pusat"];
    }
    return ["Amati bagian bangun ruang", "Perhatikan ukuran", "Kenali unsur bangun"];
  }

  // PENANDA KERUCUT — menampilkan hanya ukuran yang relevan dengan konteks soal.
  // r = biru, t = kuning, s = pink. Semua garis dan label memakai hotspot
  // model-viewer agar tetap melekat pada geometri ketika model diputar/di-zoom.
  function setKerucutQuestionGuides(model, q) {
    if (!model || typeof model.updateHotspot !== "function" ||
        typeof model.queryHotspot !== "function") return false;

    const source = `${q.prompt || ""} ${q.explanation || ""}`;
    const number = (pattern) => {
      const match = source.match(pattern);
      return match ? Number(match[1].replace(",", ".")) : NaN;
    };
    const radius = number(/jari-jari(?:\s+alas(?:\s+kerucut)?)?\s*(?:=|adalah|sebesar)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const height = number(/tinggi(?:\s+tegak(?:\s+lurus\s+alas)?)?(?:\s+kerucut)?\s*(?:=|adalah|sebesar)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    let slant = number(/(?:panjang\s+)?garis\s+pelukis(?:\s+kerucut)?\s*(?:=|adalah|sebesar)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);

    if (!Number.isFinite(slant) && Number.isFinite(radius) && Number.isFinite(height)) {
      slant = Math.sqrt(radius * radius + height * height);
    }

    const asksVolume = /volume/i.test(source);
    const asksSlant = /garis\s+pelukis/i.test(q.prompt || "");
    const asksLateralArea = /luas\s+selimut|luas\s+permukaan/i.test(q.prompt || "");
    const hasMeasurements = Number.isFinite(radius) || Number.isFinite(height) || Number.isFinite(slant);

    // Tampilkan dimensi sesuai rumus yang sedang dipelajari, bukan semua
    // ukuran sekaligus: volume memakai r,t; luas selimut memakai r,s;
    // mencari s memperlihatkan r,t,s.
    let active = [];
    if (asksVolume) active = ["radius", "height"];
    else if (asksSlant) active = ["radius", "height", "slant"];
    else if (asksLateralArea) active = ["radius", "slant"];
    else if (hasMeasurements) {
      active = [
        ...(Number.isFinite(radius) ? ["radius"] : []),
        ...(Number.isFinite(height) ? ["height"] : []),
        ...(Number.isFinite(slant) ? ["slant"] : [])
      ];
    }

    const svg = model.querySelector(".question-kerucut-dimension-overlay");
    const groups = svg ? [...svg.querySelectorAll(".kerucut-dimension-group")] : [];
    const labels = {
      radius: model.querySelector('[slot="hotspot-kerucut-radius-label"]'),
      height: model.querySelector('[slot="hotspot-kerucut-height-label"]'),
      slant: model.querySelector('[slot="hotspot-kerucut-slant-label"]'),
      apex: model.querySelector('[slot="hotspot-kerucut-apex-label"]'),
      base: model.querySelector('[slot="hotspot-kerucut-base-label"]'),
      surface: model.querySelector('[slot="hotspot-kerucut-surface-label"]')
    };
    if (!svg || groups.length !== 3 || Object.values(labels).some(node => !node)) return false;

    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    // Kerucut GLB menggunakan sumbu Z sebagai sumbu tegak.
    const baseZ = c.z - hz * 0.985;
    const apex = [c.x, c.y, c.z + hz * 0.985];
    const base = [c.x, c.y, baseZ];
    const rim = [c.x + hx * 0.91, c.y, baseZ];
    const front = -hy * 0.16;
    const mid = (a, b) => a.map((value, axis) => (value + b[axis]) / 2);
    const add = (point, delta) => point.map((value, axis) => value + delta[axis]);
    const fmt = (point) => point.map(value => Number(value).toFixed(5)).join(" ");
    const normal = "0 -1 0";

    const values = {
      radius: Number.isFinite(radius) ? `r = ${radius} cm` : "",
      height: Number.isFinite(height) ? `t = ${height} cm` : "",
      slant: Number.isFinite(slant) ? `s = ${Number(slant.toFixed(2))} cm` : ""
    };
    const segments = {
      radius: [base, rim],
      height: [base, apex],
      slant: [apex, rim]
    };
    const labelPositions = {
      radius: add(mid(base, rim), [0, front, -hz * 0.13]),
      height: add(mid(base, apex), [-hx * 0.28, front, 0]),
      slant: add(mid(apex, rim), [hx * 0.25, front, 0])
    };
    const keyOrder = ["radius", "height", "slant"];

    keyOrder.forEach((key, index) => {
      const isActive = active.includes(key) && Boolean(values[key]);
      const pair = segments[key];
      model.updateHotspot({ name: `hotspot-kerucut-${key}-a`, position: fmt(pair[0]), normal });
      model.updateHotspot({ name: `hotspot-kerucut-${key}-b`, position: fmt(pair[1]), normal });
      model.updateHotspot({
        name: `hotspot-kerucut-${key}-label`,
        position: fmt(labelPositions[key]),
        normal
      });
      labels[key].textContent = values[key];
      labels[key].classList.toggle("is-inactive", !isActive);
      labels[key].setAttribute("aria-label", values[key] || key);
      groups[index].classList.toggle("is-inactive", !isActive);
    });

    // Soal pengenalan unsur tidak memerlukan garis ukuran; tampilkan nama
    // bagian kerucut yang sedang diamati sebagai label kecil pada geometri.
    const conceptual = !hasMeasurements && /kerucut|alas|selimut|puncak/i.test(q.prompt || "");
    const parts = [
      { key: "apex", text: "Titik puncak", position: add(apex, [0, front, hz * 0.07]) },
      { key: "base", text: "Alas lingkaran", position: add(base, [hx * 0.42, front, -hz * 0.08]) },
      { key: "surface", text: "Selimut lengkung", position: add(mid(apex, base), [-hx * 0.52, front, 0]) }
    ];
    parts.forEach(part => {
      labels[part.key].textContent = part.text;
      labels[part.key].classList.toggle("is-inactive", !conceptual);
      labels[part.key].setAttribute("aria-label", part.text);
      model.updateHotspot({
        name: `hotspot-kerucut-${part.key}-label`,
        position: fmt(part.position),
        normal
      });
    });

    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      keyOrder.forEach((key, index) => {
        if (!active.includes(key) || !values[key]) {
          groups[index].classList.add("is-inactive");
          labels[key].classList.add("is-inactive");
          return;
        }
        const a = model.queryHotspot(`hotspot-kerucut-${key}-a`);
        const b = model.queryHotspot(`hotspot-kerucut-${key}-b`);
        const labelPoint = model.queryHotspot(`hotspot-kerucut-${key}-label`);
        const visible = Boolean(a?.canvasPosition && b?.canvasPosition);
        groups[index].classList.toggle("is-inactive", !visible);
        labels[key].classList.toggle("is-inactive", !visible || !labelPoint?.canvasPosition);
        if (!visible) return;
        const group = groups[index];
        const halo = group.querySelector(".kerucut-dimension-halo");
        const line = group.querySelector(".kerucut-dimension-line");
        const dotA = group.querySelector(".kerucut-dimension-point-a");
        const dotB = group.querySelector(".kerucut-dimension-point-b");
        [halo, line].forEach(node => {
          node.setAttribute("x1", a.canvasPosition.x.toFixed(1));
          node.setAttribute("y1", a.canvasPosition.y.toFixed(1));
          node.setAttribute("x2", b.canvasPosition.x.toFixed(1));
          node.setAttribute("y2", b.canvasPosition.y.toFixed(1));
        });
        dotA.setAttribute("cx", a.canvasPosition.x.toFixed(1));
        dotA.setAttribute("cy", a.canvasPosition.y.toFixed(1));
        dotB.setAttribute("cx", b.canvasPosition.x.toFixed(1));
        dotB.setAttribute("cy", b.canvasPosition.y.toFixed(1));
      });
      parts.forEach(part => {
        if (!conceptual) return;
        const point = model.queryHotspot(`hotspot-kerucut-${part.key}-label`);
        labels[part.key].classList.toggle("is-inactive", !point?.canvasPosition);
      });
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener("camera-change", scheduleDraw);
    model.addEventListener("load", scheduleDraw);
    window.addEventListener("resize", scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute("auto-rotate")) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute("auto-rotate") && !rotateFrame) {
        rotateFrame = requestAnimationFrame(rotateTick);
      }
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ["auto-rotate"] });
    if (model.hasAttribute("auto-rotate")) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }

  // PENANDA BOLA — label dan garis mengikuti konteks masing-masing soal.
  // Semua penanda memakai hotspot model-viewer agar tetap melekat saat diputar/zoom.
  function setBolaQuestionGuides(model, q) {
    if (!model || typeof model.updateHotspot !== "function" ||
        typeof model.queryHotspot !== "function") return false;

    const prompt = q.prompt || "";
    const number = (pattern) => {
      const match = prompt.match(pattern);
      return match ? Number(match[1].replace(",", ".")) : NaN;
    };
    let radius = number(/jari-jari(?:\s+bola)?\s*(?:=|adalah|sebesar)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    let diameter = number(/diameter(?:\s+bola)?\s*(?:=|adalah|sebesar)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const hasExplicitRadius = Number.isFinite(radius);
    const hasExplicitDiameter = Number.isFinite(diameter);
    if (!Number.isFinite(radius) && hasExplicitDiameter) radius = diameter / 2;
    if (!Number.isFinite(diameter) && hasExplicitRadius) diameter = radius * 2;

    const asksSection = /dipotong|penampang|bidang.*pusat|melalui titik pusat|dibelah|belahan/i.test(prompt);
    const asksSurface = /permukaan|sisi lengkung|karakteristik|bola memiliki\s*\.\.\./i.test(prompt);
    const hasMeasure = hasExplicitRadius || hasExplicitDiameter;

    // Konteks per soal:
    // 1. Pengenalan bola: cukup tunjukkan permukaan lengkung.
    // 2. Penampang melalui pusat: tunjukkan diameter bidang potong dan pusat.
    // 3. Volume bola: tunjukkan jari-jari yang diketahui dan pusat.
    // 4. Luas permukaan dengan diameter: tunjukkan diameter, jari-jari hasil konversi, dan pusat.
    // 5. Volume setengah bola: tunjukkan bidang potong/diameter, jari-jari, dan pusat.
    const showDiameter = asksSection || hasExplicitDiameter;
    const showRadius = hasExplicitRadius || hasExplicitDiameter;
    const showCenter = asksSection || hasMeasure;
    const showSurface = asksSurface && !asksSection && !hasMeasure;

    const svg = model.querySelector(".question-bola-dimension-overlay");
    if (!svg) return false;
    const groups = {
      diameter: svg.querySelector(".diameter-edge"),
      radius: svg.querySelector(".radius-edge")
    };
    const labels = {
      diameter: model.querySelector('[slot="hotspot-bola-diameter-label"]'),
      radius: model.querySelector('[slot="hotspot-bola-radius-label"]'),
      center: model.querySelector('[slot="hotspot-bola-center-label"]'),
      surface: model.querySelector('[slot="hotspot-bola-surface-label"]')
    };
    if (Object.values(groups).some(node => !node) || Object.values(labels).some(node => !node)) return false;

    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    const front = hz * 0.035;
    const left = [c.x - hx * 0.965, c.y, c.z + front];
    const center = [c.x, c.y, c.z + front];
    const right = [c.x + hx * 0.965, c.y, c.z + front];
    const mid = (a, b) => a.map((value, axis) => (value + b[axis]) / 2);
    const add = (point, delta) => point.map((value, axis) => value + delta[axis]);
    const fmt = (point) => point.map(value => Number(value).toFixed(5)).join(" ");
    const normal = "0 0 1";

    const diameterText = asksSection
      ? (hasExplicitDiameter ? `d = ${Number(diameter.toFixed(2))} cm` : "Diameter penampang")
      : (hasExplicitDiameter ? `d = ${Number(diameter.toFixed(2))} cm` : "Diameter");
    const radiusText = Number.isFinite(radius)
      ? `r = ${Number(radius.toFixed(2))} cm`
      : "Jari-jari";

    const lineData = {
      diameter: { pair: [left, right], visible: showDiameter },
      radius: { pair: [center, right], visible: showRadius }
    };
    const labelData = {
      diameter: {
        text: diameterText,
        // Label diameter di bawah-kiri agar garis putus-putus tetap terbaca.
        position: add(mid(left, right), [-hx * .36, -hy * .25, hz * .12]),
        visible: showDiameter
      },
      radius: {
        text: radiusText,
        // Label jari-jari di bawah-kanan, tidak menutupi titik pusat.
        position: add(mid(center, right), [hx * .13, -hy * .25, hz * .12]),
        visible: showRadius
      },
      center: {
        text: "O · Titik pusat",
        // Label pusat berada di atas titik kuning.
        position: add(center, [0, hy * .34, hz * .13]),
        visible: showCenter
      },
      surface: {
        text: "Permukaan lengkung",
        position: add([c.x - hx * .45, c.y, c.z + hz * .72], [-hx * .18, -hy * .12, 0]),
        visible: showSurface
      }
    };

    Object.entries(lineData).forEach(([key, item]) => {
      model.updateHotspot({ name: `hotspot-bola-${key}-a`, position: fmt(item.pair[0]), normal });
      model.updateHotspot({ name: `hotspot-bola-${key}-b`, position: fmt(item.pair[1]), normal });
      groups[key].classList.toggle("is-inactive", !item.visible);
    });
    model.updateHotspot({ name: "hotspot-bola-center-point", position: fmt(center), normal });
    Object.entries(labelData).forEach(([key, item]) => {
      model.updateHotspot({ name: `hotspot-bola-${key}-label`, position: fmt(item.position), normal });
      labels[key].textContent = item.text;
      labels[key].setAttribute("aria-label", item.text);
      labels[key].classList.toggle("is-inactive", !item.visible);
    });

    const centerPoint = svg.querySelector(".bola-center-point");
    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      Object.entries(lineData).forEach(([key, item]) => {
        const group = groups[key];
        if (!item.visible) { group.classList.add("is-inactive"); return; }
        const a = model.queryHotspot(`hotspot-bola-${key}-a`);
        const b = model.queryHotspot(`hotspot-bola-${key}-b`);
        const visible = Boolean(a?.canvasPosition && b?.canvasPosition);
        group.classList.toggle("is-inactive", !visible);
        if (!visible) return;
        const halo = group.querySelector(".bola-dimension-halo");
        const line = group.querySelector(".bola-dimension-line");
        const pointA = group.querySelector(".bola-dimension-point-a");
        const pointB = group.querySelector(".bola-dimension-point-b");
        [halo, line].forEach(node => {
          node.setAttribute("x1", a.canvasPosition.x.toFixed(1));
          node.setAttribute("y1", a.canvasPosition.y.toFixed(1));
          node.setAttribute("x2", b.canvasPosition.x.toFixed(1));
          node.setAttribute("y2", b.canvasPosition.y.toFixed(1));
        });
        pointA.setAttribute("cx", a.canvasPosition.x.toFixed(1));
        pointA.setAttribute("cy", a.canvasPosition.y.toFixed(1));
        pointB.setAttribute("cx", b.canvasPosition.x.toFixed(1));
        pointB.setAttribute("cy", b.canvasPosition.y.toFixed(1));
      });
      const centerHotspot = model.queryHotspot("hotspot-bola-center-point");
      if (centerHotspot?.canvasPosition && showCenter) {
        centerPoint.setAttribute("cx", centerHotspot.canvasPosition.x.toFixed(1));
        centerPoint.setAttribute("cy", centerHotspot.canvasPosition.y.toFixed(1));
        centerPoint.style.opacity = "1";
      } else centerPoint.style.opacity = "0";
      Object.entries(labelData).forEach(([key, item]) => {
        const point = model.queryHotspot(`hotspot-bola-${key}-label`);
        labels[key].classList.toggle("is-inactive", !item.visible || !point?.canvasPosition);
      });
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener("camera-change", scheduleDraw);
    model.addEventListener("load", scheduleDraw);
    window.addEventListener("resize", scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute("auto-rotate")) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute("auto-rotate") && !rotateFrame) rotateFrame = requestAnimationFrame(rotateTick);
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ["auto-rotate"] });
    if (model.hasAttribute("auto-rotate")) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }

  function setQuestionHotspots(model, q, labels) {
    if (!model) return;
    const hotspots = [...model.querySelectorAll(".question-model-hotspot")];
    // Soal konseptual (misalnya menghitung jumlah sisi/rusuk) tidak diberi
    // label jawaban atau titik penunjuk. Model tetap terlihat utuh untuk diamati.
    if (!labels || !labels.length) {
      hotspots.forEach((hotspot) => { hotspot.hidden = true; });
      return;
    }
    if (typeof model.getDimensions !== "function") return;
    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    const p = (x, y, z) => [c.x + x, c.y + y, c.z + z];
    const topic = q.topic;
    let anchors = [];
    if (topic === "Kubus") {
      // Anchor hotspot memakai koordinat lokal GLB. Karena berada di dalam
      // <model-viewer>, titik dan label ikut rotasi serta zoom model.
      // Permukaan kubus berada pada sekitar 96.15% dari setengah bounding box
      // (vertex dekoratif sedikit lebih menonjol dari bidang/rusuk).
      const source = (q.prompt || "").toLowerCase();
      const surfaceY = hy * 0.961538;
      const surfaceZ = hz * 0.961538;
      const asksSurface = /luas\s+permukaan|dilapisi|seluruh\s+permukaan/.test(source);

      if (asksSurface && labels.length > 1) {
        // C4: penanda bidang sisi berada di pusat bidang depan (z = +).
        // Penanda ukuran rusuk berada tepat pada rusuk atas-depan (y = +, z = +),
        // yaitu garis pertemuan bidang atas dan bidang depan pada model GLB.
        anchors = [
          { pos: p(0, 0, surfaceZ), normal: [0, 0, 1] },
          { pos: p(0, surfaceY, surfaceZ), normal: [0, 1, 1] }
        ];
      } else if (/volume|kerangka|kawat/.test(source) && labels.length) {
        // C3/C5: label ukuran diletakkan pada rusuk atas-depan,
        // bukan di tengah bidang depan.
        anchors = [
          { pos: p(0, surfaceY, surfaceZ), normal: [0, 1, 1] }
        ];
      }    } else if (topic === "Balok") {
      if (!labels.some(label => /\d+\s*cm/i.test(label))) {
        // Soal unsur balok: setiap titik menunjuk unsur yang berbeda.
        // Sisi = pusat bidang depan, rusuk = titik tengah rusuk tegak depan,
        // titik sudut = salah satu pojok model.
        anchors = [
          {pos:p(0, 0, hz), normal:[0, 0, 1]},
          {pos:p(hx, 0, hz), normal:[1, 0, 1]},
          {pos:p(hx, hy, hz), normal:[1, 1, 1]}
        ];
      } else {
        // Dimensi p, l, t dipetakan ke tiga sumbu geometri yang berbeda:
        // p = rusuk kedalaman (Z), l = rusuk mendatar (X), t = rusuk tegak (Y).
        // Titik berada tepat di rusuk balok, bukan di tengah bidang sisi.
        const edgeRatio = 0.961538;
        const Xb = hx * edgeRatio, Yb = hy * edgeRatio, Zb = hz * edgeRatio;
        anchors = [
          {pos:p(-Xb, Yb, 0), normal:[-1, 1, 0]},
          {pos:p(0, Yb, Zb), normal:[0, 1, 1]},
          {pos:p(-Xb, 0, Zb), normal:[-1, 0, 1]}
        ];
      }
    } else if (topic === "Prisma Segitiga") {
      anchors = [
        {pos:p(0, 0, hz), normal:[1, 0, 0]},
        {pos:p(0, -hy, 0), normal:[0, -1, 0]},
        {pos:p(0, hy, -hz), normal:[0, -1, 0]}
      ];
    } else if (topic === "Limas Segiempat") {
      anchors = [
        {pos:p(0, 0, 0), normal:[1, 0, 0]},
        {pos:p(0, -hy, -hz), normal:[0, 0, -1]},
        {pos:p(0, -hy * .5, 0), normal:[1, 1, 0]}
      ];
    } else if (topic === "Tabung") {
      anchors = [
        {pos:p(hx * .5, 0, hz), normal:[1, 0, 1]},
        {pos:p(hx, 0, 0), normal:[1, 0, 0]},
        {pos:p(-hx, 0, 0), normal:[-1, 0, 0]}
      ];
    } else if (topic === "Kerucut") {
      anchors = [
        {pos:p(hx * .72, 0, -hz), normal:[1, 0, 0]},
        {pos:p(0, 0, 0), normal:[0, 1, 0]},
        {pos:p(hx * .5, 0, 0), normal:[1, 0, 1]}
      ];
    } else if (topic === "Bola") {
      anchors = [
        {pos:p(hx * .78, 0, 0), normal:[1, 0, 0]},
        {pos:p(-hx * .65, 0, 0), normal:[-1, 0, 0]},
        {pos:p(0, 0, 0), normal:[0, 1, 0]}
      ];
    }

    model.querySelectorAll(".question-model-hotspot").forEach((hotspot, index) => {
      if (!labels[index] || !anchors[index]) { hotspot.hidden = true; return; }
      hotspot.hidden = false;
      const labelNode = hotspot.querySelector(".hotspot-label");
      if (labelNode) labelNode.textContent = labels[index];
      else hotspot.textContent = labels[index];
      hotspot.setAttribute("data-position", anchors[index].pos.map(v => Number(v).toFixed(4)).join(" "));
      hotspot.setAttribute("data-normal", anchors[index].normal.map(v => Number(v).toFixed(3)).join(" "));
      hotspot.setAttribute("aria-label", labels[index]);
    });
  }

  // Penanda dimensi khusus Kubus.
  // Garis SVG berada DI DALAM <model-viewer> dan mengambil koordinat layar
  // dari queryHotspot().canvasPosition, mengikuti pola resmi model-viewer.
  // Titik ujung tetap berada pada koordinat rusuk GLB, bukan perkiraan posisi DOM.
  function setCubeQuestionDimensionGuide(model, q, labels) {
    if (!model) return false;
    const measuredLabel = (labels || []).find((label) => /\d+(?:[.,]\d+)?\s*cm/i.test(label));
    const svg = model.querySelector('.question-cube-dimension-overlay');
    const halo = svg?.querySelector('.question-cube-dimension-halo');
    const line = svg?.querySelector('.question-cube-dimension-line');
    const endpointA = svg?.querySelector('.question-cube-dimension-point-a');
    const endpointB = svg?.querySelector('.question-cube-dimension-point-b');
    if (!svg || !halo || !line || !endpointA || !endpointB) return false;

    const edges = [
      { key: 'pp', sx: 1, sz: 1 },
      { key: 'pn', sx: 1, sz: -1 },
      { key: 'np', sx: -1, sz: 1 },
      { key: 'nn', sx: -1, sz: -1 }
    ].map((edge) => ({
      ...edge,
      aName: `hotspot-cube-${edge.key}-a`,
      bName: `hotspot-cube-${edge.key}-b`,
      labelName: `hotspot-cube-${edge.key}-label`,
      a: model.querySelector(`[slot="hotspot-cube-${edge.key}-a"]`),
      b: model.querySelector(`[slot="hotspot-cube-${edge.key}-b"]`),
      label: model.querySelector(`[slot="hotspot-cube-${edge.key}-label"]`)
    }));
    if (edges.some((edge) => !edge.a || !edge.b || !edge.label)) return false;

    if (!measuredLabel) {
      edges.forEach((edge) => {
        edge.a.classList.add('is-inactive');
        edge.b.classList.add('is-inactive');
        edge.label.classList.add('is-inactive');
      });
      svg.hidden = true;
      return false;
    }

    edges.forEach((edge) => {
      edge.a.classList.add('is-inactive');
      edge.b.classList.add('is-inactive');
      edge.label.classList.add('is-inactive');
      edge.label.textContent = measuredLabel;
    });
    svg.hidden = false;

    // Koordinat permukaan kubus GLB = ±0,8 m. Bounding box = ±0,832 m
    // karena bola titik sudut sedikit menonjol; rasio ini mengambil geometri
    // bidang/rusuk sebenarnya, bukan ujung dekorasi.
    const geometryRatio = 0.8 / 0.832;
    const position = (x, y, z) => `${x.toFixed(4)} ${y.toFixed(4)} ${z.toFixed(4)}`;
    const setEdgePositions = () => {
      if (!model.loaded || typeof model.getDimensions !== 'function' ||
          typeof model.getBoundingBoxCenter !== 'function' || typeof model.updateHotspot !== 'function') return;
      const center = model.getBoundingBoxCenter();
      const dimensions = model.getDimensions();
      const hx = dimensions.x * 0.5 * geometryRatio;
      const hy = dimensions.y * 0.5 * geometryRatio;
      const hz = dimensions.z * 0.5 * geometryRatio;
      const labelOffset = 0.14;

      edges.forEach((edge) => {
        const { sx, sz } = edge;
        const x = center.x + sx * hx;
        const z = center.z + sz * hz;
        const normal = `${sx} 0 ${sz}`;
        model.updateHotspot({ name: edge.aName, position: position(x, center.y - hy, z), normal });
        model.updateHotspot({ name: edge.bName, position: position(x, center.y + hy, z), normal });
        model.updateHotspot({
          name: edge.labelName,
          position: position(x + sx * labelOffset, center.y, z + sz * labelOffset),
          normal
        });
      });
    };

    const drawDimension = () => {
      if (!model.isConnected || !model.loaded || typeof model.queryHotspot !== 'function') return;
      const candidates = edges.map((edge) => ({
        edge,
        a: model.queryHotspot(edge.aName),
        b: model.queryHotspot(edge.bName),
        label: model.queryHotspot(edge.labelName)
      })).filter((item) => item.a && item.b && item.label &&
        item.a.facingCamera && item.b.facingCamera && item.label.facingCamera &&
        item.a.canvasPosition && item.b.canvasPosition && item.label.canvasPosition);

      // Empat rusuk tegak disiapkan. Pilih rusuk yang sedang menghadap kamera;
      // saat model diputar, pilihan berpindah ke rusuk depan yang baru.
      candidates.sort((left, right) =>
        (left.label.canvasPosition.z ?? 1) - (right.label.canvasPosition.z ?? 1));
      const selected = candidates[0];
      edges.forEach((edge) => {
        const active = selected?.edge.key === edge.key;
        edge.a.classList.toggle('is-inactive', !active);
        edge.b.classList.toggle('is-inactive', !active);
        edge.label.classList.toggle('is-inactive', !active);
      });
      svg.hidden = !selected;
      if (!selected) return;

      const { a, b } = selected;
      halo.setAttribute('x1', a.canvasPosition.x.toFixed(1));
      halo.setAttribute('y1', a.canvasPosition.y.toFixed(1));
      halo.setAttribute('x2', b.canvasPosition.x.toFixed(1));
      halo.setAttribute('y2', b.canvasPosition.y.toFixed(1));
      line.setAttribute('x1', a.canvasPosition.x.toFixed(1));
      line.setAttribute('y1', a.canvasPosition.y.toFixed(1));
      line.setAttribute('x2', b.canvasPosition.x.toFixed(1));
      line.setAttribute('y2', b.canvasPosition.y.toFixed(1));
      endpointA.setAttribute('cx', a.canvasPosition.x.toFixed(1));
      endpointA.setAttribute('cy', a.canvasPosition.y.toFixed(1));
      endpointB.setAttribute('cx', b.canvasPosition.x.toFixed(1));
      endpointB.setAttribute('cy', b.canvasPosition.y.toFixed(1));
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        drawDimension();
      });
    };

    setEdgePositions();
    model.addEventListener('load', () => { setEdgePositions(); scheduleDraw(); }, { once: true });
    model.addEventListener('camera-change', scheduleDraw);
    window.addEventListener('resize', scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    // Saat tombol Putar mengaktifkan auto-rotate, garis terus diperbarui
    // karena model bergerak meskipun kamera tidak berubah.
    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      drawDimension();
      if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute('auto-rotate') && !rotateFrame) {
        rotateFrame = requestAnimationFrame(rotateTick);
      }
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ['auto-rotate'] });
    if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }

  // PENANDA DIMENSI BALOK — empat kandidat rusuk untuk setiap dimensi.
  // Pada setiap sudut pandang, sistem memilih rusuk yang paling menghadap kamera,
  // mengikuti mekanisme adaptif penanda Kubus.
  function setBalokQuestionDimensionGuide(model, q, labels) {
    if (!model || typeof model.updateHotspot !== 'function' ||
        typeof model.queryHotspot !== 'function') return false;

    const measuredLabels = (labels || []).filter((label) => /\d+(?:[.,]\d+)?\s*cm/i.test(label)).slice(0, 3);
    const svg = model.querySelector('.question-balok-dimension-overlay');
    if (!svg) return false;

    const colors = ['#e94f9b', '#27a9df', '#e6ad2e']; // panjang, lebar, tinggi
    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    const point = (x, y, z) => [c.x + x, c.y + y, c.z + z];
    const fmt = (v) => v.map(n => Number(n).toFixed(5)).join(' ');
    const signs = [-1, 1];

    // Model balok.glb: X = panjang, Y = tinggi, Z = lebar.
    const definitions = [
      { key: 'p', candidates: signs.flatMap(sy => signs.map(sz => ({
        a: point(-hx, sy * hy, sz * hz), b: point(hx, sy * hy, sz * hz),
        normal: [0, sy, sz]
      }))) },
      { key: 'l', candidates: signs.flatMap(sx => signs.map(sy => ({
        a: point(sx * hx, sy * hy, -hz), b: point(sx * hx, sy * hy, hz),
        normal: [sx, sy, 0]
      }))) },
      { key: 't', candidates: signs.flatMap(sx => signs.map(sz => ({
        a: point(sx * hx, -hy, sz * hz), b: point(sx * hx, hy, sz * hz),
        normal: [sx, 0, sz]
      }))) }
    ];

    const groups = [...svg.querySelectorAll('.balok-dimension-group')];
    const candidates = definitions.map((definition, axisIndex) => definition.candidates.map((edge, candidateIndex) => {
      const prefix = `hotspot-balok-${definition.key}-${candidateIndex}`;
      return {
        ...edge,
        aName: `${prefix}-a`, bName: `${prefix}-b`, labelName: `${prefix}-label`,
        labelNode: model.querySelector(`[slot="${prefix}-label"]`),
        axisIndex, candidateIndex
      };
    }));
    if (groups.length !== 3 || candidates.some(group => group.some(edge => !edge.labelNode))) return false;

    model.querySelectorAll('.question-model-hotspot').forEach(node => { node.hidden = true; });
    candidates.forEach((group, axisIndex) => group.forEach(edge => {
      const midpoint = edge.a.map((v, axis) => (v + edge.b[axis]) / 2);
      const normal = edge.normal.join(' ');
      model.updateHotspot({ name: edge.aName, position: fmt(edge.a), normal });
      model.updateHotspot({ name: edge.bName, position: fmt(edge.b), normal });
      model.updateHotspot({ name: edge.labelName, position: fmt(midpoint), normal });
      edge.labelNode.textContent = measuredLabels[axisIndex] || '';
      edge.labelNode.setAttribute('aria-label', measuredLabels[axisIndex] || '');
      edge.labelNode.classList.toggle('is-inactive', !measuredLabels[axisIndex]);
    }));
    svg.hidden = measuredLabels.length === 0;

    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      definitions.forEach((_, axisIndex) => {
        const group = groups[axisIndex];
        if (!measuredLabels[axisIndex]) { group.classList.add('is-inactive'); return; }
        const visible = candidates[axisIndex].map(edge => ({
          edge,
          a: model.queryHotspot(edge.aName),
          b: model.queryHotspot(edge.bName),
          label: model.queryHotspot(edge.labelName)
        })).filter(item => item.a?.canvasPosition && item.b?.canvasPosition &&
          item.label?.canvasPosition && item.a.facingCamera && item.b.facingCamera && item.label.facingCamera);

        visible.sort((left, right) =>
          (left.label.canvasPosition.z ?? 1) - (right.label.canvasPosition.z ?? 1));
        const selected = visible[0];
        candidates[axisIndex].forEach(edge => edge.labelNode.classList.add('is-inactive'));
        group.classList.toggle('is-inactive', !selected);
        if (!selected) return;
        selected.edge.labelNode.classList.remove('is-inactive');

        const [halo, line, dotA, dotB] = [
          group.querySelector('.balok-dimension-halo'), group.querySelector('.balok-dimension-line'),
          group.querySelector('.balok-dimension-point-a'), group.querySelector('.balok-dimension-point-b')
        ];
        [halo, line].forEach(node => {
          node.setAttribute('x1', selected.a.canvasPosition.x.toFixed(1));
          node.setAttribute('y1', selected.a.canvasPosition.y.toFixed(1));
          node.setAttribute('x2', selected.b.canvasPosition.x.toFixed(1));
          node.setAttribute('y2', selected.b.canvasPosition.y.toFixed(1));
        });
        dotA.setAttribute('cx', selected.a.canvasPosition.x.toFixed(1));
        dotA.setAttribute('cy', selected.a.canvasPosition.y.toFixed(1));
        dotB.setAttribute('cx', selected.b.canvasPosition.x.toFixed(1));
        dotB.setAttribute('cy', selected.b.canvasPosition.y.toFixed(1));
      });
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener('camera-change', scheduleDraw);
    model.addEventListener('load', scheduleDraw);
    window.addEventListener('resize', scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute('auto-rotate') && !rotateFrame) rotateFrame = requestAnimationFrame(rotateTick);
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ['auto-rotate'] });
    if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }

  // PENANDA PRISMA SEGITIGA — enam rusuk pada dua alas segitiga
  // dan tiga rusuk penghubung. Garis diproyeksikan dari hotspot 3D sehingga
  // semua arah tetap terikat pada model ketika diputar atau diperbesar.
  function setPrismaQuestionGuides(model, q) {
    if (!model || typeof model.updateHotspot !== 'function' ||
        typeof model.queryHotspot !== 'function') return false;

    const source = `${q.prompt || ''} ${q.explanation || ''}`;
    const read = (pattern) => {
      const match = source.match(pattern);
      return match ? match[1].replace(',', '.') : '';
    };
    const area = read(/luas\s+alas(?:\s+(?:prisma|segitiga)){0,2}\s*(?:adalah|=|:)?\s*(\d+(?:[.,]\d+)?)\s*cm(?:²|2)?/i);
    const perimeter = read(/keliling alas\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const length = read(/panjang(?:\s+(?:prisma|kemasan|tenda|wadah|benda|dekorasi))?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const svg = model.querySelector('.question-prisma-dimension-overlay');
    const groups = svg ? [...svg.querySelectorAll('.prisma-dimension-group')] : [];
    const baseLabels = [
      model.querySelector('[slot="hotspot-prisma-label-base-front"]'),
      model.querySelector('[slot="hotspot-prisma-label-base-back"]')
    ];
    const lengthLabel = model.querySelector('[slot="hotspot-prisma-label-length"]');
    if (!svg || groups.length !== 9 || baseLabels.some(node => !node) || !lengthLabel) return false;

    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2;
    // Prisma GLB memiliki titik segitiga (-hx,-.7), (hx,-.7), (0,.7)
    // pada bidang X-Z; pusat bounding box Z bergeser karena puncak segitiga.
    const zBase = -d.z / 2;
    const zTip = d.z / 2;
    const point = (x, y, z) => [c.x + x, c.y + y, c.z + z];
    const fmt = (v) => v.map(n => Number(n).toFixed(5)).join(' ');
    const A = [-hx, zBase], B = [hx, zBase], C = [0, zTip];
    const centroidZ = (zBase * 2 + zTip) / 3;
    const triangles = [
      { y: -hy, normal: [0, -1, 0], vertices: [A, B, C] },
      { y: hy, normal: [0, 1, 0], vertices: [A, B, C] }
    ];
    const segments = [];

    // Dua alas: seluruh tiga rusuk pada masing-masing segitiga diberi pink.
    triangles.forEach((triangle, triangleIndex) => {
      [[0,1],[1,2],[2,0]].forEach(([i,j], edgeIndex) => {
        const v1 = triangle.vertices[i], v2 = triangle.vertices[j];
        segments.push({
          kind: 'base',
          a: point(v1[0], triangle.y, v1[1]),
          b: point(v2[0], triangle.y, v2[1]),
          normal: triangle.normal,
          triangleIndex, edgeIndex
        });
      });
    });

    // Tiga rusuk penghubung antaralas: semuanya biru.
    [A, B, C].forEach((vertex, vertexIndex) => {
      const nx = vertex[0];
      const nz = vertex[1] - centroidZ;
      const mag = Math.hypot(nx, nz) || 1;
      segments.push({
        kind: 'length',
        a: point(vertex[0], -hy, vertex[1]),
        b: point(vertex[0], hy, vertex[1]),
        normal: [nx / mag, 0, nz / mag],
        vertexIndex
      });
    });

    const labelsBaseText = area ? `Luas alas ${area} cm²` :
      perimeter ? `Keliling alas ${perimeter} cm` : '';
    baseLabels.forEach((node, index) => {
      node.textContent = labelsBaseText;
      node.setAttribute('aria-label', labelsBaseText || 'Alas segitiga');
      node.classList.toggle('is-inactive', !labelsBaseText);
      const triangle = triangles[index];
      model.updateHotspot({
        name: index === 0 ? 'hotspot-prisma-label-base-front' : 'hotspot-prisma-label-base-back',
        position: fmt(point(0, triangle.y, centroidZ)),
        normal: triangle.normal.join(' ')
      });
    });
    lengthLabel.textContent = length ? `Panjang prisma ${length} cm` : '';
    lengthLabel.setAttribute('aria-label', length ? `Panjang prisma ${length} cm` : 'Panjang prisma');
    lengthLabel.classList.toggle('is-inactive', !length);

    segments.forEach((segment, index) => {
      const prefix = `hotspot-prisma-edge-${index}`;
      const normal = segment.normal.join(' ');
      const midpoint = segment.a.map((v, axis) => (v + segment.b[axis]) / 2);
      model.updateHotspot({ name: `${prefix}-a`, position: fmt(segment.a), normal });
      model.updateHotspot({ name: `${prefix}-b`, position: fmt(segment.b), normal });
      if (segment.kind === 'length' && index === 8) {
        model.updateHotspot({ name: 'hotspot-prisma-label-length', position: fmt(midpoint), normal });
      }
    });

    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      segments.forEach((segment, index) => {
        const group = groups[index];
        const prefix = `hotspot-prisma-edge-${index}`;
        const a = model.queryHotspot(`${prefix}-a`);
        const b = model.queryHotspot(`${prefix}-b`);
        const visible = Boolean(a?.canvasPosition && b?.canvasPosition && a.facingCamera && b.facingCamera);
        group.classList.toggle('is-inactive', !visible);
        if (!visible) return;
        const [halo, line, dotA, dotB] = [
          group.querySelector('.prisma-dimension-halo'), group.querySelector('.prisma-dimension-line'),
          group.querySelector('.prisma-dimension-point-a'), group.querySelector('.prisma-dimension-point-b')
        ];
        [halo, line].forEach(node => {
          node.setAttribute('x1', a.canvasPosition.x.toFixed(1));
          node.setAttribute('y1', a.canvasPosition.y.toFixed(1));
          node.setAttribute('x2', b.canvasPosition.x.toFixed(1));
          node.setAttribute('y2', b.canvasPosition.y.toFixed(1));
        });
        dotA.setAttribute('cx', a.canvasPosition.x.toFixed(1));
        dotA.setAttribute('cy', a.canvasPosition.y.toFixed(1));
        dotB.setAttribute('cx', b.canvasPosition.x.toFixed(1));
        dotB.setAttribute('cy', b.canvasPosition.y.toFixed(1));
      });

      // Label panjang mengikuti rusuk penghubung yang paling dekat kamera.
      if (length) {
        const candidates = segments.slice(6).map((segment, localIndex) => {
          const index = localIndex + 6;
          const a = model.queryHotspot(`hotspot-prisma-edge-${index}-a`);
          const b = model.queryHotspot(`hotspot-prisma-edge-${index}-b`);
          return { segment, a, b };
        }).filter(item => item.a?.canvasPosition && item.b?.canvasPosition &&
          item.a.facingCamera && item.b.facingCamera);
        candidates.sort((a,b) => ((a.a.canvasPosition.z + a.b.canvasPosition.z) / 2) -
          ((b.a.canvasPosition.z + b.b.canvasPosition.z) / 2));
        const selected = candidates[0];
        lengthLabel.classList.toggle('is-inactive', !selected);
        if (selected) {
          const midpoint = selected.segment.a.map((v, axis) => (v + selected.segment.b[axis]) / 2);
          model.updateHotspot({
            name: 'hotspot-prisma-label-length', position: fmt(midpoint),
            normal: selected.segment.normal.join(' ')
          });
        }
      } else lengthLabel.classList.add('is-inactive');

      baseLabels.forEach((node, index) => {
        const hotspot = model.queryHotspot(index === 0 ? 'hotspot-prisma-label-base-front' : 'hotspot-prisma-label-base-back');
        node.classList.toggle('is-inactive', !labelsBaseText || !hotspot?.canvasPosition || !hotspot.facingCamera);
      });
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener('camera-change', scheduleDraw);
    model.addEventListener('load', scheduleDraw);
    window.addEventListener('resize', scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute('auto-rotate') && !rotateFrame) rotateFrame = requestAnimationFrame(rotateTick);
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ['auto-rotate'] });
    if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }


  // PENANDA DIMENSI LIMAS SEGIEMPAT — garis dan label terikat pada
  // rusuk/tinggi geometri GLB dan diproyeksikan ulang saat model diputar.
  function setLimasQuestionGuides(model, q) {
    if (!model || typeof model.updateHotspot !== 'function' ||
        typeof model.queryHotspot !== 'function') return false;

    const source = `${q.prompt || ''} ${q.explanation || ''}`;
    const read = (pattern) => {
      const match = source.match(pattern);
      return match ? match[1].replace(',', '.') : '';
    };
    const baseArea = read(/luas\s+alas\s*(?:limas)?\s*(?:adalah|=|:)?\s*(\d+(?:[.,]\d+)?)\s*cm(?:²|2)?/i);
    const baseSide = read(/(?:panjang\s+)?sisi\s+alas\s*(?:limas)?\s*(?:adalah|=|:)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const verticalHeight = read(/tinggi(?:\s+tegak(?:\s+lurus\s+alas)?)?(?:\s+limas)?\s*(?:adalah|=)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const slantHeight = read(/tinggi(?:\s+setiap)?\s+sisi\s+tegak\s*(?:adalah|=)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const lateralArea = read(/luas\s+selimut\s*(?:limas)?\s*(?:adalah|=|:)?\s*(\d+(?:[.,]\d+)?)\s*cm(?:²|2)?/i);

    const svg = model.querySelector('.question-limas-dimension-overlay');
    const groups = svg ? [...svg.querySelectorAll('.limas-dimension-group')] : [];
    if (!svg || groups.length !== 9) return false;

    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    const point = (x, y, z) => [c.x + x, c.y + y, c.z + z];
    const fmt = (v) => v.map(n => Number(n).toFixed(5)).join(' ');
    const baseY = c.y - hy;
    const apex = point(0, hy, 0);
    const vertices = [
      point(-hx, -hy, -hz), point(hx, -hy, -hz),
      point(hx, -hy, hz), point(-hx, -hy, hz)
    ];
    const centerBase = point(0, -hy, 0);
    const baseEdges = vertices.map((a, index) => {
      const b = vertices[(index + 1) % 4];
      const midpointX = (a[0] + b[0]) / 2 - c.x;
      const midpointZ = (a[2] + b[2]) / 2 - c.z;
      const magnitude = Math.hypot(midpointX, midpointZ) || 1;
      return {
        kind: 'base', a, b,
        // Normal horizontal mengarah keluar dari pusat alas agar garis
        // pada rusuk alas tetap terlihat dari sudut kamera tiga-perempat.
        normal: [midpointX / magnitude, 0.12, midpointZ / magnitude]
      };
    });
    const lateralEdges = vertices.map((vertex) => ({
      kind: 'side',
      a: apex, b: vertex,
      normal: [vertex[0] / (hx || 1), 0.8, vertex[2] / (hz || 1)]
    }));
    const faceAltitudes = vertices.map((vertex, index) => {
      const next = vertices[(index + 1) % 4];
      const midpoint = vertex.map((value, axis) => (value + next[axis]) / 2);
      return {
        kind: 'side',
        a: apex, b: midpoint,
        normal: [midpoint[0] / (hx || 1), 0.8, midpoint[2] / (hz || 1)]
      };
    });
    const heightEdge = {
      kind: 'height', a: apex, b: centerBase, normal: [0, 1, 0]
    };

    // C3: keliling alas + tinggi tegak. C4: sisi alas + tinggi sisi tegak.
    // C5: luas alas + luas selimut. Garis pada setiap unsur memakai warna labelnya.
    const isC3 = Boolean(verticalHeight);
    const isC4 = Boolean(baseSide || slantHeight);
    const isC5 = Boolean(lateralArea);
    const baseText = baseArea ? `Luas alas ${baseArea} cm²` :
      baseSide ? `Sisi alas ${baseSide} cm` : '';
    const secondText = isC3 && verticalHeight ? `Tinggi ${verticalHeight} cm` :
      isC4 && slantHeight ? `Tinggi sisi ${slantHeight} cm` :
      isC5 && lateralArea ? `Luas selimut ${lateralArea} cm²` : '';

    if (!baseText && !secondText) return false;

    const segments = [
      ...baseEdges,
      ...(isC4 ? faceAltitudes : lateralEdges),
      heightEdge
    ];
    const labels = [
      ...baseEdges.map((edge, index) => ({
        slot: `hotspot-limas-base-label-${index}`,
        text: baseText,
        position: edge.a.map((value, axis) => (value + edge.b[axis]) / 2),
        normal: edge.normal,
        className: 'base'
      })),
      ...vertices.map((vertex, index) => {
        const next = vertices[(index + 1) % 4];
        const midpoint = isC4
          ? vertex.map((value, axis) => (value + next[axis]) / 2)
          : apex.map((value, axis) => (value + vertex[axis]) / 2);
        return {
          slot: `hotspot-limas-side-label-${index}`,
          text: secondText,
          position: isC4
            ? apex.map((value, axis) => (value + midpoint[axis]) / 2)
            : midpoint,
          normal: [midpoint[0] / (hx || 1), 0.8, midpoint[2] / (hz || 1)],
          className: 'side'
        };
      }),
      {
        slot: 'hotspot-limas-height-label',
        text: secondText,
        position: apex.map((value, axis) => (value + centerBase[axis]) / 2),
        normal: [0, 1, 0],
        className: 'height'
      }
    ];

    labels.forEach((item) => {
      const node = model.querySelector(`[slot="${item.slot}"]`);
      if (!node) return;
      node.textContent = item.text;
      node.setAttribute('aria-label', item.text || 'Penanda ukuran limas');
      node.classList.toggle('is-inactive', !item.text);
      node.classList.toggle('is-cyan', item.className === 'base' && isC4);
      node.classList.toggle('is-pink', item.className === 'side' && isC4);
      model.updateHotspot({
        name: item.slot,
        position: fmt(item.position),
        normal: item.normal.join(' ')
      });
    });

    segments.forEach((segment, index) => {
      const prefix = `hotspot-limas-edge-${index}`;
      const normal = segment.normal.join(' ');
      model.updateHotspot({ name: `${prefix}-a`, position: fmt(segment.a), normal });
      model.updateHotspot({ name: `${prefix}-b`, position: fmt(segment.b), normal });
    });

    const baseCount = 4;
    const secondStart = 4;
    const heightIndex = 8;
    groups.forEach((group, index) => {
      const line = group.querySelector('.limas-dimension-line');
      if (line) {
        const color = index < 4
          ? (isC4 ? '#27a9df' : '#e94f9b')
          : index < 8
            ? (isC4 ? '#e94f9b' : '#27a9df')
            : '#e6ad2e';
        line.style.stroke = color;
        group.querySelectorAll('.limas-dimension-point-a,.limas-dimension-point-b')
          .forEach((dot) => { dot.style.stroke = color; });
      }
    });

    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      segments.forEach((segment, index) => {
        const prefix = `hotspot-limas-edge-${index}`;
        const a = model.queryHotspot(`${prefix}-a`);
        const b = model.queryHotspot(`${prefix}-b`);
        const visible = Boolean(a?.canvasPosition && b?.canvasPosition &&
          a.facingCamera && b.facingCamera);
        const group = groups[index];
        const activeSegment = index < 4 || (index < 8 && !isC3) || (index === 8 && isC3);
        group.classList.toggle('is-inactive', !visible || !activeSegment);
        if (!visible || !activeSegment) return;
        const [halo, line, dotA, dotB] = [
          group.querySelector('.limas-dimension-halo'),
          group.querySelector('.limas-dimension-line'),
          group.querySelector('.limas-dimension-point-a'),
          group.querySelector('.limas-dimension-point-b')
        ];
        [halo, line].forEach((node) => {
          node.setAttribute('x1', a.canvasPosition.x.toFixed(1));
          node.setAttribute('y1', a.canvasPosition.y.toFixed(1));
          node.setAttribute('x2', b.canvasPosition.x.toFixed(1));
          node.setAttribute('y2', b.canvasPosition.y.toFixed(1));
        });
        dotA.setAttribute('cx', a.canvasPosition.x.toFixed(1));
        dotA.setAttribute('cy', a.canvasPosition.y.toFixed(1));
        dotB.setAttribute('cx', b.canvasPosition.x.toFixed(1));
        dotB.setAttribute('cy', b.canvasPosition.y.toFixed(1));
      });

      // Tampilkan hanya satu label pada sisi yang sedang paling menghadap kamera.
      const selectVisibleLabel = (prefix, count, active) => {
        let selected = null;
        const candidates = Array.from({ length: count }, (_, index) => {
          const node = model.querySelector(`[slot="hotspot-limas-${prefix}-label-${index}"]`);
          const hotspot = model.queryHotspot(`hotspot-limas-${prefix}-label-${index}`);
          return { node, hotspot };
        }).filter((item) => item.node && item.node.textContent &&
          item.hotspot?.canvasPosition && item.hotspot.facingCamera);
        candidates.sort((a, b) =>
          (a.hotspot.canvasPosition.z ?? 1) - (b.hotspot.canvasPosition.z ?? 1));
        selected = candidates[0] || null;
        for (let index = 0; index < count; index++) {
          const node = model.querySelector(`[slot="hotspot-limas-${prefix}-label-${index}"]`);
          if (node) node.classList.toggle('is-inactive', !active || node !== selected?.node);
        }
        return selected;
      };
      selectVisibleLabel('base', 4, Boolean(baseText));
      selectVisibleLabel('side', 4, Boolean(secondText) && !isC3);
      const heightLabel = model.querySelector('[slot="hotspot-limas-height-label"]');
      const heightHotspot = model.queryHotspot('hotspot-limas-height-label');
      if (heightLabel) {
        const showHeight = Boolean(secondText) && isC3 &&
          heightHotspot?.canvasPosition && heightHotspot.facingCamera;
        heightLabel.classList.toggle('is-inactive', !showHeight);
      }
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener('camera-change', scheduleDraw);
    model.addEventListener('load', scheduleDraw);
    window.addEventListener('resize', scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute('auto-rotate') && !rotateFrame) {
        rotateFrame = requestAnimationFrame(rotateTick);
      }
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ['auto-rotate'] });
    if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }


  // PENANDA DIMENSI TABUNG — jari-jari pada lingkaran atas (biru)
  // dan tinggi pada sisi tabung (kuning). Garis diproyeksikan dari hotspot
  // sehingga tetap menempel ketika model diputar atau diperbesar.
  function setTabungQuestionGuides(model, q) {
    if (!model || typeof model.updateHotspot !== 'function' ||
        typeof model.queryHotspot !== 'function') return false;

    const source = `${q.prompt || ''} ${q.explanation || ''}`;
    const read = (pattern) => {
      const match = source.match(pattern);
      return match ? match[1].replace(',', '.') : '';
    };
    const radius = read(/jari-jari\s*(?:alas|tabung)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);
    const height = read(/tinggi(?:\s+tabung)?\s*(?:=|adalah)?\s*(\d+(?:[.,]\d+)?)\s*cm/i);

    // Soal konseptual Tabung (tanpa ukuran r dan t) tidak membutuhkan
    // hotspot/garis dimensi. Jangan memperbarui posisi hotspot pada kondisi ini:
    // pembaruan tersebut memunculkan titik biru di tengah bidang atas tabung.
    if (!radius && !height) {
      model.querySelectorAll('.question-tabung-guide-label').forEach((node) => {
        node.textContent = '';
        node.classList.add('is-inactive');
      });
      model.querySelectorAll('.question-tabung-guide-dot').forEach((node) => {
        node.hidden = true;
        node.style.display = 'none';
        node.style.opacity = '0';
      });
      model.querySelectorAll('.tabung-dimension-group').forEach((group) => {
        group.classList.add('is-inactive');
      });
      return true;
    }

    const svg = model.querySelector('.question-tabung-dimension-overlay');
    const groups = svg ? [...svg.querySelectorAll('.tabung-dimension-group')] : [];
    if (!svg || groups.length !== 2) return false;

    const center = model.getBoundingBoxCenter();
    const dimensions = model.getDimensions();
    const hx = dimensions.x / 2;
    const hy = dimensions.y / 2;
    const hz = dimensions.z / 2;
    const point = (x, y, z) => [center.x + x, center.y + y, center.z + z];
    const fmt = (values) => values.map(value => Number(value).toFixed(5)).join(' ');
    const directions = [
      [1, 0], [0, 1], [-1, 0], [0, -1]
    ];
    const radiusEdges = directions.map(([dx, dz], index) => {
      const a = point(0, hy, 0);
      const b = point(dx * hx, hy, dz * hz);
      return {
        a, b, normal: [dx, 0.65, dz],
        aName: `hotspot-tabung-radius-${index}-a`,
        bName: `hotspot-tabung-radius-${index}-b`,
        labelName: `hotspot-tabung-radius-${index}-label`,
        labelNode: model.querySelector(`[slot="hotspot-tabung-radius-${index}-label"]`)
      };
    });
    const heightEdge = {
      a: point(0, -hy, hz * 0.96),
      b: point(0, hy, hz * 0.96),
      normal: [0, 0, 1],
      aName: 'hotspot-tabung-height-a',
      bName: 'hotspot-tabung-height-b',
      labelName: 'hotspot-tabung-height-label',
      labelNode: model.querySelector('[slot="hotspot-tabung-height-label"]')
    };
    if (radiusEdges.some(edge => !edge.labelNode) || !heightEdge.labelNode) return false;

    const radiusText = radius ? `r = ${radius} cm` : '';
    const heightText = height ? `t = ${height} cm` : '';
    radiusEdges.forEach(edge => {
      const normal = edge.normal.join(' ');
      const midpoint = edge.a.map((value, axis) => (value + edge.b[axis]) / 2);
      model.updateHotspot({ name: edge.aName, position: fmt(edge.a), normal });
      model.updateHotspot({ name: edge.bName, position: fmt(edge.b), normal });
      model.updateHotspot({ name: edge.labelName, position: fmt(midpoint), normal });
      edge.labelNode.textContent = radiusText;
      edge.labelNode.setAttribute('aria-label', radiusText || 'Jari-jari tabung');
      edge.labelNode.classList.toggle('is-inactive', !radiusText);
    });
    const heightMidpoint = heightEdge.a.map((value, axis) => (value + heightEdge.b[axis]) / 2);
    model.updateHotspot({ name: heightEdge.aName, position: fmt(heightEdge.a), normal: heightEdge.normal.join(' ') });
    model.updateHotspot({ name: heightEdge.bName, position: fmt(heightEdge.b), normal: heightEdge.normal.join(' ') });
    model.updateHotspot({ name: heightEdge.labelName, position: fmt(heightMidpoint), normal: heightEdge.normal.join(' ') });
    heightEdge.labelNode.textContent = heightText;
    heightEdge.labelNode.setAttribute('aria-label', heightText || 'Tinggi tabung');
    heightEdge.labelNode.classList.toggle('is-inactive', !heightText);

    const drawGroup = (group, a, b) => {
      const [halo, line, dotA, dotB] = [
        group.querySelector('.tabung-dimension-halo'),
        group.querySelector('.tabung-dimension-line'),
        group.querySelector('.tabung-dimension-point-a'),
        group.querySelector('.tabung-dimension-point-b')
      ];
      [halo, line].forEach(node => {
        node.setAttribute('x1', a.canvasPosition.x.toFixed(1));
        node.setAttribute('y1', a.canvasPosition.y.toFixed(1));
        node.setAttribute('x2', b.canvasPosition.x.toFixed(1));
        node.setAttribute('y2', b.canvasPosition.y.toFixed(1));
      });
      dotA.setAttribute('cx', a.canvasPosition.x.toFixed(1));
      dotA.setAttribute('cy', a.canvasPosition.y.toFixed(1));
      dotB.setAttribute('cx', b.canvasPosition.x.toFixed(1));
      dotB.setAttribute('cy', b.canvasPosition.y.toFixed(1));
    };

    const draw = () => {
      if (!model.isConnected || !model.loaded) return;
      const radiusCandidates = radiusEdges.map(edge => ({
        edge,
        a: model.queryHotspot(edge.aName),
        b: model.queryHotspot(edge.bName),
        label: model.queryHotspot(edge.labelName)
      })).filter(item => item.a?.canvasPosition && item.b?.canvasPosition &&
        item.label?.canvasPosition && item.a.facingCamera && item.b.facingCamera &&
        item.label.facingCamera);
      radiusCandidates.sort((a, b) =>
        (a.label.canvasPosition.z ?? 1) - (b.label.canvasPosition.z ?? 1));
      const selectedRadius = radiusCandidates[0];
      radiusEdges.forEach(edge => edge.labelNode.classList.add('is-inactive'));
      groups[0].classList.toggle('is-inactive', !radiusText || !selectedRadius);
      if (selectedRadius) {
        selectedRadius.edge.labelNode.classList.remove('is-inactive');
        drawGroup(groups[0], selectedRadius.a, selectedRadius.b);
      }

      const a = model.queryHotspot(heightEdge.aName);
      const b = model.queryHotspot(heightEdge.bName);
      const label = model.queryHotspot(heightEdge.labelName);
      const visibleHeight = Boolean(heightText && a?.canvasPosition && b?.canvasPosition &&
        label?.canvasPosition && a.facingCamera && b.facingCamera && label.facingCamera);
      groups[1].classList.toggle('is-inactive', !visibleHeight);
      heightEdge.labelNode.classList.toggle('is-inactive', !visibleHeight);
      if (visibleHeight) drawGroup(groups[1], a, b);
    };

    let frame = 0;
    const scheduleDraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; draw(); });
    };
    model.addEventListener('camera-change', scheduleDraw);
    model.addEventListener('load', scheduleDraw);
    window.addEventListener('resize', scheduleDraw, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(scheduleDraw);
      observer.observe(model);
    }
    scheduleDraw();

    let rotateFrame = 0;
    const rotateTick = () => {
      if (!model.isConnected) { rotateFrame = 0; return; }
      draw();
      if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
      else rotateFrame = 0;
    };
    const watchRotation = new MutationObserver(() => {
      if (model.hasAttribute('auto-rotate') && !rotateFrame) {
        rotateFrame = requestAnimationFrame(rotateTick);
      }
    });
    watchRotation.observe(model, { attributes: true, attributeFilter: ['auto-rotate'] });
    if (model.hasAttribute('auto-rotate')) rotateFrame = requestAnimationFrame(rotateTick);
    return true;
  }

  // Garis dimensi mengikuti proyeksi titik model, sehingga tetap menempel
  // pada geometri ketika siswa memutar atau memperbesar model 3D.
  function setQuestionDimensionGuides(model, q, labels, stage) {
    if (!model || !stage) return false;
    const measuredLabels = (labels || []).filter((label) => /\d+(?:[.,]\d+)?\s*cm/i.test(label));
    if (!measuredLabels.length) return false;

    const c = model.getBoundingBoxCenter();
    const d = model.getDimensions();
    const hx = d.x / 2, hy = d.y / 2, hz = d.z / 2;
    const p = (x, y, z) => [c.x + x, c.y + y, c.z + z];
    const sx = .961538;
    const X = hx * sx, Y = hy * sx, Z = hz * sx;
    const topic = q.topic;
    let segments = [];

    if (topic === "Kubus") {
      segments = [
        [p(X, -Y, Z), p(X, Y, Z)]
      ];
    } else if (topic === "Balok") {
      // Sumbu GLB Balok: X = panjang (p), Z = lebar (l), Y = tinggi (t).
      // Ketiga ukuran ditempatkan pada tiga rusuk yang bertemu di sudut
      // kanan-depan-atas agar ketiganya terlihat sebagai garis rusuk, bukan bidang.
      segments = [
        [p(-X, Y, Z), p(X, Y, Z)],       // p: rusuk panjang, arah X
        [p(X, Y, -Z), p(X, Y, Z)],       // l: rusuk lebar, arah Z
        [p(X, -Y, Z), p(X, Y, Z)]        // t: rusuk tinggi, arah Y
      ];
    } else if (topic === "Prisma Segitiga") {
      segments = [
        [p(-X, -Y, Z), p(X, -Y, Z)],
        [p(-X, -Y, Z), p(-X, Y, 0)],
        [p(-X, Y, 0), p(X, -Y, Z)]
      ];
    } else if (topic === "Limas Segiempat") {
      segments = [
        [p(0, -Y, 0), p(0, Y, 0)],
        [p(-X, -Y, Z), p(X, -Y, Z)],
        [p(0, Y, 0), p(X, -Y, Z)]
      ];
    } else if (topic === "Tabung") {
      segments = [
        [p(0, -Y, Z), p(X, -Y, 0)],
        [p(X, -Y, 0), p(X, Y, 0)],
        [p(-X, Y, 0), p(X, Y, 0)]
      ];
    } else if (topic === "Kerucut") {
      segments = [
        [p(0, -Y, 0), p(X, -Y, 0)],
        [p(0, -Y, 0), p(0, Y, 0)],
        [p(0, Y, 0), p(X, -Y, 0)]
      ];
    } else if (topic === "Bola") {
      segments = [
        [p(0, 0, 0), p(X, 0, 0)],
        [p(-X, 0, 0), p(X, 0, 0)]
      ];
    }

    segments = segments.slice(0, Math.min(measuredLabels.length, 3));
    if (!segments.length) return false;

    const anchorNodes = [...model.querySelectorAll(".question-dimension-anchor")];
    const svg = stage.querySelector(".question-dimension-overlay");
    const labelLayer = stage.querySelector(".question-dimension-label-layer");
    if (!svg || !labelLayer || anchorNodes.length < segments.length * 2) return false;

    // Untuk Balok, pasang setiap ujung garis sebagai hotspot 3D resmi.
    // queryHotspot() kemudian memberi koordinat layar yang konsisten saat diputar/zoom.
    if (topic === "Balok" && typeof model.updateHotspot === "function") {
      const normals = [[0, 1, 1], [1, 1, 0], [1, 0, 1]];
      segments.forEach((segment, index) => {
        [0, 1].forEach((end) => {
          const node = anchorNodes[index * 2 + end];
          const name = `hotspot-dim-${index * 2 + end}`;
          const pos = segment[end].map(value => Number(value).toFixed(4)).join(" ");
          model.updateHotspot({ name, position: pos, normal: normals[index].join(" ") });
          node.hidden = false;
        });
      });
    }

    // Sembunyikan callout lama agar tidak bertumpuk dengan garis dimensi.
    model.querySelectorAll(".question-model-hotspot").forEach((node) => { node.hidden = true; });

    const colors = topic === "Balok"
      ? ["#e94f9b", "#27a9df", "#e6ad2e"] // p = pink, l = biru, t = kuning
      : ["#e94f9b", "#e6ad2e", "#27a9df"];
    const lines = [];
    const labelNodes = [];
    segments.forEach((segment, index) => {
      const a = anchorNodes[index * 2];
      const b = anchorNodes[index * 2 + 1];
      a.hidden = false;
      b.hidden = false;
      a.setAttribute("data-position", segment[0].map(v => Number(v).toFixed(4)).join(" "));
      b.setAttribute("data-position", segment[1].map(v => Number(v).toFixed(4)).join(" "));
      a.setAttribute("data-normal", "0 1 0");
      b.setAttribute("data-normal", "0 1 0");

      const halo = document.createElementNS("http://www.w3.org/2000/svg", "line");
      halo.setAttribute("stroke", "rgba(255,255,255,.98)");
      halo.setAttribute("stroke-width", "8");
      halo.setAttribute("stroke-linecap", "round");
      halo.setAttribute("vector-effect", "non-scaling-stroke");
      svg.appendChild(halo);
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("stroke", colors[index]);
      line.setAttribute("stroke-width", "4.5");
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("vector-effect", "non-scaling-stroke");
      line.style.filter = "drop-shadow(0 1px 2px rgba(35,45,90,.25))";
      svg.appendChild(line);
      const pointA = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const pointB = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      [pointA, pointB].forEach(point => {
        point.setAttribute("r", "4.5");
        point.setAttribute("fill", "#fff");
        point.setAttribute("stroke", colors[index]);
        point.setAttribute("stroke-width", "2.5");
        svg.appendChild(point);
      });
      lines.push({ halo, line, pointA, pointB });

      const label = document.createElement("div");
      label.className = `question-dimension-label dimension-${index + 1}`;
      label.textContent = measuredLabels[index];
      label.style.setProperty("--dimension-color", colors[index]);
      labelLayer.appendChild(label);
      labelNodes.push(label);
    });

    const update = () => {
      if (!model.isConnected || !stage.isConnected) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      svg.setAttribute("width", rect.width);
      svg.setAttribute("height", rect.height);
      const modelRect = model.getBoundingClientRect();

      segments.forEach((_, index) => {
        let ax, ay, bx, by;
        if (topic === "Balok" && typeof model.queryHotspot === "function") {
          const aHotspot = model.queryHotspot(`hotspot-dim-${index * 2}`);
          const bHotspot = model.queryHotspot(`hotspot-dim-${index * 2 + 1}`);
          if (!aHotspot?.canvasPosition || !bHotspot?.canvasPosition ||
              !aHotspot.facingCamera || !bHotspot.facingCamera) {
            const group = lines[index];
            group.halo.style.opacity = group.line.style.opacity = "0";
            group.pointA.style.opacity = group.pointB.style.opacity = "0";
            labelNodes[index].style.opacity = "0";
            return;
          }
          ax = modelRect.left - rect.left + aHotspot.canvasPosition.x;
          ay = modelRect.top - rect.top + aHotspot.canvasPosition.y;
          bx = modelRect.left - rect.left + bHotspot.canvasPosition.x;
          by = modelRect.top - rect.top + bHotspot.canvasPosition.y;
        } else {
          const aRect = anchorNodes[index * 2].getBoundingClientRect();
          const bRect = anchorNodes[index * 2 + 1].getBoundingClientRect();
          ax = aRect.left + aRect.width / 2 - rect.left;
          ay = aRect.top + aRect.height / 2 - rect.top;
          bx = bRect.left + bRect.width / 2 - rect.left;
          by = bRect.top + bRect.height / 2 - rect.top;
        }
        const group = lines[index];
        [group.halo, group.line].forEach(line => {
          line.setAttribute("x1", ax.toFixed(1));
          line.setAttribute("y1", ay.toFixed(1));
          line.setAttribute("x2", bx.toFixed(1));
          line.setAttribute("y2", by.toFixed(1));
          line.style.opacity = "1";
        });
        [[group.pointA, ax, ay], [group.pointB, bx, by]].forEach(([point, x, y]) => {
          point.setAttribute("cx", x.toFixed(1));
          point.setAttribute("cy", y.toFixed(1));
          point.style.opacity = "1";
        });

        const label = labelNodes[index];
        const left = Math.max(8, Math.min(rect.width - label.offsetWidth - 8, (ax + bx) / 2 - label.offsetWidth / 2));
        const top = Math.max(8, Math.min(rect.height - label.offsetHeight - 8, (ay + by) / 2 - label.offsetHeight - 9));
        label.style.left = `${left}px`;
        label.style.top = `${top}px`;
        label.style.opacity = "1";
      });
    };

    model.addEventListener("camera-change", update);
    model.addEventListener("load", update);
    window.addEventListener("resize", update, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(update);
      observer.observe(stage);
    }
    requestAnimationFrame(() => requestAnimationFrame(update));
    // Auto-rotate models need continuous projection updates so the guides
    // remain attached to the moving edges.
    if (model.hasAttribute("auto-rotate")) {
      const tick = () => {
        if (!model.isConnected) return;
        update();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    return true;
  }

  function renderQuestion() {
    const q = questions[current];
    $("questionTopic").textContent = q.topic;
    $("questionCounter").textContent = `Soal ${current + 1} dari ${questions.length}`;
    $("questionLevel").textContent = `Level kognitif ${q.level}`;
    $("questionNumberBadge").textContent = String(current + 1).padStart(2, "0");
    $("questionText").innerHTML = formatExplanationFractions(q.prompt);
    const context = $("questionContext");
    if (context) {
      context.textContent = "";
      context.hidden = true;
    }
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
      const isCubeQuestion = q.topic === "Kubus" && !isNetQuestion;
      const camera = isNetQuestion ? "0deg 78deg 4.8m" : (isCubeQuestion ? "35deg 68deg 3.2m" : (q.topic === "Limas Segiempat" ? "38deg 62deg 2.45m" : (q.topic === "Bola" ? "0deg 75deg 2.75m" : "38deg 62deg 2.85m")));
      const topicArt = {
        "Kubus": "dekor_kubus_pastel_3d.png",
        "Balok": "dekor_balok_pastel_3d.png",
        "Prisma Segitiga": "dekor_prisma_pastel_3d.png",
        "Limas Segiempat": "dekor_limas_pastel_3d.png",
        "Tabung": "dekor_tabung_pastel_3d.png",
        "Kerucut": "dekor_kerucut_pastel_3d.png",
        "Bola": "dekor_bola_pastel_3d.png"
      };
      const annotations = getQuestionAnnotations(q);
      visual.innerHTML = `
        <div class="question-3d-stage ${isNetQuestion ? "is-net-question" : "is-solid-question"}">
          <div class="question-stage-heading">
            <span class="question-stage-label">${isNetQuestion ? "EKSPLORASI JARING-JARING" : "EKSPLORASI BANGUN RUANG"} 3D</span>
            <img class="question-stage-topic-art" src="assets/images/latihansoal/decorations/${topicArt[q.topic]}" alt="" aria-hidden="true" ${q.topic === "Limas Segiempat" ? 'onerror="this.onerror=null;this.src=\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 96 96%22%3E%3Cpath d=%22M48 8 10 72 86 72Z%22 fill=%22%23f7b6d2%22 stroke=%22%237c3aed%22 stroke-width=%224%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M48 8 48 84 10 72Z%22 fill=%22%23a5e8e1%22 stroke=%22%237c3aed%22 stroke-width=%223%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M48 8 86 72 48 84Z%22 fill=%22%23c4b5fd%22 stroke=%22%237c3aed%22 stroke-width=%223%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E\'"' : ""}>
          </div>
          <model-viewer class="question-model-viewer ${isCubeQuestion ? "is-cube-question" : ""} ${q.topic === "Balok" && !isNetQuestion ? "is-balok-question" : ""} ${q.topic === "Limas Segiempat" && !isNetQuestion ? "is-limas-question" : ""} ${q.topic === "Tabung" && !isNetQuestion ? "is-tabung-question" : ""} ${q.topic === "Kerucut" && !isNetQuestion ? "is-kerucut-question" : ""} ${q.topic === "Bola" && !isNetQuestion ? "is-bola-question" : ""}"
            src="assets/models/latihansoal/${modelFile}.glb"
            alt="${modelLabel}"
            camera-controls
            ${isCubeQuestion ? "" : "auto-rotate"}
            auto-rotate-delay="0"
            rotation-per-second="${isCubeQuestion ? "0deg" : "8deg"}"
            interaction-prompt="auto"
            interaction-prompt-style="basic"
            shadow-intensity="0.8"
            exposure="1.18"
            camera-orbit="${camera}"
            camera-target="auto auto auto"
            field-of-view="32deg"
            min-camera-orbit="auto auto 1.8m"
            max-camera-orbit="auto auto 9m"
            environment-image="neutral"
            loading="eager">
            ${isCubeQuestion ? `
              ${[
                { key: "pp", sx: 1, sz: 1 }, { key: "pn", sx: 1, sz: -1 },
                { key: "np", sx: -1, sz: 1 }, { key: "nn", sx: -1, sz: -1 }
              ].map(({key, sx, sz}) => `
                <button class="question-cube-guide-dot is-inactive" slot="hotspot-cube-${key}-a" data-position="0 0 0" data-normal="${sx} 0 ${sz}" tabindex="-1" aria-hidden="true"></button>
                <button class="question-cube-guide-dot is-inactive" slot="hotspot-cube-${key}-b" data-position="0 0 0" data-normal="${sx} 0 ${sz}" tabindex="-1" aria-hidden="true"></button>
                <button class="question-cube-guide-label is-inactive" slot="hotspot-cube-${key}-label" data-position="0 0 0" data-normal="${sx} 0 ${sz}" tabindex="-1" aria-label="Ukuran rusuk kubus"></button>
              `).join("")}
              <svg class="question-cube-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <line class="question-cube-dimension-halo"></line>
                <line class="question-cube-dimension-line"></line>
                <circle class="question-cube-dimension-point-a" r="5"></circle>
                <circle class="question-cube-dimension-point-b" r="5"></circle>
              </svg>
            ` : q.topic === "Balok" && !isNetQuestion ? `
              ${["p","l","t"].flatMap((axis) => Array.from({length:4}, (_, index) => `<button class="question-balok-guide-label is-inactive" slot="hotspot-balok-${axis}-${index}-label" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button>`)).join("")}
              ${["p","l","t"].flatMap((axis) => Array.from({length:4}, (_, index) => `<button class="question-balok-guide-dot" slot="hotspot-balok-${axis}-${index}-a" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button><button class="question-balok-guide-dot" slot="hotspot-balok-${axis}-${index}-b" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button>`)).join("")}
              <svg class="question-balok-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                ${[0,1,2].map((index) => `<g class="balok-dimension-group is-inactive"><line class="balok-dimension-halo"></line><line class="balok-dimension-line" style="stroke:${["#e94f9b","#27a9df","#e6ad2e"][index]}"></line><circle class="balok-dimension-point-a" style="stroke:${["#e94f9b","#27a9df","#e6ad2e"][index]}"></circle><circle class="balok-dimension-point-b" style="stroke:${["#e94f9b","#27a9df","#e6ad2e"][index]}"></circle></g>`).join("")}
              </svg>
            ` : q.topic === "Prisma Segitiga" && !isNetQuestion ? `
              <button class="question-prisma-guide-label base" slot="hotspot-prisma-label-base-front" data-position="0 0 0" data-normal="0 -1 0" tabindex="-1" aria-hidden="true"></button>
              <button class="question-prisma-guide-label base" slot="hotspot-prisma-label-base-back" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>
              <button class="question-prisma-guide-label length" slot="hotspot-prisma-label-length" data-position="0 0 0" data-normal="1 0 0" tabindex="-1" aria-hidden="true"></button>
              ${Array.from({length:18}, (_, index) => `<button class="question-prisma-guide-dot" slot="hotspot-prisma-edge-${Math.floor(index/2)}-${index%2===0?'a':'b'}" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <svg class="question-prisma-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                ${Array.from({length:9}, (_, index) => `<g class="prisma-dimension-group ${index < 6 ? 'base-edge' : 'length-edge'}"><line class="prisma-dimension-halo"></line><line class="prisma-dimension-line" style="stroke:${index < 6 ? '#e94f9b' : '#27a9df'}"></line><circle class="prisma-dimension-point-a" style="stroke:${index < 6 ? '#e94f9b' : '#27a9df'}"></circle><circle class="prisma-dimension-point-b" style="stroke:${index < 6 ? '#e94f9b' : '#27a9df'}"></circle></g>`).join("")}
              </svg>
            ` : q.topic === "Limas Segiempat" && !isNetQuestion ? `
              ${Array.from({length:4}, (_, index) => `<button class="question-prisma-guide-label base is-inactive" slot="hotspot-limas-base-label-${index}" data-position="0 0 0" data-normal="0 -1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              ${Array.from({length:4}, (_, index) => `<button class="question-prisma-guide-label length is-inactive" slot="hotspot-limas-side-label-${index}" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <button class="question-prisma-guide-label height is-inactive" slot="hotspot-limas-height-label" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>
              ${Array.from({length:9}, (_, index) => `<button class="question-prisma-guide-dot" slot="hotspot-limas-edge-${index}-a" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button><button class="question-prisma-guide-dot" slot="hotspot-limas-edge-${index}-b" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <svg class="question-limas-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                ${Array.from({length:9}, (_, index) => `<g class="limas-dimension-group ${index < 4 ? 'base-edge' : index < 8 ? 'side-edge' : 'height-edge'}"><line class="limas-dimension-halo"></line><line class="limas-dimension-line"></line><circle class="limas-dimension-point-a"></circle><circle class="limas-dimension-point-b"></circle></g>`).join("")}
              </svg>
            ` : q.topic === "Tabung" && !isNetQuestion ? `
              ${Array.from({length:4}, (_, index) => `<button class="question-tabung-guide-label radius is-inactive" slot="hotspot-tabung-radius-${index}-label" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <button class="question-tabung-guide-label height is-inactive" slot="hotspot-tabung-height-label" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>
              ${Array.from({length:4}, (_, index) => `<button class="question-tabung-guide-dot" slot="hotspot-tabung-radius-${index}-a" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button><button class="question-tabung-guide-dot" slot="hotspot-tabung-radius-${index}-b" data-position="0 0 0" data-normal="0 1 1" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <button class="question-tabung-guide-dot" slot="hotspot-tabung-height-a" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>
              <button class="question-tabung-guide-dot" slot="hotspot-tabung-height-b" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>
              <svg class="question-tabung-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <g class="tabung-dimension-group radius-edge"><line class="tabung-dimension-halo"></line><line class="tabung-dimension-line" style="stroke:#27a9df"></line><circle class="tabung-dimension-point-a" style="stroke:#27a9df"></circle><circle class="tabung-dimension-point-b" style="stroke:#27a9df"></circle></g>
                <g class="tabung-dimension-group height-edge"><line class="tabung-dimension-halo"></line><line class="tabung-dimension-line" style="stroke:#e6ad2e"></line><circle class="tabung-dimension-point-a" style="stroke:#e6ad2e"></circle><circle class="tabung-dimension-point-b" style="stroke:#e6ad2e"></circle></g>
              </svg>
            ` : q.topic === "Kerucut" && !isNetQuestion ? `
              ${["radius","height","slant","apex","base","surface"].map((key) => `<button class="question-kerucut-guide-label ${key} is-inactive" slot="hotspot-kerucut-${key}-label" data-position="0 0 0" data-normal="0 -1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              ${["radius","height","slant"].map((key) => `<button class="question-kerucut-guide-dot" slot="hotspot-kerucut-${key}-a" data-position="0 0 0" data-normal="0 -1 0" tabindex="-1" aria-hidden="true"></button><button class="question-kerucut-guide-dot" slot="hotspot-kerucut-${key}-b" data-position="0 0 0" data-normal="0 -1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <svg class="question-kerucut-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <g class="kerucut-dimension-group radius-edge is-inactive"><line class="kerucut-dimension-halo"></line><line class="kerucut-dimension-line" style="stroke:#27a9df"></line><circle class="kerucut-dimension-point-a" style="stroke:#27a9df"></circle><circle class="kerucut-dimension-point-b" style="stroke:#27a9df"></circle></g>
                <g class="kerucut-dimension-group height-edge is-inactive"><line class="kerucut-dimension-halo"></line><line class="kerucut-dimension-line" style="stroke:#e6ad2e"></line><circle class="kerucut-dimension-point-a" style="stroke:#e6ad2e"></circle><circle class="kerucut-dimension-point-b" style="stroke:#e6ad2e"></circle></g>
                <g class="kerucut-dimension-group slant-edge is-inactive"><line class="kerucut-dimension-halo"></line><line class="kerucut-dimension-line" style="stroke:#e94f9b"></line><circle class="kerucut-dimension-point-a" style="stroke:#e94f9b"></circle><circle class="kerucut-dimension-point-b" style="stroke:#e94f9b"></circle></g>
              </svg>
            ` : q.topic === "Bola" && !isNetQuestion ? `
              ${["diameter","radius","center","surface"].map((key) => `<button class="question-bola-guide-label ${key} is-inactive" slot="hotspot-bola-${key}-label" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>`).join("")}
              ${["diameter","radius"].map((key) => `<button class="question-bola-guide-dot" slot="hotspot-bola-${key}-a" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button><button class="question-bola-guide-dot" slot="hotspot-bola-${key}-b" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>`).join("")}
              <button class="question-bola-guide-dot" slot="hotspot-bola-center-point" data-position="0 0 0" data-normal="0 0 1" tabindex="-1" aria-hidden="true"></button>
              <svg class="question-bola-dimension-overlay" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <g class="bola-dimension-group diameter-edge is-inactive"><line class="bola-dimension-halo"></line><line class="bola-dimension-line" style="stroke:#e94f9b"></line><circle class="bola-dimension-point-a" style="stroke:#e94f9b"></circle><circle class="bola-dimension-point-b" style="stroke:#e94f9b"></circle></g>
                <g class="bola-dimension-group radius-edge is-inactive"><line class="bola-dimension-halo"></line><line class="bola-dimension-line" style="stroke:#27a9df"></line><circle class="bola-dimension-point-a" style="stroke:#27a9df"></circle><circle class="bola-dimension-point-b" style="stroke:#27a9df"></circle></g>
                <circle class="bola-center-point" r="5"></circle>
              </svg>
            ` : `
              ${[0,1,2].map((index) => `<button class="question-model-hotspot hotspot-${index + 1}" slot="hotspot-${index}" data-position="0 0 0" data-normal="0 1 0" aria-label="Penanda bagian bangun ruang"><span class="hotspot-dot" aria-hidden="true"></span><span class="hotspot-label"></span></button>`).join("")}
              ${Array.from({length:6}, (_, index) => `<button class="question-dimension-anchor" slot="hotspot-dim-${index}" data-position="0 0 0" data-normal="0 1 0" tabindex="-1" aria-hidden="true"></button>`).join("")}
            `}
          </model-viewer>
          ${isCubeQuestion || (q.topic === "Balok" && !isNetQuestion) || (q.topic === "Kerucut" && !isNetQuestion) || (q.topic === "Bola" && !isNetQuestion) ? "" : `<svg class="question-dimension-overlay" aria-hidden="true"></svg><div class="question-dimension-label-layer" aria-hidden="true"></div>`}
          <div class="question-stage-caption">Geser objek untuk memutar · Scroll untuk memperbesar atau memperkecil</div>
          <nav class="question-stage-actions" aria-label="Navigasi model 3D">
            <button class="question-control-btn is-pause" type="button" data-question-3d="rotate" aria-pressed="true" aria-label="Jeda rotasi otomatis">
              <img src="assets/images/latihansoal/icons/04_jeda.png" alt="" aria-hidden="true">
              <span>Jeda</span>
            </button>
            <button class="question-control-btn" type="button" data-question-3d="zoom-in" aria-label="Perbesar model">
              <img src="assets/images/latihansoal/icons/05_perbesar.png" alt="" aria-hidden="true">
              <span>Perbesar</span>
            </button>
            <button class="question-control-btn" type="button" data-question-3d="zoom-out" aria-label="Perkecil model">
              <img src="assets/images/latihansoal/icons/06_perkecil.png" alt="" aria-hidden="true">
              <span>Perkecil</span>
            </button>
            <button class="question-control-btn" type="button" data-question-3d="reset" aria-label="Reset tampilan model">
              <img src="assets/images/latihansoal/icons/07_reset.png" alt="" aria-hidden="true">
              <span>Reset</span>
            </button>
          </nav>
        </div>`;
      const model = visual.querySelector("model-viewer");
      const rotateButton = visual.querySelector('[data-question-3d="rotate"]');
      if (!isNetQuestion) {
        const applyBalokPastelMaterials = () => {
          if (q.topic !== "Balok" || !model.model || !Array.isArray(model.model.materials)) return;
          const materials = model.model.materials;
          // Warn-free fallback: only recolor when the GLB has independently
          // assigned face materials. A single shared material is left intact.
          if (materials.length < 3) return;
          const facePalette = [
            [1.00, 0.66, 0.80, 0.88], // pink
            [0.48, 0.86, 0.91, 0.88], // cyan
            [0.99, 0.82, 0.43, 0.88], // yellow
            [0.72, 0.91, 0.84, 0.82], // mint
            [0.75, 0.72, 0.96, 0.82], // lilac
            [0.65, 0.83, 0.98, 0.82]  // sky
          ];
          materials.forEach((material, index) => {
            const pbr = material.pbrMetallicRoughness;
            if (pbr && typeof pbr.setBaseColorFactor === "function") {
              pbr.setBaseColorFactor(facePalette[index % facePalette.length]);
              if (typeof pbr.setMetallicFactor === "function") pbr.setMetallicFactor(0);
              if (typeof pbr.setRoughnessFactor === "function") pbr.setRoughnessFactor(.72);
            }
          });
        };
        const applyTabungPastelMaterials = () => {
          if (q.topic !== "Tabung" || !model.model || !Array.isArray(model.model.materials)) return;
          // Warna bidang tabung diatur pada GLB; faktor putih mempertahankan
          // gradasi vertex-color pastel pink/lilac dan hanya merapikan kilapnya.
          model.model.materials.forEach((material) => {
            const pbr = material.pbrMetallicRoughness;
            if (pbr && typeof pbr.setBaseColorFactor === "function") {
              pbr.setBaseColorFactor([1, 1, 1, 0.96]);
              if (typeof pbr.setMetallicFactor === "function") pbr.setMetallicFactor(0);
              if (typeof pbr.setRoughnessFactor === "function") pbr.setRoughnessFactor(0.72);
            }
          });
        };
        const applyLimasPastelMaterials = () => {
          if (q.topic !== "Limas Segiempat" || !model.model || !Array.isArray(model.model.materials)) return;
          // GLB Limas memakai warna pastel per-vertex dan material BLEND.
          // Faktor alpha ini membuat bidangnya tembus pandang seperti Balok
          // tanpa menghapus variasi warna cyan/pink/kuning pada geometri.
          model.model.materials.forEach((material) => {
            const pbr = material.pbrMetallicRoughness;
            if (pbr && typeof pbr.setBaseColorFactor === "function") {
              pbr.setBaseColorFactor([1, 1, 1, 0.84]);
              if (typeof pbr.setMetallicFactor === "function") pbr.setMetallicFactor(0);
              if (typeof pbr.setRoughnessFactor === "function") pbr.setRoughnessFactor(0.72);
            }
          });
        };
        const applyModelGuides = () => {
          applyBalokPastelMaterials();
          applyLimasPastelMaterials();
          applyTabungPastelMaterials();
          if (isCubeQuestion) {
            setCubeQuestionDimensionGuide(model, q, annotations);
          } else if (q.topic === "Balok" && !isNetQuestion) {
            setBalokQuestionDimensionGuide(model, q, annotations);
          } else if (q.topic === "Prisma Segitiga" && !isNetQuestion) {
            setPrismaQuestionGuides(model, q);
          } else if (q.topic === "Limas Segiempat" && !isNetQuestion) {
            setLimasQuestionGuides(model, q);
          } else if (q.topic === "Tabung" && !isNetQuestion) {
            setTabungQuestionGuides(model, q);
          } else if (q.topic === "Kerucut" && !isNetQuestion) {
            setKerucutQuestionGuides(model, q);
          } else if (q.topic === "Bola" && !isNetQuestion) {
            setBolaQuestionGuides(model, q);
          } else {
            setQuestionHotspots(model, q, annotations);
            setQuestionDimensionGuides(model, q, annotations, visual.querySelector(".question-3d-stage"));
          }
        };
        model.addEventListener("load", applyModelGuides, { once: true });
        if (model.loaded) applyModelGuides();
      } else {
        model.querySelectorAll(".question-model-hotspot").forEach((hotspot) => hotspot.hidden = true);
      }
      let autoRotate = !isCubeQuestion;
      let zoom = isNetQuestion ? 4.8 : (isCubeQuestion ? 3.2 : (q.topic === "Kerucut" ? 2.65 : (q.topic === "Bola" ? 2.75 : 2.85)));
      if (isCubeQuestion) {
        rotateButton.querySelector("span").textContent = "Putar";
        rotateButton.classList.add("is-stopped");
        rotateButton.setAttribute("aria-label", "Putar model otomatis");
        rotateButton.setAttribute("aria-pressed", "false");
      }
      const updateOrbit = () => {
        model.cameraOrbit = `${isNetQuestion ? 0 : (isCubeQuestion ? 35 : (q.topic === "Kerucut" ? 28 : 38))}deg ${isNetQuestion ? 78 : (isCubeQuestion ? 68 : (q.topic === "Kerucut" ? 69 : 62))}deg ${zoom.toFixed(1)}m`;
      };
      rotateButton.addEventListener("click", () => {
        autoRotate = !autoRotate;
        if (autoRotate) model.setAttribute("auto-rotate", "");
        else model.removeAttribute("auto-rotate");
        rotateButton.querySelector("span").textContent = autoRotate ? "Jeda" : "Putar";
        rotateButton.classList.toggle("is-stopped", !autoRotate);
        rotateButton.setAttribute("aria-label", autoRotate ? "Jeda rotasi otomatis" : "Putar model otomatis");
        rotateButton.setAttribute("aria-pressed", String(autoRotate));
      });
      visual.querySelector('[data-question-3d="zoom-in"]').addEventListener("click", () => {
        zoom = Math.max(2, zoom - .4); updateOrbit();
      });
      visual.querySelector('[data-question-3d="zoom-out"]').addEventListener("click", () => {
        zoom = Math.min(9, zoom + .4); updateOrbit();
      });
      visual.querySelector('[data-question-3d="reset"]').addEventListener("click", () => {
        zoom = isNetQuestion ? 4.8 : (isCubeQuestion ? 3.2 : (q.topic === "Bola" ? 2.75 : 2.85));
        model.cameraOrbit = camera;
        model.cameraTarget = "auto auto auto";
        autoRotate = !isCubeQuestion;
        if (autoRotate) model.setAttribute("auto-rotate", "");
        else model.removeAttribute("auto-rotate");
        rotateButton.querySelector("span").textContent = autoRotate ? "Jeda" : "Putar";
        rotateButton.classList.toggle("is-stopped", !autoRotate);
        rotateButton.setAttribute("aria-label", autoRotate ? "Jeda rotasi otomatis" : "Putar model otomatis");
        rotateButton.setAttribute("aria-pressed", String(autoRotate));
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
    $("feedbackExplanation").innerHTML = formatExplanationFractions(
      `${q.explanation} Jawaban yang benar: ${q.choices[q.answer]}`
    );
    $("questionScoreHint").textContent = correct
      ? "Kamu mendapatkan 20 poin. Periksa kembali alasan jawabanmu."
      : "Tidak apa-apa. Gunakan pembahasan untuk memperbaiki pemahamanmu.";
    $("questionNext").disabled = false;
  }

  function finish() {
    workspace.hidden = true;
    resultPanel.hidden = false;

    const total = questions.length;
    const points = total ? Math.round((score / total) * 100) : 0;
    const topicsCompleted = [...new Set(questions.map((q) => q.topic))];
    const topicResults = topicsCompleted.map((topic) => {
      const items = questions.map((question, index) => ({ question, answer: answered[index] }))
        .filter((item) => item.question.topic === topic);
      const correctCount = items.filter((item) => item.answer?.correct).length;
      const incorrectItems = items.filter((item) => item.answer && !item.answer.correct);
      return {
        topic,
        score: items.length ? Math.round((correctCount / items.length) * 100) : 0,
        total: items.length,
        weakTopics: incorrectItems.length ? [topic] : [],
        weakIndicators: incorrectItems.map(({ question, answer }) => ({
          topic, indicator: question.indicator || answer.indicator || question.prompt,
          prompt: question.prompt, level: question.level,
        })),
      };
    });
    const weakTopics = [...new Set(topicResults.filter((item) => item.weakTopics.length).map((item) => item.topic))];
    const weakIndicators = topicResults.flatMap((item) => item.weakIndicators);

    window.recordLearningProgress?.("latihan", "latihan", null, {
      score: points,
      total,
      topics: topicsCompleted,
      topicResults,
      weakTopics,
      weakIndicators,
    });
    window.trackBangunRuangActivity?.("practice_completed", {
      title: "Latihan Soal",
      score: points,
      total,
    });

    const completedPlan = readSRLPlan();
    const goal = completedPlan?.srlPlanTarget || "";
    if (completedPlan && activePlanId && completedPlan.id === activePlanId &&
        completedPlan.activities?.includes("practice") &&
        (completedPlan.launchedActivities || []).includes("practice")) {
      window.BangunRuangSRL?.reportPracticeResult?.({
        planId: activePlanId,
        score: points,
        correctAnswers: score,
        totalQuestions: total,
        topics: topicsCompleted,
      });
    }

    const tiers = {
      high: {
        medal: "assets/images/latihansoal/icons/07_medali_emas.png",
        medalAlt: "Medali emas",
        headline: "Hebat! Kamu Berhasil!",
        title: "Luar Biasa! Pertahankan! 🏆",
        message: "Kamu sudah menunjukkan pemahaman yang sangat baik. Sekarang, tantang dirimu dengan soal yang lebih menantang atau lanjutkan ke materi berikutnya.",
        adviceHeading: "Saatnya Naik ke Tantangan Berikutnya",
        adviceIntro: "Hasilmu menunjukkan bahwa sebagian besar konsep sudah kamu kuasai.",
        advice: [
          "Baca pembahasan untuk memastikan alasan setiap jawaban sudah tepat.",
          "Coba latihan dengan tingkat kesulitan lebih tinggi.",
          "Lanjutkan belajar ke bangun ruang berikutnya."
        ],
        note: "Kamu boleh memilih tantangan berikutnya sesuai tujuan belajarmu."
      },
      medium: {
        medal: "assets/images/latihansoal/icons/08_medali_perak.png",
        medalAlt: "Medali perak",
        headline: "Bagus! Terus Tingkatkan!",
        title: "Sedikit Lagi, Kamu Pasti Bisa! ⭐",
        message: "Kamu sudah memahami beberapa konsep. Mari periksa soal yang belum tepat agar bagian yang masih membingungkan menjadi lebih jelas.",
        adviceHeading: "Perkuat Bagian yang Belum Tepat",
        adviceIntro: "Mulailah dari pembahasan soal yang salah, lalu pelajari kembali konsep terkait.",
        advice: [
          "Buka pembahasan dan perhatikan alasan jawaban yang benar.",
          "Pelajari kembali konsep yang muncul pada daftar kesalahanmu.",
          "Coba latihan lagi setelah kamu merasa lebih siap."
        ],
        note: "Tidak perlu mengulang semua materi. Fokuslah pada konsep yang belum kamu kuasai."
      },
      low: {
        medal: "assets/images/latihansoal/icons/09_medali_perunggu.png",
        medalAlt: "Medali perunggu",
        headline: "Tetap Semangat! Kamu Hebat Sudah Mencoba!",
        title: "Jangan Menyerah, Yuk Belajar Bertahap! 🌻",
        message: "Hasil ini menunjukkan bahwa kamu masih membutuhkan waktu untuk memahami beberapa konsep. Tidak apa-apa. Kita bisa mempelajarinya satu per satu.",
        adviceHeading: "Mulai Kembali dari Konsep Dasar",
        adviceIntro: "Belajar secara bertahap akan membantumu membangun pemahaman yang lebih kuat.",
        advice: [
          "Baca kembali materi pada topik yang sedang dipelajari.",
          "Tonton video atau amati model 3D untuk membantu memahami bentuk dan unsur bangun ruang.",
          "Gunakan pembahasan sebagai contoh, lalu coba latihan kembali."
        ],
        note: "Nilai ini bukan akhir dari proses belajarmu. Kamu tetap bisa berkembang melalui latihan."
      },
    };

    const tierKey = points >= 80 ? "high" : points >= 60 ? "medium" : "low";
    const tier = tiers[tierKey];

    resultPanel.dataset.tier = tierKey;
    $("resultHeadline").textContent = tier.headline;
    $("resultScore").textContent = String(points);
    $("resultCorrectCount").textContent = `(${score} dari ${total} benar)`;
    $("resultMedal").src = tier.medal;
    $("resultMedal").alt = tier.medalAlt;
    $("resultScoreCard").dataset.tier = tierKey;
    $("resultMessageMedal").src = tier.medal;
    $("resultMessageTitle").textContent = tier.title;
    $("resultMessageText").textContent = tier.message;
    $("resultAdviceHeading").textContent = tier.adviceHeading;
    $("resultAdviceIntro").textContent = tier.adviceIntro;
    $("resultFeedbackNote").textContent = tier.note;

    const adviceList = $("resultAdviceList");
    adviceList.replaceChildren();
    tier.advice.forEach((advice, index) => {
      const item = document.createElement("article");
      item.className = "result-advice-item";
      const illustration = document.createElement("img");
      illustration.className = "result-advice-icon";
      illustration.src = [
        "assets/images/latihansoal/icons/01_buku_belajar.png",
        "assets/images/latihansoal/icons/02_video_pembelajaran.png",
        "assets/images/latihansoal/icons/03_daftar_periksa.png"
      ][index] || "assets/images/latihansoal/icons/10_catatan_belajar.png";
      illustration.alt = "";
      illustration.setAttribute("aria-hidden", "true");
      const number = document.createElement("span");
      number.className = "result-advice-number";
      number.textContent = String(index + 1);
      const copy = document.createElement("p");
      copy.textContent = advice;
      item.append(illustration, number, copy);
      adviceList.append(item);
    });

    const incorrectItems = answered.filter((item) => !item.correct);
    const focusAdvice = new Map();
    incorrectItems.forEach((item) => {
      const source = `${item.indicator || ""} ${item.prompt || ""} ${item.explanation || ""}`.toLocaleLowerCase("id");
      let focus = "Periksa kembali konsep pada soal ini";
      if (/jaring|lipat|bentang/.test(source)) focus = "Jaring-jaring dan hubungan bangun datar dengan bangun ruang";
      else if (/volume|isi ruang/.test(source)) focus = "Rumus dan perhitungan volume";
      else if (/luas|permukaan|selimut|alas/.test(source)) focus = "Luas permukaan dan bagian-bagian penyusunnya";
      else if (/sisi|rusuk|titik sudut|unsur|sifat/.test(source)) focus = "Sifat dan unsur-unsur bangun ruang";
      else if (/kerangka|kawat/.test(source)) focus = "Panjang kerangka bangun ruang";
      const key = `${item.topic}: ${focus}`;
      if (!focusAdvice.has(key)) focusAdvice.set(key, { topic: item.topic, focus, count: 0 });
      focusAdvice.get(key).count += 1;
    });

    const focusItems = [...focusAdvice.values()];
    if (focusItems.length) {
      const focusTitle = document.createElement("h4");
      focusTitle.className = "result-focus-title";
      focusTitle.textContent = "Bagian yang perlu kamu perhatikan";
      adviceList.append(focusTitle);
      focusItems.forEach((focus) => {
        const row = document.createElement("div");
        row.className = "result-focus-item";
        const topicIcon = document.createElement("img");
        topicIcon.className = "result-focus-icon";
        const topicKey = String(focus.topic || "").toLocaleLowerCase("id");
        const topicIconMap = [
          ["kubus", "dekor_kubus.png"],
          ["balok", "dekor_balok.png"],
          ["prisma", "dekor_prisma.png"],
          ["limas", "dekor_limas.png"],
          ["tabung", "dekor_tabung.png"],
          ["kerucut", "dekor_kerucut.png"],
          ["bola", "dekor_bola.png"]
        ];
        const topicIconFile = topicIconMap.find(([name]) => topicKey.includes(name))?.[1] || "08_kubus_warna.png";
        topicIcon.src = `assets/images/latihansoal/icons/${topicIconFile}`;
        topicIcon.alt = "";
        topicIcon.setAttribute("aria-hidden", "true");
        const strong = document.createElement("strong");
        strong.textContent = focus.topic;
        const detail = document.createElement("span");
        detail.textContent = `${focus.focus}${focus.count > 1 ? ` · ${focus.count} soal` : ""}`;
        row.append(topicIcon, strong, detail);
        adviceList.append(row);
      });
    }

    $("resultSummary").textContent =
      `${score} dari ${total} soal dijawab dengan benar.${goal ? ` Target belajarmu: “${goal}”.` : ""}`;

    $("resultReview").hidden = true;
    $("latihanReview").setAttribute("aria-expanded", "false");

    const attempts = Number(localStorage.getItem("br_latihan_attempts") || 0) + 1;
    localStorage.setItem("br_latihan_attempts", String(attempts));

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

  $("latihanBackToMaterial").addEventListener("click", () => {
    const materialNav = document.querySelector('[data-page="Materi"]');
    if (materialNav) materialNav.click();
  });

  $("latihanReview").addEventListener("click", () => {
    const box = $("resultReview");
    box.hidden = !box.hidden;
    $("latihanReview").setAttribute("aria-expanded", String(!box.hidden));
    if (!box.hidden) {
      box.replaceChildren();
      answered.forEach((item, i) => {
        const row = document.createElement("div");
        row.className = "review-item";
        const title = document.createElement("strong");
        title.textContent = `${i + 1}. ${item.topic} · ${item.level} — ${item.correct ? "Benar" : "Perlu dipelajari"}`;
        const text = document.createElement("p");
        text.innerHTML = formatExplanationFractions(
          `${item.prompt} Jawaban benar: ${item.correctText}. ${item.explanation}`
        );
        row.append(title, text);
        box.append(row);
      });
    }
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
