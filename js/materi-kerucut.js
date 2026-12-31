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
      description: "Kerucut memiliki dua sisi yang berbeda: alas berbentuk lingkaran dan selimut berbentuk bidang lengkung.",
      points: [
        "Alas berbentuk <strong>lingkaran</strong> dan menjadi bidang dasar kerucut.",
        "Selimut merupakan <strong>bidang lengkung</strong> yang mengerucut hingga ke titik puncak."
      ],
      countText: "2 sisi: 1 alas lingkaran + 1 selimut lengkung"
    },
    edge: {
      label: "Rusuk Lengkung",
      count: 1,
      color: "biru",
      description: "Rusuk kerucut adalah garis lengkung berbentuk lingkaran yang menjadi batas pertemuan alas dan selimut.",
      points: [
        "Berbentuk <strong>garis lengkung melingkar</strong> pada tepi alas.",
        "Menjadi batas pertemuan antara <strong>alas lingkaran</strong> dan <strong>selimut kerucut</strong>."
      ],
      countText: "1 rusuk lengkung: batas alas dan selimut"
    },
    vertex: {
      label: "Titik Puncak",
      count: 1,
      color: "oranye",
      description: "Titik puncak adalah titik paling atas kerucut, tempat seluruh garis pembentuk pada selimut bertemu.",
      points: [
        "Terletak di <strong>ujung atas kerucut</strong>, tepat di atas pusat alas.",
        "Menjadi tempat bertemunya sisi-sisi lengkung pembentuk <strong>selimut kerucut</strong>."
      ],
      countText: "1 titik puncak pada ujung kerucut"
    },
  };
  let activeMode = "face";
  let zoom = 3.8;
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
    if (count) count.textContent = info.countText;
    if (kicker) kicker.textContent = `EKSPLORASI ${info.label.toUpperCase()}`;
    const points = document.getElementById("kerucutImportantPoints");
    if (points) {
      points.innerHTML = info.points.map((point) =>
        `<li><span aria-hidden="true">✓</span><p>${point}</p></li>`
      ).join("");
    }
    const reminder = document.getElementById("kerucutRememberText");
    if (reminder) {
      reminder.innerHTML = activeMode === "face"
        ? "Kerucut memiliki <b>2 sisi</b>, yaitu alas lingkaran dan selimut lengkung."
        : activeMode === "edge"
          ? "Kerucut memiliki <b>1 rusuk lengkung</b> yang membatasi alas dan selimut."
          : "Kerucut memiliki <b>1 titik puncak</b> pada ujung atas tempat selimut bertemu."; 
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
      zoom = 3.8;
      model.setAttribute("camera-orbit", "35deg 72deg 3.8m");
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

  const buildObservations = {
    whole: [
      "Memiliki satu alas berbentuk lingkaran.",
      "Memiliki satu selimut berbentuk bidang lengkung.",
      "Alas dan selimut menyatu membentuk kerucut utuh."
    ],
    explode: [
      "Alas lingkaran bergerak terpisah dari selimut.",
      "Selimut tetap berbentuk bidang lengkung.",
      "Kedua bagian tersebut merupakan penyusun kerucut."
    ],
    net: [
      "Selimut kerucut dibuka menjadi juring lingkaran.",
      "Alas tetap berbentuk satu lingkaran.",
      "Juring dan lingkaran membentuk jaring-jaring kerucut."
    ],
    rebuild: [
      "Juring digulung hingga membentuk selimut kerucut.",
      "Lingkaran dipasangkan sebagai alas.",
      "Kedua bagian kembali membentuk kerucut utuh."
    ]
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
    const infoHeading = document.getElementById("kerucutBuildInfoHeading");
    if (infoHeading) infoHeading.textContent = `Apa yang Terjadi? — ${info.title}`;
    const kicker = document.getElementById("kerucutBuildKicker");
    const title = document.getElementById("kerucutBuildTitle");
    const text = document.getElementById("kerucutBuildText");
    const fact = document.getElementById("kerucutBuildFact");
    const observations = document.getElementById("kerucutBuildObservations");
    if (kicker) kicker.textContent = info.kicker;
    if (title) title.textContent = info.title;
    if (text) text.textContent = info.text;
    if (fact) fact.textContent = info.fact;
    if (observations) {
      observations.innerHTML = `
        <h4>Apa yang perlu kamu perhatikan?</h4>
        ${buildObservations[state].map((point, index) => `
          <div class="kerucut-build-observation ${["observation-green", "observation-blue", "observation-pink"][index]}">
            <b>${index + 1}</b><p>${point}</p>
          </div>
        `).join("")}
      `;
    }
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

  // Hotspot model-viewer memakai koordinat lokal model sehingga label ukuran
  // ikut bergerak ketika siswa memutar kerucut dengan mouse.
  const formulaModel = document.getElementById("kerucutFormulaModel");

  // Framing model mengikuti skala tampilan Laboratorium Rumus Bola,
  // tetapi tetap mempertahankan model dan overlay ukuran khusus Kerucut.
  if (formulaModel) {
    formulaModel.setAttribute("camera-target", "0m 0m 0m");
    formulaModel.setAttribute("camera-orbit", "0deg 72deg 3.8m");
    formulaModel.setAttribute("min-camera-orbit", "auto 15deg 2.7m");
    formulaModel.setAttribute("max-camera-orbit", "auto 165deg 7m");
    formulaModel.setAttribute("field-of-view", "32deg");
    formulaModel.setAttribute("disable-pan", "");
  }

  view.querySelectorAll("[data-kerucut-formula-camera]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!formulaModel) return;
      const action = button.dataset.kerucutFormulaCamera;
      if (action === "reset") {
        formulaModel.cameraOrbit = "0deg 72deg 3.8m";
        formulaModel.fieldOfView = "32deg";
      } else {
        const orbit = formulaModel.getCameraOrbit?.();
        if (!orbit) return;
        const factor = action === "zoom-in" ? 0.82 : 1.22;
        const radius = Math.max(2.7, Math.min(7, orbit.radius * factor));
        formulaModel.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad ${radius}m`;
      }
      requestAnimationFrame(updateConeMeasureOverlay);
    });
  });

  function updateConeModelGeometry(radius, height, slant) {
    if (!formulaModel) return;
    // Model GLB dasar menggunakan ukuran awal r=7 dan t=12.
    formulaModel.setAttribute("scale", `${radius / 7} ${height / 12} ${radius / 7}`);
    const radiusLabel = document.getElementById("kerucutModelRadius");
    const heightLabel = document.getElementById("kerucutModelHeight");
    const slantLabel = document.getElementById("kerucutModelSlant");
    if (radiusLabel) radiusLabel.textContent = format(radius);
    if (heightLabel) heightLabel.textContent = format(height);
    if (slantLabel) slantLabel.textContent = format(slant);

    const placeHotspots = () => {
      if (typeof formulaModel.getDimensions !== "function" || typeof formulaModel.getBoundingBoxCenter !== "function") return;
      const size = formulaModel.getDimensions();
      const center = formulaModel.getBoundingBoxCenter();
      if (!size || !center) return;
      const dx = Number(size.x) || 1;
      const dy = Number(size.y) || 1;
      const dz = Number(size.z) || 1;
      const cx = Number(center.x) || 0;
      const cy = Number(center.y) || 0;
      const cz = Number(center.z) || 0;
      const baseY = cy - dy / 2;
      const apexY = cy + dy / 2;
      const edgeX = cx + dx / 2;
      const midX = (cx + edgeX) / 2;
      const midY = (baseY + apexY) / 2;
      const setPoint = (slot, x, y, z) => {
        const point = formulaModel.querySelector(`[slot="${slot}"]`);
        if (point) point.setAttribute("data-position", `${x}m ${y}m ${z}m`);
      };
      // Label ukuran tidak lagi ditempel sebagai hotspot bawaan; posisinya
      // dihitung dari proyeksi garis agar tidak saling menumpuk.
    };
    if (formulaModel.loaded) {
      requestAnimationFrame(() => {
        placeHotspots();
        requestAnimationFrame(() => updateConeMeasureOverlay());
      });
    }
  }
  formulaModel?.addEventListener("load", () => {
    const radius = Number(document.getElementById("kerucutRadiusInput")?.value || 7);
    const height = Number(document.getElementById("kerucutHeightInput")?.value || 12);
    updateConeModelGeometry(radius, height, Math.hypot(radius, height));
    requestAnimationFrame(updateConeMeasureOverlay);
  });

  // Garis dan label ukuran diproyeksikan dari jangkar 3D.
  // Posisi jari-jari mengikuti arah kamera agar segitiga siku-siku terbaca jelas.
  const coneMeasureOverlay = document.getElementById("kerucutMeasureOverlay");
  const coneMeasureLabels = {
    slant: document.getElementById("kerucutSlantLabel"),
    height: document.getElementById("kerucutHeightLabel"),
    radius: document.getElementById("kerucutRadiusLabel")
  };

  function updateConeMeasureOverlay() {
    if (!formulaModel || !coneMeasureOverlay || !formulaModel.loaded) return;
    const rect = coneMeasureOverlay.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    coneMeasureOverlay.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);

    const dimensions = formulaModel.getDimensions?.();
    const boundsCenter = formulaModel.getBoundingBoxCenter?.();
    if (!dimensions || !boundsCenter) return;

    const dx = Number(dimensions.x) || 1;
    const dy = Number(dimensions.y) || 1;
    const dz = Number(dimensions.z) || 1;
    const cx = Number(boundsCenter.x) || 0;
    const cy = Number(boundsCenter.y) || 0;
    const cz = Number(boundsCenter.z) || 0;
    const baseY = cy - dy / 2;
    const apexY = cy + dy / 2;
    const radius = Math.min(dx, dz) / 2;

    let theta = 35 * Math.PI / 180;
    try {
      const orbit = formulaModel.getCameraOrbit?.();
      if (orbit && Number.isFinite(orbit.theta)) theta = orbit.theta;
    } catch (_) {}

    const setAnchor = (slot, x, y, z) => {
      const anchor = formulaModel.querySelector(`[slot="${slot}"]`);
      if (anchor) anchor.setAttribute("data-position", `${x}m ${y}m ${z}m`);
    };

    const edgeX = cx + radius * Math.sin(theta);
    const edgeZ = cz + radius * Math.cos(theta);
    setAnchor("hotspot-measure-apex", cx, apexY, cz);
    setAnchor("hotspot-measure-center", cx, baseY, cz);
    setAnchor("hotspot-measure-edge", edgeX, baseY, edgeZ);

    // Bagian belakang lingkaran alas dibuat putus-putus sebagai garis tersembunyi.
    const backPoints = [];
    const backCount = 9;
    for (let i = 0; i < backCount; i++) {
      const angle = theta + Math.PI / 2 + (Math.PI * i / (backCount - 1));
      const x = cx + radius * Math.sin(angle);
      const z = cz + radius * Math.cos(angle);
      const slot = `hotspot-measure-back-${i}`;
      setAnchor(slot, x, baseY, z);
      backPoints.push(slot);
    }

    const project = (slot) => {
      const anchor = formulaModel.querySelector(`[slot="${slot}"]`);
      if (!anchor) return null;
      const box = anchor.getBoundingClientRect();
      if (!box.width && !box.height) return null;
      return { x: box.left + box.width / 2 - rect.left, y: box.top + box.height / 2 - rect.top };
    };

    // Beri satu frame agar model-viewer memperbarui proyeksi setelah posisi anchor berubah.
    requestAnimationFrame(() => {
      const apex = project("hotspot-measure-apex");
      const center = project("hotspot-measure-center");
      const edge = project("hotspot-measure-edge");
      if (!apex || !center || !edge) return;

      const draw = (id, a, b) => {
        const line = document.getElementById(id);
        if (!line) return;
        line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
        line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
      };
      const dot = (id, p) => {
        const node = document.getElementById(id);
        if (!node) return;
        node.setAttribute("cx", p.x); node.setAttribute("cy", p.y);
      };
      const placeLabel = (node, point, dx, dy) => {
        if (!node) return;
        node.style.left = `${point.x + dx}px`;
        node.style.top = `${point.y + dy}px`;
      };
      const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

      draw("kerucutHeightLine", apex, center);
      draw("kerucutRadiusLine", center, edge);
      draw("kerucutSlantLine", apex, edge);
      dot("kerucutApexDot", apex);
      dot("kerucutCenterDot", center);
      dot("kerucutEdgeDot", edge);

      const back = backPoints.map(project).filter(Boolean);
      const backRim = document.getElementById("kerucutBackRim");
      if (backRim && back.length) {
        backRim.setAttribute("points", back.map(p => `${p.x},${p.y}`).join(" "));
      }

      // Label sengaja diberi jarak berbeda dari garis dan satu sama lain.
      placeLabel(coneMeasureLabels.slant, midpoint(apex, edge), 34, -22);
      placeLabel(coneMeasureLabels.height, midpoint(apex, center), -78, -12);
      placeLabel(coneMeasureLabels.radius, midpoint(center, edge), -18, 20);
    });
  }

  let coneMeasureFrame = 0;
  const scheduleConeMeasureUpdate = () => {
    if (coneMeasureFrame) cancelAnimationFrame(coneMeasureFrame);
    coneMeasureFrame = requestAnimationFrame(() => {
      coneMeasureFrame = 0;
      updateConeMeasureOverlay();
    });
  };
  ["camera-change", "load", "model-visibility"].forEach((eventName) => {
    formulaModel?.addEventListener(eventName, scheduleConeMeasureUpdate);
  });
  if (typeof ResizeObserver !== "undefined" && coneMeasureOverlay) {
    new ResizeObserver(scheduleConeMeasureUpdate).observe(coneMeasureOverlay);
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

  const formulaResultColumn = formulaView?.querySelector(".formula-result-column");
  if (formulaResultColumn && !formulaResultColumn.querySelector(".cone-formula-parts")) {
    formulaResultColumn.insertAdjacentHTML("beforeend", `
      <section class="cone-formula-parts" aria-label="Kenali simbol rumus kerucut">
        <h3><span aria-hidden="true">💡</span> Kenali Simbol Rumus</h3>
        <div class="cone-formula-part-grid">
          <article class="cone-formula-part part-pink">
            <strong>Jari-jari (r)</strong>
            <span>Jarak pusat alas ke tepi lingkaran</span>
            <b id="kerucutPartRadius">7 cm</b>
          </article>
          <article class="cone-formula-part part-blue">
            <strong>Tinggi tegak (t)</strong>
            <span>Jarak tegak alas ke titik puncak</span>
            <b id="kerucutPartHeight">12 cm</b>
          </article>
          <article class="cone-formula-part part-mint">
            <strong>Garis pelukis (s)</strong>
            <span>√(r² + t²)</span>
            <b id="kerucutPartSlant">13 cm</b>
          </article>
        </div>
        <p class="cone-formula-note" id="kerucutFormulaNote">
          π adalah konstanta lingkaran (≈ 3,14). Pada rumus volume, gunakan tinggi tegak (t), bukan garis pelukis (s).
        </p>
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
    updateConeModelGeometry(r, t, s);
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

    const partRadius = document.getElementById("kerucutPartRadius");
    const partHeight = document.getElementById("kerucutPartHeight");
    const partSlant = document.getElementById("kerucutPartSlant");
    if (partRadius) partRadius.textContent = `${format(r)} cm`;
    if (partHeight) partHeight.textContent = `${format(t)} cm`;
    if (partSlant) partSlant.textContent = `${format(s)} cm`;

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
