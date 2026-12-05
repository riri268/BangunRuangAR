/* BangunRuang Adventure — interaksi halaman Games saja */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "bangunruangAdventure.v1";

  const shapes = {
    kubus: {
      name: "Kubus", model: "assets/models/materi/kubus/kubus_materi_lavender.glb", netModel: "assets/models/latihansoal/jaring-kubus.glb",
      spatial: { title: "Kenali kubus dari sudut pandang berbeda", prompt: "Putar model 3D. Jika kamu melihat sisi atas dan sisi depan, bagaimana bentuk kedua sisi tersebut?", options: ["Keduanya berbentuk persegi dan sama besar", "Satu lingkaran dan satu persegi", "Keduanya berbentuk segitiga"], answer: 0, explain: "Setiap sisi kubus berbentuk persegi yang kongruen." },
      constructor: { title: "Bangun kubus dari unsur-unsurnya", prompt: "Pilih jumlah rusuk yang harus kamu siapkan untuk membentuk satu kubus.", options: ["8 rusuk", "12 rusuk", "6 rusuk"], answer: 1, explain: "Kubus memiliki 12 rusuk, 6 sisi, dan 8 titik sudut." },
      net: { title: "Detektif jaring-jaring kubus", prompt: "Jaring-jaring kubus harus tersusun dari berapa persegi yang sama besar?", options: ["4 persegi", "5 persegi", "6 persegi"], answer: 2, explain: "Enam persegi yang tersusun tepat dapat dilipat menjadi kubus." },
      architect: { title: "Rancang benda berbentuk kubus", prompt: "Kamu diminta merancang kotak hadiah dengan semua rusuk sama panjang. Bangun ruang apa yang paling sesuai?", options: ["Kubus", "Balok", "Tabung"], answer: 0, explain: "Kubus cocok karena seluruh rusuknya sama panjang dan semua sisinya persegi." }
    },
    balok: {
      name: "Balok", model: "assets/models/materi/balok/01_balok_utuh_pastel.glb", netModel: "assets/models/materi/balok/05_jaring_jaring_balok_pastel.glb",
      spatial: { title: "Amati pasangan sisi balok", prompt: "Putar model. Sisi depan dan sisi belakang balok yang berhadapan memiliki sifat ...", options: ["Sama bentuk dan sama ukuran", "Selalu berbentuk lingkaran", "Tidak memiliki ukuran yang sama"], answer: 0, explain: "Pada balok, tiga pasang sisi yang berhadapan kongruen." },
      constructor: { title: "Susun kerangka balok", prompt: "Berapa banyak titik sudut yang perlu kamu hubungkan untuk membentuk kerangka balok?", options: ["6 titik sudut", "8 titik sudut", "10 titik sudut"], answer: 1, explain: "Balok memiliki 8 titik sudut dan 12 rusuk." },
      net: { title: "Temukan jaring-jaring balok", prompt: "Jaring-jaring balok tersusun atas ...", options: ["6 persegi panjang (pasangan sisi berhadapan sama ukuran)", "2 lingkaran dan 1 persegi panjang", "1 persegi dan 4 segitiga"], answer: 0, explain: "Balok memiliki enam sisi berbentuk persegi panjang; sisi berhadapan sama ukuran." },
      architect: { title: "Rancang kotak penyimpanan", prompt: "Kamu merancang kotak sepatu yang memiliki panjang, lebar, dan tinggi berbeda. Pilih bentuk yang tepat.", options: ["Bola", "Balok", "Kerucut"], answer: 1, explain: "Kotak sepatu umumnya berbentuk balok." }
    },
    prisma: {
      name: "Prisma", model: "assets/models/materi/prisma/01_prisma_utuh_pastel.glb", netModel: "assets/models/materi/prisma/05_jaring_jaring_prisma_pastel.glb",
      spatial: { title: "Temukan dua alas prisma", prompt: "Amati model prisma segitiga. Bagaimana hubungan dua sisi alasnya?", options: ["Dua segitiga kongruen dan sejajar", "Dua lingkaran yang berpotongan", "Satu segitiga dan satu persegi"], answer: 0, explain: "Prisma segitiga mempunyai dua alas segitiga yang kongruen dan sejajar." },
      constructor: { title: "Bangun kerangka prisma segitiga", prompt: "Berapa titik sudut yang dimiliki prisma segitiga?", options: ["5 titik sudut", "6 titik sudut", "8 titik sudut"], answer: 1, explain: "Dua segitiga memiliki total enam titik sudut." },
      net: { title: "Bongkar jaring-jaring prisma", prompt: "Jaring-jaring prisma segitiga terdiri atas ...", options: ["2 segitiga dan 3 persegi panjang", "2 lingkaran dan 1 persegi panjang", "1 persegi dan 4 segitiga"], answer: 0, explain: "Dua alas segitiga dihubungkan oleh tiga sisi tegak berbentuk persegi panjang." },
      architect: { title: "Rancang atap kanopi", prompt: "Untuk membuat bentuk tenda dengan dua bidang ujung segitiga yang sejajar, bangun ruang yang dapat digunakan adalah ...", options: ["Prisma segitiga", "Bola", "Tabung"], answer: 0, explain: "Prisma segitiga memiliki dua alas segitiga kongruen dan sisi tegak persegi panjang." }
    },
    limas: {
      name: "Limas", model: "assets/models/materi/limas/01_limas_segiempat_utuh_pastel.glb", netModel: "assets/models/materi/limas/05_jaring_jaring_limas_segiempat_pastel.glb",
      spatial: { title: "Amati pertemuan sisi limas", prompt: "Perhatikan puncak limas segiempat. Ke arah mana sisi-sisi tegaknya bertemu?", options: ["Pada satu titik puncak", "Membentuk dua alas lingkaran", "Pada dua garis sejajar"], answer: 0, explain: "Empat sisi tegak berbentuk segitiga bertemu di satu titik puncak." },
      constructor: { title: "Rancang kerangka limas", prompt: "Limas segiempat memiliki berapa titik sudut?", options: ["4 titik sudut", "5 titik sudut", "8 titik sudut"], answer: 1, explain: "Limas segiempat memiliki empat titik sudut pada alas dan satu titik puncak." },
      net: { title: "Susun jaring-jaring limas", prompt: "Jaring-jaring limas segiempat tersusun dari ...", options: ["1 persegi dan 4 segitiga", "2 persegi dan 4 persegi panjang", "1 lingkaran dan 1 juring"], answer: 0, explain: "Satu persegi menjadi alas dan empat segitiga menjadi sisi tegak." },
      architect: { title: "Rancang atap menara", prompt: "Kamu ingin membuat atap menara dengan alas persegi dan empat sisi segitiga yang bertemu di puncak. Pilih bentuknya.", options: ["Limas segiempat", "Balok", "Tabung"], answer: 0, explain: "Limas segiempat memiliki alas persegi dan empat sisi tegak segitiga." }
    },
    tabung: {
      name: "Tabung", model: "assets/models/materi/tabung/tabung_materi_lavender.glb", netModel: "assets/models/materi/tabung/tabung_net_lengkap.glb",
      spatial: { title: "Amati permukaan tabung", prompt: "Putar model tabung. Selain dua sisi datar berbentuk lingkaran, tabung memiliki ...", options: ["Satu sisi lengkung", "Empat sisi segitiga", "Satu titik puncak"], answer: 0, explain: "Tabung memiliki dua sisi datar berbentuk lingkaran dan satu sisi lengkung." },
      constructor: { title: "Susun bagian tabung", prompt: "Bagian alas dan tutup tabung berbentuk ...", options: ["Persegi", "Lingkaran", "Segitiga"], answer: 1, explain: "Alas dan tutup tabung berupa dua lingkaran yang kongruen dan sejajar." },
      net: { title: "Detektif jaring-jaring tabung", prompt: "Jika selimut tabung dibuka, bentuknya menjadi ...", options: ["Persegi panjang", "Segitiga", "Lingkaran"], answer: 0, explain: "Selimut tabung jika dibentangkan berbentuk persegi panjang." },
      architect: { title: "Rancang wadah minum", prompt: "Kamu merancang wadah dengan alas dan tutup lingkaran serta sisi melengkung. Bangun ruang yang tepat adalah ...", options: ["Tabung", "Limas", "Kubus"], answer: 0, explain: "Tabung sesuai untuk wadah berbentuk silinder." }
    },
    kerucut: {
      name: "Kerucut", model: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb", netModel: "assets/models/materi/kerucut/07_jaring_jaring_kerucut_3d.glb",
      spatial: { title: "Amati bentuk kerucut", prompt: "Lihat model dari samping. Apa yang terjadi pada sisi lengkung kerucut?", options: ["Mengerucut menuju satu titik puncak", "Membentuk dua alas persegi", "Memiliki dua titik puncak"], answer: 0, explain: "Selimut kerucut melengkung dan bertemu pada satu titik puncak." },
      constructor: { title: "Kenali unsur kerucut", prompt: "Berapa titik puncak yang dimiliki kerucut?", options: ["Tidak ada", "Satu", "Dua"], answer: 1, explain: "Kerucut memiliki satu titik puncak dan satu alas berbentuk lingkaran." },
      net: { title: "Buka selimut kerucut", prompt: "Jika selimut kerucut dibuka menjadi bangun datar, bentuknya adalah ...", options: ["Juring lingkaran", "Persegi panjang", "Persegi"], answer: 0, explain: "Selimut kerucut jika dibentangkan membentuk juring lingkaran." },
      architect: { title: "Rancang topi pesta", prompt: "Untuk membuat topi pesta berbentuk runcing dengan alas lingkaran, pilih bangun ruang ...", options: ["Kerucut", "Balok", "Bola"], answer: 0, explain: "Topi pesta berbentuk kerucut." }
    },
    bola: {
      name: "Bola", model: "assets/models/materi/bola/bola_materi.glb", netModel: null,
      spatial: { title: "Amati bola dari segala arah", prompt: "Putar model bola. Apakah bentuk tampak luarnya berubah ketika dilihat dari arah berbeda?", options: ["Tetap tampak bulat", "Berubah menjadi persegi", "Memiliki sisi datar"], answer: 0, explain: "Bola memiliki permukaan lengkung yang sama dari berbagai arah pandang." },
      constructor: { title: "Kenali unsur bola", prompt: "Apakah bola memiliki titik sudut?", options: ["Memiliki 1 titik sudut", "Memiliki 2 titik sudut", "Tidak memiliki titik sudut"], answer: 2, explain: "Bola hanya memiliki satu sisi lengkung dan tidak memiliki rusuk maupun titik sudut." },
      net: { title: "Detektif jaring-jaring bola", prompt: "Apakah permukaan bola dapat dibentangkan menjadi satu jaring-jaring datar tanpa distorsi?", options: ["Ya, menjadi satu persegi", "Tidak, bola tidak memiliki jaring-jaring datar sederhana", "Ya, menjadi enam persegi"], answer: 1, explain: "Permukaan bola tidak dapat dibentangkan menjadi jaring-jaring datar sederhana tanpa perubahan bentuk." },
      architect: { title: "Rancang objek olahraga", prompt: "Kamu merancang objek yang dapat menggelinding ke berbagai arah dan seluruh permukaannya melengkung. Bentuk yang tepat adalah ...", options: ["Bola", "Prisma", "Limas"], answer: 0, explain: "Bola memiliki permukaan lengkung dan dapat menggelinding ke berbagai arah." }
    }
  };

  // Setiap soal pada prototipe ditampilkan dalam format empat opsi A–D.
  // Opsi D menjadi distraktor umum; bank soal bertingkat akan menggantinya
  // dengan distraktor konseptual yang lebih spesifik pada tahap berikutnya.
  Object.values(shapes).forEach(shape => {
    ["spatial", "constructor", "net", "architect"].forEach(mode => {
      const task = shape[mode];
      if (task && task.options.length === 3) task.options.push("Tidak ada jawaban yang tepat.");
    });
  });

  const modeMeta = {
    spatial: { name: "Spatial Explorer", label: "MODE 01 · AMATI", intro: "Jelajahi model 3D dari berbagai sudut. Putar bangun ruang dan kenali unsur-unsurnya sebelum menjawab tantangan." },
    constructor: { name: "Shape Constructor", label: "MODE 02 · SUSUN", intro: "Susun dan hubungkan komponen untuk memahami bagaimana unsur-unsur membentuk bangun ruang." },
    net: { name: "Net Detective", label: "MODE 03 · TEMUKAN", intro: "Buka pola jaring-jaring, amati bangun datarnya, dan buktikan bagaimana pola tersebut membentuk bangun ruang." },
    architect: { name: "Geometry Architect", label: "MODE 04 · RANCANG", intro: "Terapkan konsep geometri untuk merancang benda dan menyelesaikan tantangan kehidupan sehari-hari." }
  };

  const constructTargets = {
    kubus: { count: 12, unit: "rusuk" }, balok: { count: 12, unit: "rusuk" },
    prisma: { count: 9, unit: "rusuk" }, limas: { count: 8, unit: "rusuk" },
    tabung: { count: 2, unit: "rusuk lengkung" }, kerucut: { count: 1, unit: "rusuk lengkung" },
    bola: { count: 0, unit: "rusuk" }
  };
  const netPatternLabels = {
    kubus: ["6 persegi sama besar", "Bayangkan enam persegi dilipat hingga membentuk kubus."],
    balok: ["6 persegi panjang", "Perhatikan pasangan sisi berhadapan yang sama ukuran."],
    prisma: ["2 segitiga + 3 persegi panjang", "Dua segitiga menjadi alas dan tutup, tiga persegi panjang menjadi sisi tegak."],
    limas: ["1 persegi + 4 segitiga", "Persegi menjadi alas, empat segitiga bertemu pada satu puncak."],
    tabung: ["2 lingkaran + 1 persegi panjang", "Persegi panjang menjadi selimut, dua lingkaran menjadi alas dan tutup."],
    kerucut: ["1 lingkaran + 1 juring", "Lingkaran menjadi alas dan juring membentuk selimut kerucut."],
    bola: ["Tidak memiliki jaring-jaring datar sederhana", "Permukaan bola tidak dapat dibentangkan menjadi bidang datar tanpa distorsi."]
  };

  const defaultState = { goals: [], completed: {}, reflections: {}, history: [], selectedIsland: "kubus" };
  let state = loadState();
  let activeIsland = "kubus";
  let activeMode = "spatial";
  let hasAnsweredCorrectly = false;

  function loadState() {
    try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
    catch (_) { return { ...defaultState }; }
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (_) { /* penyimpanan lokal mungkin dinonaktifkan browser */ }
  }
  function starsFor(id) { return Math.min(3, (state.completed[id] || []).length); }
  function totalStars() { return Object.keys(shapes).reduce((sum, id) => sum + starsFor(id), 0); }
  function completedIslands() { return Object.keys(shapes).filter(id => starsFor(id) >= 3).length; }

  function updateDashboard() {
    const stars = totalStars();
    const islands = completedIslands();
    const total = Object.keys(shapes).length;
    const totalEl = $("#gamesTotalStars");
    if (totalEl) totalEl.textContent = `${stars} / 21`;
    const selectedName = shapes[state.selectedIsland]?.name || "Kubus";
    const selectedLabel = $("#gamesSelectedIsland");
    if (selectedLabel) selectedLabel.textContent = `Pulau terpilih: ${selectedName}`;
    $$("[data-island]").forEach(button => {
      const selected = button.dataset.island === state.selectedIsland;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    Object.keys(shapes).forEach(id => {
      const el = $(`[data-island-stars="${id}"]`);
      if (el) el.textContent = `⭐ ${starsFor(id)}/3`;
    });
    const count = $("#gamesIslandCount");
    const fill = $("#gamesProgressFill");
    const percent = $("#gamesProgressPercent");
    const text = $("#gamesProgressText");
    if (count) count.textContent = islands;
    if (fill) fill.style.width = `${Math.round(islands / total * 100)}%`;
    if (percent) percent.textContent = `${Math.round(islands / total * 100)}%`;
    if (text) text.textContent = islands === 0 ? "Mulai dari pulau pilihanmu!" : `${total - islands} pulau lagi untuk menuntaskan petualangan.`;
    const first = totalStars() >= 1;
    const star = totalStars() >= 10;
    const master = completedIslands() === 7;
    const badgeStates = { first, star, master };
    Object.entries(badgeStates).forEach(([badgeId, earned]) => {
      const badge = $(`[data-badge="${badgeId}"]`);
      if (!badge) return;
      const image = $("img", badge);
      const status = $(".games-badge-status", badge);
      badge.classList.toggle("is-earned", earned);
      badge.classList.toggle("is-locked", !earned);
      if (image) {
        image.src = earned ? image.dataset.openSrc : image.dataset.lockedSrc;
      }
      if (status) status.textContent = earned ? "Terbuka" : "Terkunci";
      const label = badge.querySelector("small")?.textContent || "Lencana";
      badge.setAttribute("aria-label", `Lencana ${label}, ${earned ? "terbuka" : "terkunci"}`);
    });

    const badgeHint = $("#gamesBadgeHint");
    if (badgeHint) {
      const earnedCount = Number(first) + Number(star) + Number(master);
      badgeHint.textContent = earnedCount === 3
        ? "Hebat! Semua medali berhasil kamu kumpulkan."
        : `${earnedCount} dari 3 medali terbuka. Lanjutkan misi untuk melengkapi koleksi!`;
    }
  }

  function syncGoals() {
    $$("[data-game-goal]").forEach(input => { input.checked = state.goals.includes(input.value); });
  }

  function selectIsland(islandId, shouldScroll = false) {
    if (!shapes[islandId]) return;
    activeIsland = islandId;
    state.selectedIsland = islandId;
    saveState();
    updateDashboard();
    if (shouldScroll) {
      $("#gamesModesPanel")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function openMission(islandId, modeId) {
    activeIsland = shapes[islandId] ? islandId : "kubus";
    activeMode = modeMeta[modeId] ? modeId : "spatial";
    state.selectedIsland = activeIsland;
    saveState();
    hasAnsweredCorrectly = false;
    const shape = shapes[activeIsland];
    const task = shape[activeMode];
    if (activeMode === "constructor") {
      const buildPrompts = {
        kubus: ["Rakit enam sisi kubus", "Pilih keenam sisi persegi yang diperlukan untuk membentuk kubus."],
        balok: ["Rakit enam sisi balok", "Pilih enam sisi balok: tiga pasang persegi panjang yang berhadapan."],
        prisma: ["Rakit prisma segitiga", "Pilih dua alas segitiga dan tiga sisi tegak untuk membentuk prisma segitiga."],
        limas: ["Rakit limas segiempat", "Pilih satu alas persegi dan empat sisi tegak berbentuk segitiga."],
        tabung: ["Rakit tabung", "Pilih alas, selimut lengkung, dan tutup tabung."],
        kerucut: ["Rakit kerucut", "Pilih alas lingkaran dan selimut kerucut."],
        bola: ["Jelajahi unsur bola", "Pilih pusat, jari-jari, diameter, dan permukaan lengkung bola."]
      };
      task.title = buildPrompts[activeIsland][0];
      task.prompt = buildPrompts[activeIsland][1];
    }
    const modal = $("#gamesModal");
    $("#gamesModalKicker").textContent = `${shape.name.toUpperCase()} · ${modeMeta[activeMode].name.toUpperCase()}`;
    $("#gamesModalTitle").textContent = `${modeMeta[activeMode].name} · ${shape.name}`;
    $("#gamesModalDescription").textContent = modeMeta[activeMode].intro;
    $("#gamesTaskLabel").textContent = modeMeta[activeMode].label;
    $("#gamesTaskTitle").textContent = task.title;
    $("#gamesTaskPrompt").textContent = task.prompt;
    $("#gamesTaskFeedback").textContent = "";
    $("#gamesTaskFeedback").className = "games-task-feedback";
    $("#gamesReflection").hidden = true;
    $("#gamesReflectionText").value = "";
    const viewer = $("#gamesModelViewer");
    const viewerWrap = $("#gamesModelWrap");
    viewerWrap?.classList.remove("is-cube-net-focus", "is-gift-box-focus");
    viewerWrap?.querySelector(".games-gift-box-visual")?.remove();
    viewerWrap?.querySelector(".cube-fold-stage")?.remove();
    viewer.style.display = "";
    viewer.setAttribute("src", shape.model);
    viewer.setAttribute("alt", `Model 3D ${shape.name}`);
    viewer.setAttribute("camera-orbit", "35deg 70deg 3.2m");
    const options = $("#gamesTaskOptions");
    const tools = $("#gamesActivityTools");
    options.replaceChildren();
    tools.replaceChildren();
    options.hidden = activeMode === "constructor";

    if (activeMode === "constructor") {
      const buildParts = {
        kubus: ["Sisi depan", "Sisi belakang", "Sisi kanan", "Sisi kiri", "Sisi atas", "Sisi bawah"],
        balok: ["Sisi depan", "Sisi belakang", "Sisi kanan", "Sisi kiri", "Sisi atas", "Sisi bawah"],
        prisma: ["Alas segitiga", "Tutup segitiga", "Sisi tegak 1", "Sisi tegak 2", "Sisi tegak 3"],
        limas: ["Alas persegi", "Sisi segitiga 1", "Sisi segitiga 2", "Sisi segitiga 3", "Sisi segitiga 4"],
        tabung: ["Alas lingkaran", "Selimut lengkung", "Tutup lingkaran"],
        kerucut: ["Alas lingkaran", "Selimut kerucut"],
        bola: ["Titik pusat", "Jari-jari", "Diameter", "Permukaan lengkung"]
      };
      const parts = buildParts[activeIsland];
      let selected = new Set();
      const isSphere = activeIsland === "bola";
      const isCube = activeIsland === "kubus";
      tools.innerHTML = `
        <section class="games-build-activity ${isCube ? "is-cube-build" : ""}">
          <div class="games-build-instruction">
            <strong>${isSphere ? "Jelajahi unsur bola" : `Rakit bagian ${shape.name}`}</strong>
            <span>${isCube ? "Pilih keenam bidang. Setiap pilihan akan menampilkan satu sisi pada model kubus 3D." : isSphere ? "Pilih setiap unsur untuk mengenali bagian penting bola." : "Pilih komponen satu per satu dan amati daftar komponen yang sudah terkumpul."}</span>
          </div>
          ${isCube ? `<div class="cube-assembly-stage"><div class="cube-assembly" data-cube-assembly aria-label="Kubus 3D yang dirakit"><i class="cube-assembly-face front" data-cube-face="0"></i><i class="cube-assembly-face back" data-cube-face="1"></i><i class="cube-assembly-face right" data-cube-face="2"></i><i class="cube-assembly-face left" data-cube-face="3"></i><i class="cube-assembly-face top" data-cube-face="4"></i><i class="cube-assembly-face bottom" data-cube-face="5"></i></div><small>Model kubus 3D akan terisi sesuai bidang yang kamu pilih.</small></div>` : `<div class="games-build-board ${isSphere ? "is-sphere" : ""}" data-build-board aria-live="polite"><div class="games-build-placed" data-build-assembled>${isSphere ? "MODEL BOLA" : "KOMPONEN TERPILIH"}</div></div>`}
          <div class="games-build-parts" role="group" aria-label="Pilih komponen ${shape.name}">
            ${parts.map((part, i) => `<button type="button" class="games-build-part" data-build-part="${i}" aria-pressed="false"><span class="games-build-part-number">${i+1}</span><span>${part}</span><span class="games-build-part-check">＋</span></button>`).join("")}
          </div>
          <div class="games-build-progress"><span data-build-count>0/${parts.length} bagian dipilih</span><div class="games-build-track"><i data-build-fill></i></div></div>
          <button type="button" class="games-primary-button games-build-check" data-build-check disabled>${isSphere ? "Selesai mengamati" : "Periksa hasil rakitanku"}</button>
        </section>`;
      const countEl = $(`[data-build-count]`, tools);
      const fillEl = $(`[data-build-fill]`, tools);
      const checkBtn = $(`[data-build-check]`, tools);
      const updateBuild = () => {
        countEl.textContent = `${selected.size}/${parts.length} bagian dipilih`;
        fillEl.style.width = `${selected.size / parts.length * 100}%`;
        checkBtn.disabled = selected.size !== parts.length;
        if (isCube) {
          $$(`[data-cube-face]`, tools).forEach(face => face.classList.toggle("is-placed", selected.has(Number(face.dataset.cubeFace))));
        } else {
          const board = $(`[data-build-assembled]`, tools);
          board.innerHTML = parts.filter((_, i) => selected.has(i)).map(part => `<span class="games-build-placed-chip">${part}</span>`).join("") || (isSphere ? "PILIH UNSUR BOLA" : "PILIH KOMPONEN");
          board.classList.toggle("is-complete", selected.size === parts.length);
        }
      };
      $$(`[data-build-part]`, tools).forEach(button => {
        button.addEventListener("click", () => {
          const index = Number(button.dataset.buildPart);
          if (selected.has(index)) selected.delete(index); else selected.add(index);
          button.classList.toggle("is-selected", selected.has(index));
          button.setAttribute("aria-pressed", String(selected.has(index)));
          $(".games-build-part-check", button).textContent = selected.has(index) ? "✓" : "＋";
          updateBuild();
        });
      });
      checkBtn.addEventListener("click", () => {
        if (selected.size === parts.length) markCorrect(isSphere
          ? "Hebat! Kamu sudah mengamati pusat, jari-jari, diameter, dan permukaan lengkung bola."
          : isCube ? "Hebat! Keenam bidang sudah membentuk seluruh sisi kubus. Perhatikan model 3D yang kini lengkap."
          : `Hebat! Kamu sudah mengidentifikasi seluruh ${parts.length} komponen penyusun ${shape.name}.`);
      });
      updateBuild();
    } else if (activeMode === "net") {
      const pattern = netPatternLabels[activeIsland];
      const isSphere = activeIsland === "bola";
      if (isSphere) {
        tools.innerHTML = `<section class="games-net-activity is-no-net"><div class="games-net-step-copy"><strong>Bola tidak memiliki jaring-jaring datar sederhana</strong><span>Putar model bola. Amati permukaan lengkungnya dari berbagai arah.</span></div><div class="games-net-step-actions"><button type="button" class="games-primary-button" data-net-observed>Saya sudah mengamati bola</button></div></section>`;
        $(`[data-net-observed]`, tools).addEventListener("click", () => markCorrect("Benar! Permukaan bola tidak dapat dibentangkan menjadi jaring-jaring datar sederhana tanpa distorsi."));
      } else if (activeIsland === "kubus") {
        let foldStep = 0;
        const stages = [
          { title: "Tahap 1 · Amati pola datar", copy: "Enam persegi tersusun sebagai jaring-jaring. Putar tampilan untuk melihat susunannya.", action: "Mulai lipat sisi →" },
          { title: "Tahap 2 · Lipat sisi tegak", copy: "Perhatikan empat bidang di sekeliling alas yang terangkat membentuk dinding kubus.", action: "Lipat bidang penutup →" },
          { title: "Tahap 3 · Tutup kubus", copy: "Bidang terakhir bergerak menutup bagian atas kubus.", action: "Lihat kubus utuh →" },
          { title: "Tahap 4 · Kubus utuh", copy: "Jaring-jaring kini membentuk kubus. Putar model untuk mengamati enam sisinya.", action: "Saya memahami prosesnya ✓" }
        ];
        tools.innerHTML = `<section class="games-net-activity cube-fold-activity">
          <div class="cube-fold-stage" data-cube-fold-stage="0">
            <div class="cube-fold-scene" aria-label="Animasi jaring-jaring kubus yang dapat dilipat">
              <div class="cube-net-face base">ALAS</div>
              <div class="cube-net-face flap-top">ATAS<div class="cube-net-face flap-back">BELAKANG</div></div>
              <div class="cube-net-face flap-bottom">BAWAH</div><div class="cube-net-face flap-left">KIRI</div>
              <div class="cube-net-face flap-right">KANAN</div>
            </div>
          </div>
          <div class="games-net-step-copy"><span class="cube-fold-step" data-cube-fold-number>TAHAP 1 DARI 4</span><strong data-cube-fold-title>${stages[0].title}</strong><span data-cube-fold-copy>${stages[0].copy}</span><div class="games-net-step-track"><i data-cube-fold-progress></i></div></div>
          <div class="games-net-pattern-summary"><b>${pattern[0]}</b><span>${pattern[1]}</span></div>
          <div class="games-net-step-actions"><button type="button" class="games-secondary-button" data-cube-fold-reset disabled>Ulangi</button><button type="button" class="games-primary-button" data-cube-fold-next>${stages[0].action}</button></div>
          <small class="cube-fold-note">Animasi ini merupakan visualisasi lipatan berbasis bidang 3D, bukan video atau pergantian model.</small>
        </section>`;
        const stageEl = $(`[data-cube-fold-stage]`, tools);
        // Jadikan animasi lipatan sebagai visual utama agar siswa dapat melihat bidang dengan jelas.
        if (viewerWrap && stageEl) {
          viewerWrap.classList.add("is-cube-net-focus");
          viewer.style.display = "none";
          viewerWrap.querySelector(".games-model-tip")?.setAttribute("hidden", "");
          viewerWrap.appendChild(stageEl);
        }
        const updateFold = () => {
          const isComplete = foldStep === 3;

          stageEl.dataset.cubeFoldStage = String(foldStep);
          $(`[data-cube-fold-number]`, tools).textContent = `TAHAP ${foldStep + 1} DARI 4`;
          $(`[data-cube-fold-title]`, tools).textContent = stages[foldStep].title;
          $(`[data-cube-fold-copy]`, tools).textContent = stages[foldStep].copy;
          $(`[data-cube-fold-progress]`, tools).style.width = `${(foldStep + 1) * 25}%`;
          $(`[data-cube-fold-reset]`, tools).disabled = foldStep === 0;
          $(`[data-cube-fold-next]`, tools).textContent = stages[foldStep].action;

          if (isComplete) {
            // Tahap 4 menampilkan model kubus utuh yang sudah digunakan
            // pada materi Kubus, bukan membiarkan jaring-jaring tetap terbuka.
            viewerWrap?.classList.remove("is-cube-net-focus");
            stageEl.style.display = "none";
            viewer.style.display = "block";
            viewer.setAttribute("src", shape.model);
            viewer.setAttribute("alt", "Model 3D kubus utuh hasil lipatan jaring-jaring");
            viewer.setAttribute("camera-orbit", "35deg 70deg 3.2m");
            viewer.setAttribute("camera-controls", "");
            viewer.setAttribute("auto-rotate", "");
          } else {
            // Tahap 1–3 tetap memakai animasi jaring-jaring yang sama.
            // Tombol Ulangi dari tahap 4 mengembalikan tampilan ke animasi awal.
            viewerWrap?.classList.add("is-cube-net-focus");
            viewer.style.display = "none";
            stageEl.style.display = "grid";
            viewer.removeAttribute("auto-rotate");
          }
        };
        $(`[data-cube-fold-next]`, tools).addEventListener("click", () => {
          if (foldStep < 3) { foldStep += 1; updateFold(); }
          else markCorrect("Bagus! Kamu telah melihat proses perubahan enam persegi menjadi sebuah kubus.");
        });
        $(`[data-cube-fold-reset]`, tools).addEventListener("click", () => { foldStep = 0; updateFold(); });
        updateFold();
      } else {
        // Untuk bangun ruang selain kubus, jangan menyebut tahap ini sebagai lipatan animasi
        // sebelum tersedia model bidang terpisah yang dapat dianimasikan.
        const stages = [
          ["Tahap 1 · Amati pola", "Putar model jaring-jaring dan kenali setiap bidang penyusunnya."],
          ["Tahap 2 · Identifikasi alas", "Tentukan bidang yang menjadi alas dan tutup bangun ruang."],
          ["Tahap 3 · Amati sisi tegak", "Perhatikan bentuk serta jumlah bidang sisi tegaknya."],
          ["Tahap 4 · Bandingkan model utuh", "Bandingkan pola jaring-jaring dengan bentuk bangun ruang utuh."]
        ];
        let step = 0;
        tools.innerHTML = `<section class="games-net-activity"><div class="games-net-step-copy"><span data-net-step-number>TAHAP 1 DARI 4</span><strong data-net-step-title>${stages[0][0]}</strong><span data-net-step-copy>${stages[0][1]}</span><div class="games-net-step-track"><i data-net-step-progress></i></div></div><div class="games-net-pattern-summary"><b>${pattern[0]}</b><span>${pattern[1]}</span></div><div class="games-net-step-actions"><button type="button" class="games-secondary-button" data-net-step-reset disabled>Ulangi</button><button type="button" class="games-primary-button" data-net-step-next>Lanjutkan pengamatan →</button></div><small class="cube-fold-note">Mode ini masih berupa eksplorasi bertahap. Animasi lipat 3D untuk bangun ini belum tersedia.</small></section>`;
        const update = () => {
          const net = step < 3;
          viewer.setAttribute("src", net ? shape.netModel : shape.model);
          viewer.setAttribute("alt", net ? `Model jaring-jaring ${shape.name}` : `Model utuh ${shape.name}`);
          $(`[data-net-step-number]`, tools).textContent = `TAHAP ${step + 1} DARI 4`;
          $(`[data-net-step-title]`, tools).textContent = stages[step][0];
          $(`[data-net-step-copy]`, tools).textContent = stages[step][1];
          $(`[data-net-step-progress]`, tools).style.width = `${(step + 1) * 25}%`;
          $(`[data-net-step-reset]`, tools).disabled = step === 0;
          $(`[data-net-step-next]`, tools).textContent = step === 3 ? "Saya memahami bentuknya ✓" : "Lanjutkan pengamatan →";
        };
        $(`[data-net-step-next]`, tools).addEventListener("click", () => { if (step < 3) { step++; update(); } else markCorrect(`Bagus! Kamu telah membandingkan jaring-jaring dan bentuk utuh ${shape.name}.`); });
        $(`[data-net-step-reset]`, tools).addEventListener("click", () => { step = 0; update(); });
        update();
      }
    } else if (activeMode === "architect") {
      tools.innerHTML = `<div class="games-architect-tip"><span>🎁</span><div><strong>Meja desain mini</strong><small>Amati kotak hadiah dari berbagai arah. Perhatikan bahwa panjang, lebar, dan tingginya sama.</small></div></div>`;
      if (activeIsland === "kubus" && viewerWrap) {
        // Gunakan aset GLB khusus Games: kotak hadiah berbentuk kubus,
        // bukan susunan bidang HTML/CSS yang mudah tampak terpisah.
        viewerWrap.classList.add("is-gift-box-focus");
        viewer.style.display = "block";
        viewer.setAttribute("src", "assets/models/games/kubus_kotak_hadiah.glb");
        viewer.setAttribute("alt", "Model 3D kotak hadiah berbentuk kubus dengan pita dan simpul");
        // Model GLB telah dinormalisasi ke orientasi Y-up dan dipusatkan.
        viewer.setAttribute("camera-orbit", "35deg 70deg 3.6m");
        viewer.setAttribute("camera-target", "0m 0m 0m");
        viewer.setAttribute("camera-controls", "");
        viewer.removeAttribute("auto-rotate");
        viewer.removeAttribute("auto-rotate-delay");
        viewer.removeAttribute("rotation-per-second");
        viewer.removeAttribute("loading");
        viewerWrap.querySelector(".games-model-tip")?.removeAttribute("hidden");
      }
    }

    task.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "games-task-option";
      const choiceBadge = document.createElement("span");
      choiceBadge.className = "games-choice-letter";
      choiceBadge.textContent = String.fromCharCode(65 + index);
      const choiceText = document.createElement("span");
      choiceText.className = "games-choice-text";
      choiceText.textContent = option;
      button.append(choiceBadge, choiceText);
      button.addEventListener("click", () => chooseAnswer(button, index, task));
      options.appendChild(button);
    });
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => $("#gamesModal .games-modal-close")?.focus(), 30);
  }

  function markCorrect(message) {
    hasAnsweredCorrectly = true;
    $$(".games-task-option").forEach(option => {
      option.disabled = true;
      if (option.dataset.correct === "true") option.classList.add("is-correct");
    });
    const feedback = $("#gamesTaskFeedback");
    feedback.textContent = message;
    feedback.className = "games-task-feedback success";
    $("#gamesReflection").hidden = false;
    $("#gamesReflectionText").focus({ preventScroll: true });
  }

  function chooseAnswer(button, index, task) {
    if (hasAnsweredCorrectly) return;
    if (index === task.answer) {
      button.dataset.correct = "true";
      markCorrect(`Hebat! ${task.explain}`);
    } else {
      button.classList.add("is-wrong");
      button.disabled = true;
      const feedback = $("#gamesTaskFeedback");
      feedback.textContent = "Belum tepat. Coba amati kembali model 3D dan pikirkan hubungan bentuknya, lalu pilih lagi.";
      feedback.className = "games-task-feedback retry";
    }
  }

  function closeModal() {
    const modal = $("#gamesModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const viewer = $("#gamesModelViewer");
    if (viewer) viewer.removeAttribute("src");
  }

  function completeMission() {
    if (!hasAnsweredCorrectly) return;
    const reflection = $("#gamesReflectionText").value.trim();
    if (!reflection) {
      $("#gamesReflectionText").focus();
      $("#gamesTaskFeedback").textContent = "Tuliskan refleksi singkat terlebih dahulu agar misi dapat diselesaikan.";
      $("#gamesTaskFeedback").className = "games-task-feedback retry";
      return;
    }
    const done = new Set(state.completed[activeIsland] || []);
    done.add(activeMode);
    state.completed[activeIsland] = [...done].slice(0, 4);
    state.reflections[`${activeIsland}-${activeMode}`] = reflection;
    // Simpan riwayat penyelesaian agar halaman Progres Belajar dapat
    // menampilkan aktivitas terbaru tanpa mengubah struktur misi lama.
    state.history = Array.isArray(state.history) ? state.history : [];
    state.history.unshift({
      island: activeIsland,
      mode: activeMode,
      completedAt: new Date().toISOString(),
      reflection
    });
    state.history = state.history.slice(0, 50);
    saveState();
    window.dispatchEvent(new CustomEvent("br:progress-updated"));
    updateDashboard();
    closeModal();
    const toast = $("#toast");
    if (toast) {
      toast.textContent = `Tantangan ${shapes[activeIsland].name} selesai! Progres pulaumu bertambah.`;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2400);
    }
  }

  function init() {
    const page = $("#gamesView");
    if (!page || page.dataset.gamesReady === "true") return;
    page.dataset.gamesReady = "true";
    syncGoals();
    updateDashboard();

    page.addEventListener("click", event => {
      const islandButton = event.target.closest("[data-island]");
      if (islandButton) {
        selectIsland(islandButton.dataset.island, true);
        return;
      }
      const modeButton = event.target.closest("[data-mode]");
      if (modeButton) {
        openMission(state.selectedIsland || "kubus", modeButton.dataset.mode);
      }
    });

    $("#gamesSaveGoals")?.addEventListener("click", () => {
      state.goals = $$("[data-game-goal]:checked").map(input => input.value);
      saveState();
      $("#gamesGoalStatus").textContent = state.goals.length ? "Target belajarmu berhasil disimpan! ✨" : "Pilih setidaknya satu target belajar.";
      syncGoals();
    });

    $("#gamesSaveReflection")?.addEventListener("click", completeMission);
    $("#gamesModal")?.addEventListener("click", event => {
      if (event.target.closest("[data-close-games]")) closeModal();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && $("#gamesModal")?.classList.contains("is-open")) closeModal();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.BangunRuangGames = { openMission, selectIsland, updateDashboard };
})();
