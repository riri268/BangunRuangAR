/* BangunRuang Adventure — interaksi halaman Games saja */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = "bangunruangAdventure.v1";

  const shapes = {
    kubus: {
      name: "Kubus", model: "assets/models/materi/kubus/kubus_materi_lavender.glb",
      spatial: { title: "Kenali kubus dari sudut pandang berbeda", prompt: "Putar model 3D. Jika kamu melihat sisi atas dan sisi depan, bagaimana bentuk kedua sisi tersebut?", options: ["Keduanya berbentuk persegi dan sama besar", "Satu lingkaran dan satu persegi", "Keduanya berbentuk segitiga"], answer: 0, explain: "Setiap sisi kubus berbentuk persegi yang kongruen." },
      constructor: { title: "Bangun kubus dari unsur-unsurnya", prompt: "Pilih jumlah rusuk yang harus kamu siapkan untuk membentuk satu kubus.", options: ["8 rusuk", "12 rusuk", "6 rusuk"], answer: 1, explain: "Kubus memiliki 12 rusuk, 6 sisi, dan 8 titik sudut." },
      net: { title: "Detektif jaring-jaring kubus", prompt: "Jaring-jaring kubus harus tersusun dari berapa persegi yang sama besar?", options: ["4 persegi", "5 persegi", "6 persegi"], answer: 2, explain: "Enam persegi yang tersusun tepat dapat dilipat menjadi kubus." },
      architect: { title: "Rancang benda berbentuk kubus", prompt: "Kamu diminta merancang kotak hadiah dengan semua rusuk sama panjang. Bangun ruang apa yang paling sesuai?", options: ["Kubus", "Balok", "Tabung"], answer: 0, explain: "Kubus cocok karena seluruh rusuknya sama panjang dan semua sisinya persegi." }
    },
    balok: {
      name: "Balok", model: "assets/models/materi/balok/01_balok_utuh_pastel.glb",
      spatial: { title: "Amati pasangan sisi balok", prompt: "Putar model. Sisi depan dan sisi belakang balok yang berhadapan memiliki sifat ...", options: ["Sama bentuk dan sama ukuran", "Selalu berbentuk lingkaran", "Tidak memiliki ukuran yang sama"], answer: 0, explain: "Pada balok, tiga pasang sisi yang berhadapan kongruen." },
      constructor: { title: "Susun kerangka balok", prompt: "Berapa banyak titik sudut yang perlu kamu hubungkan untuk membentuk kerangka balok?", options: ["6 titik sudut", "8 titik sudut", "10 titik sudut"], answer: 1, explain: "Balok memiliki 8 titik sudut dan 12 rusuk." },
      net: { title: "Temukan jaring-jaring balok", prompt: "Jaring-jaring balok tersusun atas ...", options: ["6 persegi panjang (pasangan sisi berhadapan sama ukuran)", "2 lingkaran dan 1 persegi panjang", "1 persegi dan 4 segitiga"], answer: 0, explain: "Balok memiliki enam sisi berbentuk persegi panjang; sisi berhadapan sama ukuran." },
      architect: { title: "Rancang kotak penyimpanan", prompt: "Kamu merancang kotak sepatu yang memiliki panjang, lebar, dan tinggi berbeda. Pilih bentuk yang tepat.", options: ["Bola", "Balok", "Kerucut"], answer: 1, explain: "Kotak sepatu umumnya berbentuk balok." }
    },
    prisma: {
      name: "Prisma", model: "assets/models/materi/prisma/01_prisma_utuh_pastel.glb",
      spatial: { title: "Temukan dua alas prisma", prompt: "Amati model prisma segitiga. Bagaimana hubungan dua sisi alasnya?", options: ["Dua segitiga kongruen dan sejajar", "Dua lingkaran yang berpotongan", "Satu segitiga dan satu persegi"], answer: 0, explain: "Prisma segitiga mempunyai dua alas segitiga yang kongruen dan sejajar." },
      constructor: { title: "Bangun kerangka prisma segitiga", prompt: "Berapa titik sudut yang dimiliki prisma segitiga?", options: ["5 titik sudut", "6 titik sudut", "8 titik sudut"], answer: 1, explain: "Dua segitiga memiliki total enam titik sudut." },
      net: { title: "Bongkar jaring-jaring prisma", prompt: "Jaring-jaring prisma segitiga terdiri atas ...", options: ["2 segitiga dan 3 persegi panjang", "2 lingkaran dan 1 persegi panjang", "1 persegi dan 4 segitiga"], answer: 0, explain: "Dua alas segitiga dihubungkan oleh tiga sisi tegak berbentuk persegi panjang." },
      architect: { title: "Rancang atap kanopi", prompt: "Untuk membuat bentuk tenda dengan dua bidang ujung segitiga yang sejajar, bangun ruang yang dapat digunakan adalah ...", options: ["Prisma segitiga", "Bola", "Tabung"], answer: 0, explain: "Prisma segitiga memiliki dua alas segitiga kongruen dan sisi tegak persegi panjang." }
    },
    limas: {
      name: "Limas", model: "assets/models/materi/limas/01_limas_segiempat_utuh_pastel.glb",
      spatial: { title: "Amati pertemuan sisi limas", prompt: "Perhatikan puncak limas segiempat. Ke arah mana sisi-sisi tegaknya bertemu?", options: ["Pada satu titik puncak", "Membentuk dua alas lingkaran", "Pada dua garis sejajar"], answer: 0, explain: "Empat sisi tegak berbentuk segitiga bertemu di satu titik puncak." },
      constructor: { title: "Rancang kerangka limas", prompt: "Limas segiempat memiliki berapa titik sudut?", options: ["4 titik sudut", "5 titik sudut", "8 titik sudut"], answer: 1, explain: "Limas segiempat memiliki empat titik sudut pada alas dan satu titik puncak." },
      net: { title: "Susun jaring-jaring limas", prompt: "Jaring-jaring limas segiempat tersusun dari ...", options: ["1 persegi dan 4 segitiga", "2 persegi dan 4 persegi panjang", "1 lingkaran dan 1 juring"], answer: 0, explain: "Satu persegi menjadi alas dan empat segitiga menjadi sisi tegak." },
      architect: { title: "Rancang atap menara", prompt: "Kamu ingin membuat atap menara dengan alas persegi dan empat sisi segitiga yang bertemu di puncak. Pilih bentuknya.", options: ["Limas segiempat", "Balok", "Tabung"], answer: 0, explain: "Limas segiempat memiliki alas persegi dan empat sisi tegak segitiga." }
    },
    tabung: {
      name: "Tabung", model: "assets/models/materi/tabung/tabung_materi_lavender.glb",
      spatial: { title: "Amati permukaan tabung", prompt: "Putar model tabung. Selain dua sisi datar berbentuk lingkaran, tabung memiliki ...", options: ["Satu sisi lengkung", "Empat sisi segitiga", "Satu titik puncak"], answer: 0, explain: "Tabung memiliki dua sisi datar berbentuk lingkaran dan satu sisi lengkung." },
      constructor: { title: "Susun bagian tabung", prompt: "Bagian alas dan tutup tabung berbentuk ...", options: ["Persegi", "Lingkaran", "Segitiga"], answer: 1, explain: "Alas dan tutup tabung berupa dua lingkaran yang kongruen dan sejajar." },
      net: { title: "Detektif jaring-jaring tabung", prompt: "Jika selimut tabung dibuka, bentuknya menjadi ...", options: ["Persegi panjang", "Segitiga", "Lingkaran"], answer: 0, explain: "Selimut tabung jika dibentangkan berbentuk persegi panjang." },
      architect: { title: "Rancang wadah minum", prompt: "Kamu merancang wadah dengan alas dan tutup lingkaran serta sisi melengkung. Bangun ruang yang tepat adalah ...", options: ["Tabung", "Limas", "Kubus"], answer: 0, explain: "Tabung sesuai untuk wadah berbentuk silinder." }
    },
    kerucut: {
      name: "Kerucut", model: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb",
      spatial: { title: "Amati bentuk kerucut", prompt: "Lihat model dari samping. Apa yang terjadi pada sisi lengkung kerucut?", options: ["Mengerucut menuju satu titik puncak", "Membentuk dua alas persegi", "Memiliki dua titik puncak"], answer: 0, explain: "Selimut kerucut melengkung dan bertemu pada satu titik puncak." },
      constructor: { title: "Kenali unsur kerucut", prompt: "Berapa titik puncak yang dimiliki kerucut?", options: ["Tidak ada", "Satu", "Dua"], answer: 1, explain: "Kerucut memiliki satu titik puncak dan satu alas berbentuk lingkaran." },
      net: { title: "Buka selimut kerucut", prompt: "Jika selimut kerucut dibuka menjadi bangun datar, bentuknya adalah ...", options: ["Juring lingkaran", "Persegi panjang", "Persegi"], answer: 0, explain: "Selimut kerucut jika dibentangkan membentuk juring lingkaran." },
      architect: { title: "Rancang topi pesta", prompt: "Untuk membuat topi pesta berbentuk runcing dengan alas lingkaran, pilih bangun ruang ...", options: ["Kerucut", "Balok", "Bola"], answer: 0, explain: "Topi pesta berbentuk kerucut." }
    },
    bola: {
      name: "Bola", model: "assets/models/materi/bola/bola_materi.glb",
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
    viewer.setAttribute("src", shape.model);
    viewer.setAttribute("alt", `Model 3D ${shape.name}`);
    viewer.setAttribute("camera-orbit", "35deg 70deg 3.2m");
    const options = $("#gamesTaskOptions");
    const tools = $("#gamesActivityTools");
    options.replaceChildren();
    tools.replaceChildren();
    options.hidden = activeMode === "constructor";

    if (activeMode === "constructor") {
      const target = constructTargets[activeIsland];
      let built = 0;
      tools.innerHTML = `
        <div class="games-build-tool">
          <div class="games-build-copy"><strong>Rakit kerangka ${shape.name}</strong><span>Tambahkan bagian satu per satu hingga jumlahnya tepat.</span></div>
          <div class="games-build-counter"><button type="button" data-build-minus aria-label="Kurangi satu bagian">−</button><strong data-build-count>0</strong><small>/ ${target.count} ${target.unit}</small><button type="button" data-build-plus aria-label="Tambah satu bagian">+</button></div>
          <div class="games-build-track"><span data-build-fill></span></div>
          <button type="button" class="games-primary-button games-build-check" data-build-check>Periksa susunanku</button>
        </div>`;
      const countEl = $("[data-build-count]", tools);
      const fillEl = $("[data-build-fill]", tools);
      const updateBuild = () => {
        countEl.textContent = built;
        fillEl.style.width = `${target.count ? Math.min(100, built / target.count * 100) : 100}%`;
      };
      $("[data-build-minus]", tools).addEventListener("click", () => { built = Math.max(0, built - 1); updateBuild(); });
      $("[data-build-plus]", tools).addEventListener("click", () => { built = Math.min(target.count + 3, built + 1); updateBuild(); });
      $("[data-build-check]", tools).addEventListener("click", () => {
        if (built === target.count) {
          markCorrect(`Tepat! Kamu berhasil menyusun ${target.count} ${target.unit} untuk ${shape.name}.`);
        } else {
          const feedback = $("#gamesTaskFeedback");
          feedback.textContent = `Belum tepat. Periksa lagi jumlah bagian yang dibutuhkan. Saat ini ${built}, targetnya ${target.count}.`;
          feedback.className = "games-task-feedback retry";
        }
      });
      updateBuild();
    } else if (activeMode === "net") {
      const pattern = netPatternLabels[activeIsland];
      const diagramType = activeIsland;
      tools.innerHTML = `
        <div class="games-net-tool">
          <button type="button" class="games-net-toggle" data-net-toggle aria-expanded="false">👁️ Lihat pola jaring-jaring</button>
          <div class="games-net-reveal" data-net-reveal hidden>
            <div class="games-net-diagram net-${diagramType}" aria-label="Ilustrasi pola jaring-jaring ${shape.name}"></div>
            <strong>${pattern[0]}</strong><span>${pattern[1]}</span>
          </div>
        </div>`;
      const netDiagram = $(".games-net-diagram", tools);
      const faceCounts = { kubus: 6, balok: 6, prisma: 5, limas: 5, tabung: 3, kerucut: 2, bola: 0 };
      for (let i = 0; i < faceCounts[activeIsland]; i++) {
        const face = document.createElement("span");
        face.className = "net-face";
        netDiagram.appendChild(face);
      }
      $("[data-net-toggle]", tools).addEventListener("click", event => {
        const reveal = $("[data-net-reveal]", tools);
        const opening = reveal.hidden;
        reveal.hidden = !opening;
        event.currentTarget.setAttribute("aria-expanded", String(opening));
        event.currentTarget.textContent = opening ? "🙈 Sembunyikan pola jaring-jaring" : "👁️ Lihat pola jaring-jaring";
      });
    } else if (activeMode === "architect") {
      tools.innerHTML = `<div class="games-architect-tip"><span>🏗️</span><div><strong>Meja desain mini</strong><small>Bayangkan objek yang akan kamu buat. Perhatikan alas, sisi tegak, dan bentuk keseluruhannya sebelum memilih.</small></div></div>`;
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
