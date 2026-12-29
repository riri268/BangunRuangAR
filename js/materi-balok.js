/* Materi Balok: navigasi Ayo Mengamati dan Amati Bentuknya.
   Model Eksplorasi 3D tidak disentuh oleh script ini. */
(() => {
  const body = document.body;
  const view = document.getElementById("balokView");
  if (!view || view.dataset.balokBound === "true") return;
  view.dataset.balokBound = "true";

  const observeView = view.querySelector(".kubus-observe-layout");
  const shapeView = document.getElementById("balokShapeView");
  const buildView = document.getElementById("balokBuildView");
  const formulaView = document.getElementById("balokFormulaView");
  const model = document.getElementById("balokInteractiveModel");
  const stepButtons = [...view.querySelectorAll("[data-kubus-step]")];
  const dots = [...view.querySelectorAll(".balok-progress-dots span")];
  const modelPaths = {
    base: "assets/models/materi/balok/01_balok_utuh_pastel.glb",
    face: "assets/models/materi/balok/02_balok_sisi_pastel.glb",
    edge: "assets/models/materi/balok/03_balok_rusuk_pastel.glb",
    vertex: "assets/models/materi/balok/04_balok_titik_sudut_pastel.glb",
  };
  const modes = {
    face: {
      label: "Sisi",
      count: 6,
      color: "enam warna pastel",
      description:
        "Balok memiliki enam sisi berbentuk persegi panjang. Sisi-sisi yang berhadapan memiliki bentuk dan ukuran yang sama.",
      prefix: "Sisi_",
    },
    edge: {
      label: "Rusuk",
      count: 12,
      color: "biru",
      description:
        "Rusuk adalah ruas garis tempat dua sisi balok bertemu. Balok memiliki tiga kelompok rusuk dengan panjang yang sama pada tiap kelompok.",
      prefix: "Rusuk_",
    },
    vertex: {
      label: "Titik Sudut",
      count: 8,
      color: "oranye",
      description:
        "Titik sudut adalah titik pertemuan tiga rusuk balok. Balok mempunyai 8 titik sudut.",
      prefix: "Titik_Sudut_",
    },
  };
  let activeMode = "face";
  let selectedName = null;
  let pointerStart = null;
  let zoom = 3.4;

  const pageClasses = [
    "page-materi",
    "page-explorasi3d",
    "page-video",
    "page-latihan-soal",
    "page-kuis",
    "page-balok",
  ];
  function toast(message) {
    if (typeof window.showToast === "function") window.showToast(message);
  }
  function openBalok() {
    if (typeof window.openMaterialDetail === "function") {
      window.openMaterialDetail("balokView", "page-balok");
    } else {
      view.classList.remove("app-page-hidden");
      view.removeAttribute("aria-hidden");
      view.style.removeProperty("display");
      body.classList.remove(...pageClasses);
      body.classList.add("page-balok");
    }
    showStage("observe");
  }
  function backToMateri() {
    if (typeof window.navigateToPage === "function") {
      window.navigateToPage("Materi");
    } else {
      view.classList.add("app-page-hidden");
      view.setAttribute("aria-hidden", "true");
      view.style.setProperty("display", "none", "important");
      body.classList.remove("page-balok");
      body.classList.add("page-materi");
    }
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
    const activeIndex =
      stage === "observe"
        ? 0
        : stage === "shape"
          ? 1
          : stage === "build"
            ? 2
            : stage === "formula"
              ? 3
              : 0;
    dots.forEach((dot, index) =>
      dot.classList.toggle("active", index === activeIndex),
    );
    const next = document.getElementById("balokContinue");
    if (next) {
      next.setAttribute(
        "aria-label",
        isShape ? "Kembali ke Ayo Mengamati" : "Lanjut ke Amati Bentuknya",
      );
      next.textContent = isShape ? "‹" : "➜";
    }
    const progress = view.querySelector(".balok-progress-dots");
    if (progress)
      progress.setAttribute("aria-label", `Tahap ${activeIndex + 1} dari 4`);
    if (isShape && model) {
      requestAnimationFrame(() => {
        model.setAttribute("auto-rotate", "");
        model.setAttribute("auto-rotate-delay", "0");
        model.setAttribute("rotation-per-second", "16deg");
        model.setAttribute("camera-controls", "");
        model.setAttribute("src", modelPaths[activeMode] || modelPaths.base);
      });
    }
    const main = document.querySelector(".main-content");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
  }
  function setSelection(name) {
    selectedName = name;
    const info = modes[activeMode];
    const index = Number(name.match(/(\d+)$/)?.[1] || 1);
    const labels = {
      Sisi_Atas: "Atas",
      Sisi_Bawah: "Bawah",
      Sisi_Depan: "Depan",
      Sisi_Belakang: "Belakang",
      Sisi_Kanan: "Kanan",
      Sisi_Kiri: "Kiri",
    };
    const title = document.getElementById("balokSelectedTitle");
    const text = document.getElementById("balokSelectedText");
    const count = document.getElementById("balokSelectedCount");
    const kicker = document.getElementById("balokSelectedKicker");
    const example = document.getElementById("balokSelectedExample");
    if (title)
      title.textContent =
        activeMode === "face"
          ? `Sisi ${labels[name] || index}`
          : `${info.label} ${index}`;
    if (example) {
      const selectedLabel =
        activeMode === "face"
          ? `Sisi ${labels[name] || index}`
          : `${info.label} ${index}`;
      example.textContent = `Contoh ${info.label.toLowerCase()} yang dipilih: ${selectedLabel}`;
    }
    if (text) text.textContent = info.description;
    if (count)
      count.textContent = `Jumlah seluruhnya: ${info.count} ${
        activeMode === "vertex" ? "titik" : info.label.toLowerCase()
      }`;
    if (kicker) {
      const kickerLabels = {
        face: "MENGENAL SISI BALOK",
        edge: "MENGENAL RUSUK BALOK",
        vertex: "MENGENAL TITIK SUDUT BALOK",
      };
      kicker.textContent = kickerLabels[activeMode] || "MENGENAL UNSUR BALOK";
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
    const firstExample = {
      face: "Sisi_Atas",
      edge: "Rusuk_01",
      vertex: "Titik_Sudut_01",
    }[mode];
    if (model) {
      const nextSrc = modelPaths[mode];
      if (model.getAttribute("src") !== nextSrc)
        model.setAttribute("src", nextSrc);
      model.setAttribute("camera-controls", "");
      model.setAttribute("auto-rotate", "");
      model.setAttribute("auto-rotate-delay", "0");
      model.setAttribute("rotation-per-second", "16deg");
    }
    setSelection(firstExample);
  }
  function distanceToSegment(p, a, b) {
    const ab = b.map((v, i) => v - a[i]);
    const ap = p.map((v, i) => v - a[i]);
    const denom = ab.reduce((s, v) => s + v * v, 0);
    const t = Math.max(
      0,
      Math.min(1, ap.reduce((s, v, i) => s + v * ab[i], 0) / denom),
    );
    const q = a.map((v, i) => v + t * ab[i]);
    return Math.hypot(...p.map((v, i) => v - q[i]));
  }
  function chooseByHit(position, normal) {
    // Titik hasil raycast berada pada koordinat lokal model; balok dibuat
    // berpusat di origin dengan titik sudut sekitar +/-1.
    const p = Array.from(position || [])
      .slice(0, 3)
      .map(Number);
    const n = Array.from(normal || [])
      .slice(0, 3)
      .map(Number);
    if (p.length !== 3 || p.some((v) => !Number.isFinite(v))) return false;
    let name = null;
    if (activeMode === "face") {
      if (n.length !== 3 || n.some((v) => !Number.isFinite(v))) return false;
      let axis = 0;
      if (Math.abs(n[1]) > Math.abs(n[axis])) axis = 1;
      if (Math.abs(n[2]) > Math.abs(n[axis])) axis = 2;
      const sign = n[axis] >= 0 ? 1 : -1;
      name =
        axis === 0
          ? sign > 0
            ? "Sisi_Kanan"
            : "Sisi_Kiri"
          : axis === 1
            ? sign > 0
              ? "Sisi_Belakang"
              : "Sisi_Depan"
            : sign > 0
              ? "Sisi_Atas"
              : "Sisi_Bawah";
    } else if (activeMode === "edge") {
      let best = Infinity;
      for (const [edge, a, b] of edge_specs_for_pick) {
        const d = distanceToSegment(p, a, b);
        if (d < best) {
          best = d;
          name = edge;
        }
      }
      // Hindari salah memilih rusuk ketika siswa menyentuh bagian tengah sisi.
      if (best > 0.28) return false;
    } else {
      let best = Infinity;
      for (const [vertex, v] of vertex_specs_for_pick) {
        const d = Math.hypot(...p.map((x, i) => x - v[i]));
        if (d < best) {
          best = d;
          name = vertex;
        }
      }
      // Titik sudut berupa bola kecil di tiap pojok balok.
      if (best > 0.3) return false;
    }
    if (name) {
      setSelection(name);
      return true;
    }
    return false;
  }
  const edge_specs_for_pick = [];
  for (let axis = 0; axis < 3; axis++) {
    const other = [0, 1, 2].filter((i) => i !== axis);
    for (const s1 of [-1, 1])
      for (const s2 of [-1, 1]) {
        const a = [0, 0, 0],
          b = [0, 0, 0];
        const half = [1.5, 0.9, 1.0];
        a[other[0]] = b[other[0]] = s1 * half[other[0]];
        a[other[1]] = b[other[1]] = s2 * half[other[1]];
        a[axis] = -half[axis];
        b[axis] = half[axis];
        edge_specs_for_pick.push([
          `Rusuk_${String(edge_specs_for_pick.length + 1).padStart(2, "0")}`,
          a,
          b,
        ]);
      }
  }
  const vertex_specs_for_pick = [];
  for (const x of [-1.5, 1.5])
    for (const y of [-0.9, 0.9])
      for (const z of [-1, 1])
        vertex_specs_for_pick.push([
          `Titik_Sudut_${String(vertex_specs_for_pick.length + 1).padStart(2, "0")}`,
          [x, y, z],
        ]);

  document
    .querySelectorAll('[data-materi-topic="Balok"]')
    .forEach((button) => button.addEventListener("click", openBalok));
  document.querySelectorAll('[data-material="Balok"]').forEach((button) =>
    button.addEventListener("click", () => {
      openBalok();
      toast("Selamat datang di petualangan belajar Balok!");
    }),
  );
  document.getElementById("balokBack")?.addEventListener("click", backToMateri);
  document.getElementById("balokContinue")?.addEventListener("click", () => {
    const current =
      buildView && !buildView.hidden
        ? "build"
        : formulaView && !formulaView.hidden
          ? "formula"
          : shapeView && !shapeView.hidden
            ? "shape"
            : "observe";
    showStage(
      current === "observe"
        ? "shape"
        : current === "shape"
          ? "build"
          : current === "build"
            ? "formula"
            : "observe",
    );
  });
  document.getElementById("balokWatchVideo")?.addEventListener("click", () => {
    const link = document.querySelector('[data-page="Video"]');
    if (link) link.click();
    else toast("Halaman video pengantar belum tersedia.");
  });
  stepButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const stage = button.dataset.kubusStep;
      if (stage === "observe" || stage === "shape" || stage === "build" || stage === "formula") {
        showStage(stage);
      }
    }),
  );
  view
    .querySelectorAll("[data-kubus-part]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        chooseMode(button.dataset.kubusPart),
      ),
    );
  view.querySelectorAll("[data-kubus-zoom]").forEach((button) =>
    button.addEventListener("click", () => {
      if (!model) return;
      const action = button.dataset.kubusZoom;
      if (action === "reset") {
        zoom = 3.4;
        model.setAttribute("camera-orbit", "35deg 72deg 3.4m");
        return;
      }
      zoom = Math.max(2.2, Math.min(6, zoom * (action === "in" ? 0.82 : 1.22)));
      model.setAttribute("camera-orbit", `35deg 72deg ${zoom.toFixed(2)}m`);
    }),
  );
  if (model) {
    let lastHandledClick = 0;
    function selectAtClientPoint(clientX, clientY) {
      if (typeof model.positionAndNormalFromPoint !== "function") return false;
      const rect = model.getBoundingClientRect();
      const hit = model.positionAndNormalFromPoint(
        clientX - rect.left,
        clientY - rect.top,
      );
      return hit ? chooseByHit(hit.position, hit.normal) : false;
    }
    model.addEventListener("pointerdown", (event) => {
      pointerStart = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
      };
    });
    model.addEventListener("pointerup", (event) => {
      if (!pointerStart || pointerStart.pointerId !== event.pointerId) return;
      const moved = Math.hypot(
        event.clientX - pointerStart.x,
        event.clientY - pointerStart.y,
      );
      pointerStart = null;
      // Geseran digunakan untuk memutar kamera; hanya tap/klik yang memilih bagian.
      if (moved > 8) return;
      if (selectAtClientPoint(event.clientX, event.clientY))
        lastHandledClick = Date.now();
    });
    // Fallback untuk browser yang mengirim click tetapi tidak meneruskan pointerup
    // ke elemen model-viewer. Cegah pemilihan ganda setelah pointerup.
    model.addEventListener("click", (event) => {
      if (Date.now() - lastHandledClick < 350) return;
      selectAtClientPoint(event.clientX, event.clientY);
    });
    model.addEventListener("load", () => {
      model.setAttribute("auto-rotate", "");
      model.setAttribute("auto-rotate-delay", "0");
      model.setAttribute("rotation-per-second", "16deg");
      model.setAttribute("camera-controls", "");
    });
  }
  // Interaksi Bongkar & Bentuk: seluruh model ini dibuat khusus untuk halaman Materi.
  const buildStage = document.getElementById("balokBuildStage");
  const buildScene = document.getElementById("balokBuildScene");
  const buildObject = document.getElementById("balokBuildObject");
  const buildCaption = document.getElementById("balokBuildCaption");
  const buildCopy = {
    whole: {
      kicker: "BENTUK AWAL",
      title: "Balok Utuh",
      text: "Balok tersusun dari enam sisi berbentuk persegi panjang yang saling bertemu pada rusuknya.",
      fact: "6 sisi • 12 rusuk • 8 titik sudut",
      caption: "Balok utuh — enam sisi membentuk bangun ruang.",
    },
    explode: {
      kicker: "PROSES PEMBONGKARAN",
      title: "Enam Sisi Terpisah",
      text: "Setiap sisi bergerak menjauh dari posisi semula. Perhatikan tiga pasang sisi berbentuk persegi panjang dengan ukuran yang berbeda.",
      fact: "3 pasang persegi panjang: (p × l), (p × t), dan (l × t)",
      caption: "Sisi-sisi balok terbuka dan bergerak menjauh.",
    },
    net: {
      kicker: "BENTUK JARING-JARING",
      title: "Jaring-jaring Balok",
      text: "Jika dibuka dengan tepat, keenam sisi dapat tersusun menjadi satu pola datar yang disebut jaring-jaring balok.",
      fact: "6 persegi panjang tersusun pada bidang datar",
      caption: "Jaring-jaring — enam persegi tersusun pada bidang datar.",
    },
    rebuild: {
      kicker: "MENYUSUN KEMBALI",
      title: "Balok Terbentuk Kembali",
      text: "Keenam sisi kembali ke posisi semula dan membentuk balok. Setiap sisi bertemu pada rusuk dan titik sudut.",
      fact: "6 sisi • 12 rusuk • 8 titik sudut",
      caption: "Berhasil! Keenam sisi kembali membentuk balok.",
    },
  };
  function setBuildState(state) {
    if (!buildStage || !buildObject || !buildCopy[state]) return;
    buildStage.dataset.buildState = state === "rebuild" ? "whole" : state;
    buildStage.dataset.buildAction = state;
    buildStage.querySelectorAll("[data-build-action]").forEach((button) => {
      const active = button.dataset.buildAction === state;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const info = buildCopy[state];
    const kicker = document.getElementById("balokBuildKicker");
    const title = document.getElementById("balokBuildTitle");
    const text = document.getElementById("balokBuildText");
    const fact = document.getElementById("balokBuildFact");
    if (kicker) kicker.textContent = info.kicker;
    if (title) title.textContent = info.title;
    if (text) text.textContent = info.text;
    if (fact) fact.textContent = info.fact;
    if (buildCaption) buildCaption.textContent = info.caption;
    buildObject
      .querySelectorAll("[data-build-face]")
      .forEach((face) => face.classList.remove("is-picked"));
  }
  buildView
    ?.querySelectorAll("[data-build-action]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        setBuildState(button.dataset.buildAction),
      ),
    );
  buildView?.querySelectorAll("[data-build-face]").forEach((face) =>
    face.addEventListener("click", () => {
      buildObject
        ?.querySelectorAll("[data-build-face]")
        .forEach((item) => item.classList.toggle("is-picked", item === face));
      const side = face.dataset.buildFace;
      if (buildCaption)
        buildCaption.textContent = `Sisi ${side} dipilih — setiap sisi balok berbentuk persegi panjang.`;
      const title = document.getElementById("balokBuildTitle");
      const text = document.getElementById("balokBuildText");
      const kicker = document.getElementById("balokBuildKicker");
      if (title) title.textContent = `Sisi ${side}`;
      if (text)
        text.textContent =
          "Sisi balok berbentuk persegi. Sisi-sisi yang berhadapan memiliki bentuk dan ukuran yang sama.";
      if (kicker) kicker.textContent = "BAGIAN BALOK DIPILIH";
    }),
  );
  if (buildScene && buildObject) {
    let dragging = false,
      startX = 0,
      startY = 0,
      rotateX = -23,
      rotateY = -34;
    buildScene.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      buildScene.classList.add("is-dragging");
      buildScene.setPointerCapture?.(event.pointerId);
    });
    buildScene.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      rotateY += (event.clientX - startX) * 0.55;
      rotateX -= (event.clientY - startY) * 0.45;
      startX = event.clientX;
      startY = event.clientY;
      buildObject.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    const stopBuildDrag = () => {
      dragging = false;
      buildScene.classList.remove("is-dragging");
    };
    buildScene.addEventListener("pointerup", stopBuildDrag);
    buildScene.addEventListener("pointercancel", stopBuildDrag);
  }

  // Interaksi Pahami Rumus Balok: tiga dimensi memperbarui substitusi dan hasil.
  const dimensions = [
    { key: "Length", symbol: "p", label: "Panjang" },
    { key: "Width", symbol: "l", label: "Lebar" },
    { key: "Height", symbol: "t", label: "Tinggi" },
  ];
  let formulaMode = "volume";

  // Laboratorium Rumus Balok: indikator ukuran memakai bounding box GLB asli.
  // Dengan demikian garis dan label selalu menempel pada rusuk model, bukan koordinat tebakan.
  const balokFormulaModel = document.getElementById("balokFormulaModel");
  let balokDimensionOverlay = null;
  function setupBalokFormulaDimensions() {
    const target = balokFormulaModel;
    if (!target || target.dataset.dimensionOverlayReady === "true") return;
    target.dataset.dimensionOverlayReady = "true";

    // Model tidak berputar otomatis. Siswa tetap dapat memutar dengan mouse/touch.
    target.removeAttribute("auto-rotate");
    target.removeAttribute("auto-rotate-delay");
    target.removeAttribute("rotation-per-second");
    target.setAttribute("camera-controls", "");

    const stage = document.createElement("div");
    stage.className = "balok-formula-model-stage";
    target.parentNode.insertBefore(stage, target);
    stage.appendChild(target);

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "balok-dimension-lines");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("preserveAspectRatio", "none");
    stage.appendChild(svg);

    /*
      Semua 12 rusuk dibuat sebagai indikator:
      4 rusuk panjang (X/pink), 4 rusuk lebar (Z/biru),
      dan 4 rusuk tinggi (Y/kuning).
      Koordinat mengikuti geometri model GLB yang sudah dianalisis.
      Setiap rusuk memiliki label nilai dimensinya sendiri; hotspot dengan
      data-visibility-attribute hanya tampil saat titiknya terlihat kamera.
    */
    const specs = [];
    const X = 1.275, Y = 0.775, Z = 0.675;
    let edgeNumber = 0;

    // Empat rusuk sejajar sumbu X = panjang.
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        edgeNumber += 1;
        specs.push({
          key: "Length", symbol: "p", showLabel: edgeNumber === 4, short: `p${edgeNumber}`, color: "pink",
          a: [-X, sy * Y, sz * Z],
          b: [ X, sy * Y, sz * Z],
          label: [0, sy * (Y + 0.105), sz * (Z + 0.105)],
          normal: `0 ${sy} ${sz}`
        });
      }
    }

    // Empat rusuk sejajar sumbu Z = lebar.
    edgeNumber = 0;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        edgeNumber += 1;
        specs.push({
          key: "Width", symbol: "l", showLabel: edgeNumber === 4, short: `l${edgeNumber}`, color: "blue",
          a: [sx * X, sy * Y, -Z],
          b: [sx * X, sy * Y,  Z],
          label: [sx * (X + 0.105), sy * (Y + 0.105), 0],
          normal: `${sx} ${sy} 0`
        });
      }
    }

    // Empat rusuk sejajar sumbu Y = tinggi.
    edgeNumber = 0;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        edgeNumber += 1;
        specs.push({
          key: "Height", symbol: "t", showLabel: edgeNumber === 4, short: `t${edgeNumber}`, color: "yellow",
          a: [sx * X, -Y, sz * Z],
          b: [sx * X,  Y, sz * Z],
          label: [sx * (X + 0.105), 0, sz * (Z + 0.105)],
          normal: `${sx} 0 ${sz}`
        });
      }
    }

    const lines = {};
    specs.forEach((item) => {
      const makeHotspot = (slotName, className, position, normal) => {
        const el = document.createElement("div");
        el.setAttribute("slot", slotName);
        el.className = className;
        el.setAttribute("data-position", position.join(" "));
        if (normal) el.setAttribute("data-normal", normal);
        el.setAttribute("data-visibility-attribute", "visible");
        el.setAttribute("aria-hidden", "true");
        target.appendChild(el);
        return el;
      };

      const startName = `hotspot-${item.short}-start`;
      const endName = `hotspot-${item.short}-end`;
      const labelName = `hotspot-${item.short}-label`;
      const start = makeHotspot(startName, "balok-dimension-anchor", item.a);
      const end = makeHotspot(endName, "balok-dimension-anchor", item.b);
      const label = makeHotspot(
        labelName,
        `balok-dimension-label ${item.color}`,
        item.label,
        item.normal
      );
      // Isi teks label tetap berada pada hotspot 3D sehingga ikut berputar
      // bersama model, bukan ditempel di tengah bidang layar.
      label.removeAttribute("aria-hidden");
      label.setAttribute("data-visibility-attribute", "visible");
      label.style.display = item.showLabel ? "" : "none";
      label.style.minWidth = "66px";
      label.style.whiteSpace = "nowrap";
      label.innerHTML = `<span>—</span>`;

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("class", `balok-dimension-line ${item.color}`);
      svg.appendChild(line);
      lines[item.short] = { ...item, startName, endName, start, end, label, line };
    });

    function projectLines() {
      if (!target.isConnected || typeof target.queryHotspot !== "function") return;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      svg.setAttribute("width", String(rect.width));
      svg.setAttribute("height", String(rect.height));

      Object.values(lines).forEach((entry) => {
        const a = target.queryHotspot(entry.startName)?.canvasPosition;
        const b = target.queryHotspot(entry.endName)?.canvasPosition;
        if (!a || !b || !Number.isFinite(a.x) || !Number.isFinite(a.y) ||
            !Number.isFinite(b.x) || !Number.isFinite(b.y)) {
          entry.line.style.opacity = "0";
          return;
        }
        entry.line.setAttribute("x1", a.x);
        entry.line.setAttribute("y1", a.y);
        entry.line.setAttribute("x2", b.x);
        entry.line.setAttribute("y2", b.y);
        entry.line.style.opacity = "1";
      });
    }

    const scheduleProjection = () => requestAnimationFrame(projectLines);
    const initialize = () => {
      // Tunggu model-viewer selesai memuat GLB dan mendaftarkan seluruh hotspot.
      requestAnimationFrame(() => requestAnimationFrame(scheduleProjection));
    };

    target.addEventListener("load", initialize);
    target.addEventListener("camera-change", scheduleProjection);
    target.addEventListener("resize", scheduleProjection);
    target.addEventListener("model-visibility", scheduleProjection);
    target.addEventListener("slotchange", scheduleProjection);
    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(scheduleProjection);
      resizeObserver.observe(target);
    }

    balokDimensionOverlay = { lines, scheduleProjection, initialize };
    if (target.loaded) initialize();
  }

  function updateBalokDimensionLabels(values) {
    if (!balokFormulaModel) return;
    setupBalokFormulaDimensions();
    if (!balokDimensionOverlay) return;
    Object.values(balokDimensionOverlay.lines).forEach((entry) => {
      const span = entry.label.querySelector("span");
      if (span && entry.showLabel) {
        span.textContent = `${entry.symbol} = ${values[entry.key]} cm`;
        entry.label.setAttribute(
          "aria-label",
          `${entry.symbol} = ${values[entry.key]} sentimeter`
        );
      }
    });
    balokDimensionOverlay.scheduleProjection();
  }

  // Tambahkan pilihan Panjang Kerangka tanpa perlu mengubah struktur HTML lama.
  const formulaChoiceGroup = view.querySelector(".formula-choice-buttons");
  const formulaExampleCard = view.querySelector(".formula-example-card");
  const formulaResultColumn = view.querySelector(".formula-result-column");

  // Kartu pengingat satuan untuk membantu siswa membedakan panjang, luas, dan volume.
  if (!view.querySelector("#balokUnitGuide")) {
    const unitGuide = document.createElement("section");
    unitGuide.id = "balokUnitGuide";
    unitGuide.className = "balok-unit-guide";
    unitGuide.setAttribute("aria-labelledby", "balokUnitGuideTitle");
    unitGuide.innerHTML = `
      <div class="balok-unit-guide-heading">
        <span class="balok-unit-guide-icon" aria-hidden="true">💡</span>
        <div>
          <h3 id="balokUnitGuideTitle">Yuk, Jangan Tertukar Satuannya!</h3>
          <p>Perhatikan apa yang sedang dihitung sebelum menuliskan satuan jawaban.</p>
        </div>
      </div>
      <div class="balok-unit-guide-grid">
        <article class="balok-unit-item balok-unit-length">
          <strong class="balok-unit-symbol">cm</strong>
          <b>Panjang</b>
          <span>Mengukur satu arah, seperti panjang rusuk atau kerangka balok.</span>
        </article>
        <article class="balok-unit-item balok-unit-area">
          <strong class="balok-unit-symbol">cm²</strong>
          <b>Luas Permukaan</b>
          <span>Mengukur seluruh permukaan balok. Ingat, satuannya berpangkat dua.</span>
        </article>
        <article class="balok-unit-item balok-unit-volume">
          <strong class="balok-unit-symbol">cm³</strong>
          <b>Volume</b>
          <span>Mengukur isi ruang balok. Ingat, satuannya berpangkat tiga.</span>
        </article>
      </div>
      <div class="balok-unit-tip">
        <strong>Tips dari Kakak!</strong>
        <p>Sebelum mengumpulkan jawaban, periksa kembali satuan dan pangkatnya:
          panjang menggunakan <b>cm</b>, luas permukaan menggunakan <b>cm²</b>,
          dan volume menggunakan <b>cm³</b>. Jangan sampai tertukar, ya!</p>
      </div>
    `;

    if (formulaExampleCard?.parentElement) {
      formulaExampleCard.insertAdjacentElement("afterend", unitGuide);
    } else if (formulaResultColumn) {
      formulaResultColumn.appendChild(unitGuide);
    } else if (formulaView) {
      formulaView.appendChild(unitGuide);
    }
  }

  if (formulaChoiceGroup && !formulaChoiceGroup.querySelector('[data-formula-mode="frame"]')) {
    const frameButton = document.createElement("button");
    frameButton.type = "button";
    frameButton.className = "formula-choice";
    frameButton.dataset.formulaMode = "frame";
    frameButton.setAttribute("aria-pressed", "false");
    frameButton.innerHTML =
      '<span class="formula-choice-icon frame-icon" aria-hidden="true">⌗</span>' +
      "<strong>Panjang Kerangka</strong><small>Total panjang 12 rusuk</small>";
    formulaChoiceGroup.appendChild(frameButton);
  }

  function clampDimension(value) {
    return Math.min(20, Math.max(1, Number(value) || 1));
  }
  function updateBalokFormula(changedKey, rawValue) {
    const values = {};
    dimensions.forEach(({key}) => {
      const input = document.getElementById(`balok${key}Input`);
      const range = document.getElementById(`balok${key}Range`);
      let value = clampDimension(changedKey === key ? rawValue : (input?.value || range?.value || 1));
      if (input) input.value = String(value);
      if (range) range.value = String(value);
      values[key] = value;
    });
    const p = values.Length, l = values.Width, t = values.Height;
    updateBalokDimensionLabels(values);
    const volume = p * l * t;
    const area = 2 * (p * l + p * t + l * t);
    const frame = 4 * (p + l + t);
    const isVolume = formulaMode === "volume";
    const isArea = formulaMode === "area";
    const isFrame = formulaMode === "frame";
    const resultValue = isVolume ? volume : isArea ? area : frame;
    const resultUnit = isVolume ? "cm³" : isArea ? "cm²" : "cm";
    const kicker = document.getElementById("balokFormulaKicker");
    const equation = document.getElementById("balokFormulaEquation");
    const explanation = document.getElementById("balokFormulaExplanation");
    const calculation = document.getElementById("balokFormulaCalculation");
    const answerLabel = document.getElementById("balokFormulaAnswerLabel");
    const answer = document.getElementById("balokFormulaAnswer");
    const exampleSide = document.getElementById("balokExampleSide");
    const exampleText = document.getElementById("balokExampleText");
    if (kicker) kicker.textContent = isVolume
      ? "RUMUS VOLUME"
      : isArea
        ? "RUMUS LUAS PERMUKAAN"
        : "RUMUS PANJANG KERANGKA";
    if (equation) {
      equation.textContent = isVolume
        ? "V = p × l × t"
        : isArea
          ? "L = 2 × ((p × l) + (p × t) + (l × t))"
          : "K = 4 × (p + l + t)";
      equation.classList.toggle("is-area-formula", isArea);
    }
    if (explanation) explanation.textContent = isVolume
      ? "Kalikan panjang, lebar, dan tinggi untuk mengetahui isi ruang balok."
      : isArea
        ? "Jumlahkan luas tiga pasang sisi yang berhadapan, kemudian kalikan dua."
        : "Jumlahkan panjang, lebar, dan tinggi, kemudian kalikan empat untuk memperoleh total panjang seluruh 12 rusuk balok.";
    if (calculation) calculation.textContent = isVolume
      ? `V = ${p} × ${l} × ${t} = ${volume}`
      : isArea
        ? `L = 2 × ((${p} × ${l}) + (${p} × ${t}) + (${l} × ${t})) = ${area}`
        : `K = 4 × (${p} + ${l} + ${t}) = ${frame}`;
    if (answerLabel) answerLabel.textContent = isVolume
      ? "Volume balok"
      : isArea
        ? "Luas permukaan balok"
        : "Panjang kerangka balok";
    if (answer) answer.textContent = `${resultValue.toLocaleString("id-ID")} ${resultUnit}`;
    if (exampleSide) exampleSide.textContent = `${p} × ${l} × ${t} cm`;
    if (exampleText) exampleText.textContent = isVolume
      ? `Jika ukuran balok ${p} cm × ${l} cm × ${t} cm, volumenya adalah ${volume.toLocaleString("id-ID")} cm³.`
      : isArea
        ? `Jika ukuran balok ${p} cm × ${l} cm × ${t} cm, luas seluruh permukaannya adalah ${area.toLocaleString("id-ID")} cm².`
        : `Jika ukuran balok ${p} cm × ${l} cm × ${t} cm, total panjang seluruh rusuknya adalah ${frame.toLocaleString("id-ID")} cm.`;
  }
  dimensions.forEach(({key}) => {
    document.getElementById(`balok${key}Range`)?.addEventListener("input", (event) => updateBalokFormula(key, event.target.value));
    document.getElementById(`balok${key}Input`)?.addEventListener("input", (event) => updateBalokFormula(key, event.target.value));
  });
  view.querySelectorAll("[data-formula-mode]").forEach((button) => button.addEventListener("click", () => {
    formulaMode = button.dataset.formulaMode;
    view.querySelectorAll("[data-formula-mode]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    updateBalokFormula();
  }));
  updateBalokFormula();

  setBuildState("whole");
  chooseMode("face");

  window.openBalokMaterial = openBalok;
})();
