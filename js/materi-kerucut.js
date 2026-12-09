/* Materi Kerucut — struktur, navigasi, dan interaksi mengikuti materi Balok.
   Seluruh selector dibatasi pada #kerucutView agar tidak mengubah materi lain. */
(() => {
  const body = document.body;
  const view = document.getElementById("kerucutView");
  if (!view || view.dataset.kerucutBound === "true") return;
  view.dataset.kerucutBound = "true";

  const observeView = view.querySelector(".kubus-observe-layout");
  const shapeView = document.getElementById("kerucutShapeView");
  const buildView = document.getElementById("kerucutBuildView");
  const formulaView = document.getElementById("kerucutFormulaView");
  const model = document.getElementById("kerucutInteractiveModel");
  const stepButtons = [...view.querySelectorAll("[data-kubus-step]")];
  const dots = [...view.querySelectorAll(".kerucut-progress-dots span")];
  const modelPaths = {
    face: "assets/models/materi/kerucut/02_kerucut_sisi_pastel.glb",
    edge: "assets/models/materi/kerucut/03_kerucut_rusuk_pastel.glb",
    vertex: "assets/models/materi/kerucut/04_kerucut_titik_puncak_pastel.glb",
    base: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb",
  };
  const modes = {
    face: {
      label: "Sisi",
      count: 2,
      color: "pink",
      description: "Kerucut memiliki dua sisi yang berbeda: alas berbentuk lingkaran dan selimut berbentuk bidang lengkung. Keduanya tidak datar pada bagian yang sama.",
    },
    edge: {
      label: "Rusuk Lengkung",
      count: 1,
      color: "biru",
      description: "Kerucut memiliki satu rusuk lengkung. Rusuk ini berupa garis melingkar yang menjadi batas antara alas dan selimut.",
    },
    vertex: {
      label: "Titik Puncak",
      count: 1,
      color: "oranye",
      description: "Kerucut memiliki satu titik puncak, yaitu titik tempat selimut kerucut bertemu dan membentuk ujung kerucut.",
    },
  };
  let activeMode = "face";
  let zoom = 3.4;
  let pointerStart = null;

  const pageClasses = [
    "page-materi", "page-explorasi3d", "page-video",
    "page-latihan-soal", "page-kuis", "page-balok",
    "page-prisma", "page-limas", "page-tabung", "page-kubus",
    "page-kerucut",
  ];

  function toast(message) {
    if (typeof window.showToast === "function") window.showToast(message);
  }
  function openKerucut() {
    // Gunakan router utama agar halaman lain disembunyikan secara konsisten.
    if (typeof window.openMaterialDetail === "function") {
      window.openMaterialDetail("kerucutView", "page-kerucut");
    } else {
      // Fallback jika modul ini dijalankan tanpa router utama.
      view.classList.remove("app-page-hidden");
      view.removeAttribute("aria-hidden");
      pageClasses.forEach((name) => body.classList.remove(name));
      body.classList.add("page-kerucut");
      document.querySelectorAll(".nav-link").forEach((link) =>
        link.classList.toggle("active", link.dataset.page === "Materi"),
      );
      document.getElementById("sidebar")?.classList.remove("open");
      const main = document.querySelector(".main-content");
      if (main) main.scrollTo({ top: 0, behavior: "smooth" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    showStage("observe");
  }
  function backToMateri() {
    // Kembali melalui router utama agar daftar Materi benar-benar ditampilkan
    // kembali setelah seluruh halaman detail disembunyikan oleh openMaterialDetail.
    if (typeof window.navigateToPage === "function") {
      window.navigateToPage("Materi");
      return;
    }

    // Fallback untuk penggunaan modul tanpa router utama.
    view.classList.add("app-page-hidden");
    view.setAttribute("aria-hidden", "true");
    body.classList.remove("page-kerucut");
    body.classList.add("page-materi");
    const materiView = document.getElementById("materiView")
      || document.querySelector(".materi-view, #materiPage, [data-page-view=\"Materi\"]");
    if (materiView) {
      materiView.classList.remove("app-page-hidden");
      materiView.removeAttribute("aria-hidden");
      materiView.style.removeProperty("display");
    }
    document.querySelectorAll(".nav-link").forEach((link) =>
      link.classList.toggle("active", link.dataset.page === "Materi"),
    );
    const main = document.querySelector(".main-content");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function showStage(stage) {
    const isShape = stage === "shape";
    const isBuild = stage === "build";
    const isFormula = stage === "formula";
    if (observeView) observeView.hidden = isShape || isBuild || isFormula;
    if (shapeView) shapeView.hidden = !isShape;
    if (buildView) buildView.hidden = !isBuild;
    if (formulaView) formulaView.hidden = !isFormula;
    stepButtons.forEach((button) =>
      button.classList.toggle("is-active", button.dataset.kubusStep === stage),
    );
    const activeIndex = stage === "observe" ? 0 : stage === "shape" ? 1 : stage === "build" ? 2 : 3;
    dots.forEach((dot, index) => dot.classList.toggle("active", index === activeIndex));
    const next = document.getElementById("kerucutContinue");
    if (next) {
      next.setAttribute("aria-label", "Lanjut ke tahap berikutnya");
      next.textContent = "➜";
    }
    const progress = view.querySelector(".kerucut-progress-dots");
    if (progress) progress.setAttribute("aria-label", `Tahap ${activeIndex + 1} dari 4`);
    if (isShape && model) {
      updateSelection(activeMode === "face" ? "Alas dan Selimut" : modes[activeMode].label);
      requestAnimationFrame(() => {
        model.setAttribute("auto-rotate", "");
        model.setAttribute("auto-rotate-delay", "0");
        model.setAttribute("rotation-per-second", "12deg");
        model.setAttribute("camera-controls", "");
        model.setAttribute("src", modelPaths[activeMode] || modelPaths.base);
      });
    }
    const main = document.querySelector(".main-content");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateSelection(part) {
    const title = document.getElementById("kerucutSelectedTitle");
    const text = document.getElementById("kerucutSelectedText");
    const count = document.getElementById("kerucutSelectedCount");
    const kicker = document.getElementById("kerucutSelectedKicker");
    const info = modes[activeMode];
    if (shapeView) shapeView.dataset.activePart = activeMode;
    if (title) title.textContent = part || info.label;
    if (text) text.textContent = info.description;
    if (count) count.textContent = activeMode === "face"
      ? "2 sisi: alas lingkaran + selimut lengkung"
      : activeMode === "edge"
        ? "1 rusuk lengkung pada batas alas dan selimut"
        : "1 titik puncak pada kerucut";
    if (kicker) {
      const highlightLabel = activeMode === "face"
        ? "SOROTAN PINK DAN BIRU"
        : activeMode === "edge"
          ? "SOROTAN BIRU"
          : "SOROTAN OREN";
      kicker.textContent = highlightLabel;
    }
  }
  function chooseMode(mode) {
    if (!modes[mode]) return;
    activeMode = mode;
    view.querySelectorAll("[data-kubus-part]").forEach((button) => {
      const active = button.dataset.kubusPart === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (shapeView) shapeView.dataset.activePart = mode;
    if (model) {
      model.setAttribute("alt", `Model kerucut dengan sorotan ${modes[mode].label.toLowerCase()}`);
      model.setAttribute("src", modelPaths[mode]);
      model.setAttribute("camera-controls", "");
      model.setAttribute("auto-rotate", "");
      model.setAttribute("auto-rotate-delay", "0");
      model.setAttribute("rotation-per-second", "12deg");
    }
    updateSelection(mode === "face" ? "Alas dan Selimut" : modes[mode].label);
  }

  function selectModelPart(clientX, clientY) {
    if (!model || typeof model.positionAndNormalFromPoint !== "function") return false;
    const rect = model.getBoundingClientRect();
    const hit = model.positionAndNormalFromPoint(clientX - rect.left, clientY - rect.top);
    if (!hit || !hit.position) return false;
    const p = Array.from(hit.position).slice(0, 3).map(Number);
    if (p.length !== 3 || p.some((v) => !Number.isFinite(v))) return false;
    let label = modes[activeMode].label;
    if (activeMode === "face") label = p[1] < -0.62 ? "Alas Kerucut" : "Selimut Kerucut";
    if (activeMode === "edge") label = "Rusuk Lengkung";
    if (activeMode === "vertex") label = "Titik Puncak";
    updateSelection(label);
    return true;
  }

  // Kartu Kerucut di Beranda berada di luar #kerucutView.
  // app.js sengaja menyerahkan pembukaannya kepada modul materi ini.
  document.querySelectorAll('[data-material="Kerucut"]').forEach((control) => {
    control.addEventListener("click", (event) => {
      event.preventDefault();
      openKerucut();
      toast("Selamat datang di petualangan belajar Kerucut!");
    });
  });

  // Kontrol bertopik Kerucut yang memang berada di dalam halaman Kerucut.
  view.querySelectorAll('[data-materi-topic="Kerucut"], [data-material="Kerucut"]').forEach((control) => {
    control.addEventListener("click", (event) => {
      event.preventDefault();
      openKerucut();
      toast("Selamat datang di petualangan belajar Kerucut!");
    });
  });
  document.getElementById("kerucutBack")?.addEventListener("click", backToMateri);
  document.getElementById("kerucutContinue")?.addEventListener("click", () => {
    const current = buildView && !buildView.hidden ? "build" : formulaView && !formulaView.hidden ? "formula" : shapeView && !shapeView.hidden ? "shape" : "observe";
    showStage(current === "observe" ? "shape" : current === "shape" ? "build" : current === "build" ? "formula" : "observe");
  });
  document.getElementById("kerucutWatchVideo")?.addEventListener("click", () => {
    const link = document.querySelector('[data-page="Video"]');
    if (link) link.click();
    else toast("Halaman video pengantar belum tersedia.");
  });
  stepButtons.forEach((button) => button.addEventListener("click", () => {
    const stage = button.dataset.kubusStep;
    if (["observe", "shape", "build", "formula"].includes(stage)) showStage(stage);
  }));
  view.querySelectorAll("[data-kubus-part]").forEach((button) =>
    button.addEventListener("click", () => chooseMode(button.dataset.kubusPart)),
  );
  view.querySelectorAll("[data-kubus-zoom]").forEach((button) => button.addEventListener("click", () => {
    if (!model) return;
    const action = button.dataset.kubusZoom;
    if (action === "reset") {
      zoom = 3.4;
      model.setAttribute("camera-orbit", "35deg 72deg 3.4m");
      return;
    }
    zoom = Math.max(2.2, Math.min(6, zoom * (action === "in" ? .82 : 1.22)));
    model.setAttribute("camera-orbit", `35deg 72deg ${zoom.toFixed(2)}m`);
  }));
  if (model) {
    model.addEventListener("pointerdown", (event) => {
      pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    });
    model.addEventListener("pointerup", (event) => {
      if (!pointerStart || pointerStart.id !== event.pointerId) return;
      const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
      pointerStart = null;
      if (moved <= 8) selectModelPart(event.clientX, event.clientY);
    });
    model.addEventListener("load", () => {
      model.setAttribute("auto-rotate", "");
      model.setAttribute("camera-controls", "");
      model.setAttribute("auto-rotate-delay", "0");
      model.setAttribute("rotation-per-second", "12deg");
    });
  }

  // Animasi membongkar kerucut: selimut dan alas, lalu juring dan lingkaran.
  const buildStage = document.getElementById("kerucutBuildStage");
  const buildModel = document.getElementById("kerucutBuildModel");
  const buildModelPaths = {
    whole: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb",
    explode: "assets/models/materi/kerucut/06_kerucut_terurai_3d.glb",
    net: "assets/models/materi/kerucut/07_jaring_jaring_kerucut_3d.glb",
    rebuild: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb",
  };
  const buildCaption = document.getElementById("kerucutBuildCaption");
  const buildCopy = {
    whole: {
      kicker: "BENTUK UTUH", title: "Mengenal Kerucut",
      text: "Kerucut tersusun atas alas berbentuk lingkaran dan selimut berbentuk bidang lengkung. Amati bagaimana keduanya membentuk satu bangun ruang.",
      fact: "2 sisi  ·  1 rusuk lengkung  ·  1 titik puncak",
      caption: "Alas lingkaran dan selimut lengkung menyusun sebuah kerucut.",
    },
    explode: {
      kicker: "PROSES PEMBONGKARAN", title: "Memisahkan Alas dan Selimut",
      text: "Perhatikan alas lingkaran dan selimut kerucut yang bergerak saling menjauh. Keduanya merupakan bagian penyusun kerucut.",
      fact: "1 alas lingkaran  +  1 selimut lengkung",
      caption: "Alas dan selimut terpisah untuk memperlihatkan bagian penyusun kerucut.",
    },
    net: {
      kicker: "BENTUK JARING-JARING", title: "Jaring-Jaring Kerucut",
      text: "Saat selimut kerucut dibuka, bentuknya menjadi juring lingkaran. Jaring-jaring kerucut terdiri atas satu juring dan satu lingkaran sebagai alas.",
      fact: "1 juring lingkaran  +  1 lingkaran alas",
      caption: "Juring lingkaran dan lingkaran alas membentuk jaring-jaring kerucut.",
    },
    rebuild: {
      kicker: "MENYUSUN KEMBALI", title: "Membentuk Kerucut Kembali",
      text: "Juring digulung menjadi selimut, lalu dipasangkan dengan lingkaran alas hingga kembali membentuk kerucut.",
      fact: "2 sisi  ·  1 rusuk lengkung  ·  1 titik puncak",
      caption: "Jaring-jaring disusun kembali hingga membentuk kerucut utuh.",
    },
  };
  buildModel?.addEventListener("load", () => {
    buildModel.style.opacity = "1";
  });

  function setBuildState(state) {
    if (!buildStage || !buildCopy[state]) return;
    buildStage.dataset.buildState = state;
    if (buildModel) {
      const nextSrc = buildModelPaths[state];
      if (nextSrc && buildModel.getAttribute("src") !== nextSrc) {
        buildModel.style.opacity = "0.15";
        buildModel.setAttribute("src", nextSrc);
        buildModel.setAttribute("camera-controls", "");
        buildModel.setAttribute("auto-rotate", "");
        buildModel.setAttribute("auto-rotate-delay", "0");
        buildModel.setAttribute("rotation-per-second", state === "net" ? "8deg" : "10deg");
        // Jaring-jaring dipertahankan pada bidang aslinya (horizontal).
        // Rotasi otomatis tetap aktif agar model dapat diamati dari berbagai sisi.
        buildModel.setAttribute("orientation", "0deg 0deg 0deg");
        buildModel.setAttribute("camera-orbit", state === "net" ? "0deg 68deg 8.6m" : state === "explode" ? "0deg 68deg 7.2m" : "0deg 68deg 5.8m");
      }
    }
    buildStage.setAttribute("aria-label", `Visualisasi kerucut: ${buildCopy[state].title}. ${buildCopy[state].text}`);
    buildStage.querySelectorAll("[data-build-action]").forEach((button) => {
      const active = button.dataset.buildAction === state;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const info = buildCopy[state];
    const kicker = document.getElementById("kerucutBuildKicker");
    const title = document.getElementById("kerucutBuildTitle");
    const text = document.getElementById("kerucutBuildText");
    const fact = document.getElementById("kerucutBuildFact");
    if (kicker) kicker.textContent = info.kicker;
    if (title) title.textContent = info.title;
    if (text) text.textContent = info.text;
    if (fact) fact.textContent = info.fact;
    if (buildCaption) buildCaption.textContent = info.caption;
  }
  buildView?.querySelectorAll("[data-build-action]").forEach((button) =>
    button.addEventListener("click", () => setBuildState(button.dataset.buildAction)),
  );

  // Laboratorium rumus Kerucut: empat pilihan perhitungan.
  // Garis pelukis dihitung otomatis dari Teorema Pythagoras.
  let formulaMode = "volume";
  const format = (value) => Number(value).toLocaleString("id-ID", { maximumFractionDigits: 2 });
  const fractionHTML = (numerator = "1", denominator = "3") =>
    `<span class="cone-fraction" aria-label="${numerator} per ${denominator}"><span>${numerator}</span><span>${denominator}</span></span>`;

  function clampDimension(value) {
    return Math.min(20, Math.max(1, Number(value) || 1));
  }

  const formulaModes = {
    volume: {
      kicker: "RUMUS VOLUME",
      title: "Volume",
      short: "Isi ruang kerucut",
      equation: `V = ${fractionHTML()} × π × r² × t`,
      explanation: "Volume adalah sepertiga dari luas alas lingkaran dikalikan tinggi tegak kerucut.",
      answerLabel: "Volume kerucut",
      color: "volume",
    },
    base: {
      kicker: "RUMUS LUAS ALAS",
      title: "Luas Alas",
      short: "Satu lingkaran",
      equation: "Lₐ = π × r²",
      explanation: "Alas kerucut berbentuk lingkaran. Luasnya dihitung dengan mengalikan π dengan jari-jari kuadrat.",
      answerLabel: "Luas alas kerucut",
      color: "base",
    },
    lateral: {
      kicker: "RUMUS LUAS SELIMUT",
      title: "Luas Selimut",
      short: "Bidang lengkung",
      equation: "Lₛ = π × r × s",
      explanation: "Luas selimut adalah luas bidang lengkung kerucut. Gunakan jari-jari alas (r) dan garis pelukis (s).",
      answerLabel: "Luas selimut kerucut",
      color: "lateral",
    },
    area: {
      kicker: "RUMUS LUAS PERMUKAAN",
      title: "Luas Permukaan",
      short: "Alas + selimut",
      equation: "Lₚ = Lₐ + Lₛ = πr² + πrs",
      explanation: "Luas permukaan merupakan jumlah luas alas lingkaran dan luas selimut kerucut.",
      answerLabel: "Luas permukaan kerucut",
      color: "area",
    },
  };

  const formulaCard = formulaView?.querySelector(".formula-equation-card");
  const choiceButtons = formulaView?.querySelector(".formula-choice-buttons");

  if (choiceButtons) {
    choiceButtons.innerHTML = `
      <button aria-pressed="true" class="formula-choice is-active" data-formula-mode="volume" type="button">
        <span class="formula-choice-icon volume-icon">▦</span><strong>Volume</strong><small>Isi ruang kerucut</small>
      </button>
      <button aria-pressed="false" class="formula-choice" data-formula-mode="base" type="button">
        <span class="formula-choice-icon cone-base-icon">◯</span><strong>Luas Alas</strong><small>Satu lingkaran</small>
      </button>
      <button aria-pressed="false" class="formula-choice" data-formula-mode="lateral" type="button">
        <span class="formula-choice-icon cone-lateral-icon">◒</span><strong>Luas Selimut</strong><small>Bidang lengkung</small>
      </button>
      <button aria-pressed="false" class="formula-choice" data-formula-mode="area" type="button">
        <span class="formula-choice-icon area-icon">▧</span><strong>Luas Permukaan</strong><small>Alas + selimut</small>
      </button>`;
  }

  if (formulaCard && !formulaCard.querySelector(".cone-formula-parts")) {
    formulaCard.insertAdjacentHTML("beforeend", `
      <section class="cone-formula-parts" aria-label="Pahami bagian-bagian rumus">
        <h3><span aria-hidden="true">💡</span> Pahami bagian-bagian rumus</h3>
        <div class="cone-formula-part-grid">
          <article class="cone-formula-part part-pink"><strong>Luas alas (Lₐ)</strong><span>π × r²</span><b id="kerucutPartBase">153,94 cm²</b></article>
          <article class="cone-formula-part part-blue"><strong>Garis pelukis (s)</strong><span>√(r² + t²)</span><b id="kerucutPartSlant">13 cm</b></article>
          <article class="cone-formula-part part-mint"><strong>Luas selimut (Lₛ)</strong><span>π × r × s</span><b id="kerucutPartLateral">285,88 cm²</b></article>
        </div>
        <p class="cone-formula-note" id="kerucutFormulaNote">Ingat! Tinggi (t) diukur tegak dari alas ke puncak, sedangkan garis pelukis (s) adalah garis miring dari puncak ke tepi alas.</p>
      </section>`);
  }

  function updateKerucutFormula(changedKey, rawValue) {
    const values = {};
    ["Radius", "Height"].forEach((key) => {
      const input = document.getElementById(`kerucut${key}Input`);
      const range = document.getElementById(`kerucut${key}Range`);
      const raw = changedKey === key ? rawValue : (input?.value || range?.value || (key === "Radius" ? 7 : 12));
      const value = clampDimension(raw);
      if (input) input.value = String(value);
      if (range) range.value = String(value);
      values[key] = value;
    });

    const r = values.Radius;
    const t = values.Height;
    const s = Math.sqrt(r * r + t * t);
    const base = Math.PI * r * r;
    const lateral = Math.PI * r * s;
    const volume = base * t / 3;
    const surface = base + lateral;
    const calculations = {
      volume: {
        value: volume,
        html: `V = ${fractionHTML()} × 3,14 × ${r}² × ${t} ≈ ${format(volume)}`
      },
      base: {
        value: base,
        html: `Lₐ = 3,14 × ${r}² ≈ ${format(base)}`
      },
      lateral: {
        value: lateral,
        html: `Lₛ = 3,14 × ${r} × ${format(s)} ≈ ${format(lateral)}`
      },
      area: {
        value: surface,
        html: `Lₚ = ${format(base)} + ${format(lateral)} ≈ ${format(surface)}`
      },
    };
    const active = formulaModes[formulaMode] || formulaModes.volume;
    const result = calculations[formulaMode] || calculations.volume;
    const get = (id) => document.getElementById(`kerucut${id}`);

    if (get("SlantValue")) get("SlantValue").textContent = `${format(s)} cm`;
    if (get("FormulaKicker")) get("FormulaKicker").textContent = active.kicker;
    if (get("FormulaEquation")) get("FormulaEquation").innerHTML = active.equation;
    if (get("FormulaExplanation")) get("FormulaExplanation").textContent = active.explanation;
    if (get("FormulaCalculation")) get("FormulaCalculation").innerHTML = result.html;
    if (get("FormulaAnswerLabel")) get("FormulaAnswerLabel").textContent = active.answerLabel;
    if (get("FormulaAnswer")) get("FormulaAnswer").textContent = `${format(result.value)} cm${formulaMode === "volume" ? "³" : "²"}`;

    const partBase = document.getElementById("kerucutPartBase");
    const partSlant = document.getElementById("kerucutPartSlant");
    const partLateral = document.getElementById("kerucutPartLateral");
    if (partBase) partBase.textContent = `${format(base)} cm²`;
    if (partSlant) partSlant.textContent = `${format(s)} cm`;
    if (partLateral) partLateral.textContent = `${format(lateral)} cm²`;

    const note = document.getElementById("kerucutFormulaNote");
    if (note) {
      note.textContent = formulaMode === "volume"
        ? "Untuk volume, gunakan tinggi tegak (t), bukan garis pelukis (s). Ingat faktor sepertiga pada rumus volume kerucut."
        : formulaMode === "base"
          ? "Luas alas hanya menghitung lingkaran di bagian bawah kerucut. Nilai r adalah jari-jari, yaitu jarak dari pusat ke tepi lingkaran."
          : formulaMode === "lateral"
            ? "Luas selimut memakai garis pelukis (s), bukan tinggi tegak (t). Garis pelukis dapat dihitung dengan Teorema Pythagoras."
            : "Luas permukaan = luas alas + luas selimut. Jadi, hitung kedua bagian tersebut terlebih dahulu, lalu jumlahkan.";
    }

    if (get("ExampleSide")) get("ExampleSide").textContent = `r = ${r} cm, t = ${t} cm, s = ${format(s)} cm`;
    if (get("ExampleText")) {
      get("ExampleText").textContent = formulaMode === "volume"
        ? `Kerucut dengan jari-jari ${r} cm dan tinggi ${t} cm memiliki volume sekitar ${format(volume)} cm³.`
        : formulaMode === "base"
          ? `Luas lingkaran alas kerucut dengan jari-jari ${r} cm adalah ${format(base)} cm².`
          : formulaMode === "lateral"
            ? `Dengan jari-jari ${r} cm dan garis pelukis ${format(s)} cm, luas selimut kerucut adalah ${format(lateral)} cm².`
            : `Luas permukaan kerucut adalah luas alas ${format(base)} cm² ditambah luas selimut ${format(lateral)} cm², yaitu ${format(surface)} cm².`;
    }
  }

  ["Radius", "Height"].forEach((key) => {
    document.getElementById(`kerucut${key}Range`)?.addEventListener("input", (event) => updateKerucutFormula(key, event.target.value));
    document.getElementById(`kerucut${key}Input`)?.addEventListener("input", (event) => updateKerucutFormula(key, event.target.value));
  });

  view.querySelectorAll("[data-formula-mode]").forEach((button) => button.addEventListener("click", () => {
    formulaMode = button.dataset.formulaMode;
    view.querySelectorAll("[data-formula-mode]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    updateKerucutFormula();
  }));

  setBuildState("whole");
  chooseMode("face");
  updateKerucutFormula();
  window.openKerucutMaterial = openKerucut;
})();
