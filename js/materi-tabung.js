/* Materi Tabung — interaksi tahapan, unsur, jaring-jaring, dan rumus. */
(() => {
  const view = document.getElementById("tabungView");
  if (!view || view.dataset.bound === "true") return;
  view.dataset.bound = "true";

  const stages = ["observe", "shape", "build", "formula"];
  let activeStage = "observe";
  let activeCalc = "volume";
  const $ = (selector) => view.querySelector(selector);
  const $$ = (selector) => [...view.querySelectorAll(selector)];
  const toast = (message) => window.showToast?.(message);

  function openTabungMaterial() {
    if (typeof window.openMaterialDetail === "function") {
      window.openMaterialDetail("tabungView", "page-tabung");
    } else {
      view.classList.remove("app-page-hidden");
      view.removeAttribute("aria-hidden");
      view.style.removeProperty("display");
      document.body.classList.remove("page-materi", "page-kubus", "page-balok", "page-prisma", "page-limas", "page-kerucut", "page-bola");
      document.body.classList.add("page-tabung");
    }
    showStage("observe");
  }
  window.openTabungMaterial = openTabungMaterial;

  function showStage(stage) {
    activeStage = stage;
    $$("[data-tabung-panel]").forEach((panel) => panel.hidden = panel.dataset.tabungPanel !== stage);
    $$("[data-tabung-step]").forEach((button) => button.classList.toggle("is-active",button.dataset.tabungStep === stage));
    const index = stages.indexOf(stage);
    $$(".tabung-progress-dots span").forEach((dot,i) => dot.classList.toggle("active",i===index));
    $(".tabung-progress-dots")?.setAttribute("aria-label",`Tahap ${index+1} dari 4`);
    $("#tabungNext").textContent = index === 3 ? "↺" : "➜";
    $("#tabungNext").setAttribute("aria-label",index === 3 ? "Kembali ke tahap pertama" : "Lanjut ke tahap berikutnya");
    if (stage === "shape") {
      const model = $("#tabungInteractiveModel");
      if (model) { model.setAttribute("auto-rotate",""); model.setAttribute("camera-controls",""); }
    }
    window.dispatchEvent(new CustomEvent("tabung:stage", { detail: { stage } }));
  }
  $$("[data-tabung-step]").forEach((button) => button.addEventListener("click",() => showStage(button.dataset.tabungStep)));
  $$("[data-tabung-next]").forEach((button) => button.addEventListener("click",() => showStage(button.dataset.tabungNext)));
  $("#tabungNext").addEventListener("click",() => showStage(stages[(stages.indexOf(activeStage)+1)%stages.length]));
  $("#tabungBack").addEventListener("click", () => {
    if (typeof window.navigateToPage === "function") {
      window.navigateToPage("Materi");
    } else {
      view.classList.add("app-page-hidden");
      view.setAttribute("aria-hidden", "true");
      view.style.setProperty("display", "none", "important");
      document.body.classList.remove("page-tabung");
      document.body.classList.add("page-materi");
    }
  });

  const parts = {
    bases: {title:"Alas dan Tutup",desc:"Tabung memiliki dua sisi datar berbentuk lingkaran yang sama besar dan sejajar, yaitu alas dan tutup.",fact:"2 sisi datar berbentuk lingkaran",kicker:"SOROTAN BIRU DAN OREN",model:"tabung_materi_alas_tutup.glb"},
    side: {title:"Selimut Tabung",desc:"Selimut merupakan sisi lengkung yang menghubungkan alas dan tutup. Jika dibuka, bentuknya menjadi persegi panjang.",fact:"1 sisi lengkung",kicker:"SOROTAN PINK",model:"tabung_materi_sisi.glb"},
    edge: {title:"Rusuk Lengkung",desc:"Tabung mempunyai dua rusuk lengkung, yaitu lingkaran pada pertemuan selimut dengan alas dan tutup.",fact:"2 rusuk lengkung",kicker:"SOROTAN BIRU",model:"tabung_materi_rusuk.glb"}
  };

  const tabungModelPath = (filename) => `assets/models/materi/tabung/${filename}`;
  const tabungInteractiveModel = $("#tabungInteractiveModel");
  const TABUNG_ROTATION_SPEED = "16deg"; // disamakan dengan materi Kubus

  function enableTabungAutoRotate() {
    const model = tabungInteractiveModel;
    if (!model || activeStage !== "shape") return;
    model.setAttribute("camera-controls", "");
    model.setAttribute("auto-rotate-delay", "0");
    model.setAttribute("rotation-per-second", TABUNG_ROTATION_SPEED);
    model.setAttribute("auto-rotate", "");
    model.autoRotate = true;
    model.rotationPerSecond = TABUNG_ROTATION_SPEED;
  }

  function selectTabungPart(button) {
    const partKey = button.dataset.tabungPart;
    const part = parts[partKey];
    if (!part) return;

    $$("[data-tabung-part]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    $("#tabungPartTitle").textContent = part.title;
    $("#tabungPartDescription").textContent = part.desc;
    $("#tabungPartFact").textContent = part.fact;
    $("#tabungPartKicker").textContent = part.kicker;

    // Ketiga GLB memakai geometri, posisi, dan skala yang sama. Vertex color
    // pada tiap mesh menjaga komponen lain tetap pastel ketika satu unsur disorot.
    const nextModel = tabungModelPath(part.model);
    if (tabungInteractiveModel && tabungInteractiveModel.getAttribute("src") !== nextModel) {
      tabungInteractiveModel.setAttribute("src", nextModel);
    }
    // Pergantian GLB dapat mereset sebagian properti model-viewer. Aktifkan
    // kembali rotasi setelah model baru selesai dimuat.
    if (tabungInteractiveModel) {
      enableTabungAutoRotate();
      requestAnimationFrame(() => requestAnimationFrame(enableTabungAutoRotate));
    }
  }

  $$("[data-tabung-part]").forEach((button) => {
    button.addEventListener("click", () => selectTabungPart(button));
  });

  // Pastikan sorotan awal sama dengan tombol Alas & Tutup yang aktif.
  const initialPartButton = $('[data-tabung-part="bases"]');
  if (initialPartButton) selectTabungPart(initialPartButton);

  // Kontrol zoom mengikuti pola kontrol model pada materi Kubus.
  const tabungShapeModel = $("#tabungInteractiveModel");
  $$("[data-tabung-zoom]").forEach((button) => button.addEventListener("click", () => {
    if (!tabungShapeModel || typeof tabungShapeModel.getCameraOrbit !== "function") return;
    const action = button.dataset.tabungZoom;
    if (action === "reset") {
      tabungShapeModel.setAttribute("camera-orbit", "35deg 72deg 3.4m");
      tabungShapeModel.setAttribute("field-of-view", "32deg");
      tabungShapeModel.autoRotate = true;
      return;
    }
    const orbit = tabungShapeModel.getCameraOrbit();
    const radius = action === "in" ? Math.max(2.2, orbit.radius * 0.85) : Math.min(6, orbit.radius * 1.15);
    const toDeg = (value) => `${(value * 180 / Math.PI).toFixed(2)}deg`;
    tabungShapeModel.setAttribute("camera-orbit", `${toDeg(orbit.theta)} ${toDeg(orbit.phi)} ${radius.toFixed(2)}m`);
  }));

  // Saat tahap bentuk dibuka atau GLB selesai dimuat, aktifkan kembali rotasi
  // otomatis dengan orbit yang sama seperti materi Kubus.
  if (tabungInteractiveModel) {
    tabungInteractiveModel.addEventListener("load", enableTabungAutoRotate);
    tabungInteractiveModel.addEventListener("model-visibility", (event) => {
      if (event.detail?.visible && activeStage === "shape") enableTabungAutoRotate();
    });
  }

  const buildCopy = {
    solid: {
      kicker: "BENTUK AWAL", title: "Tabung Utuh",
      text: "Tabung tersusun dari dua sisi datar berbentuk lingkaran, yaitu alas dan tutup, serta satu sisi lengkung yang disebut selimut.",
      fact: "3 sisi • 2 rusuk lengkung • 0 titik sudut",
      caption: "Tabung utuh — dua lingkaran dan satu selimut membentuk bangun ruang."
    },
    explode: {
      kicker: "PROSES PEMBONGKARAN", title: "Bagian Tabung Terpisah",
      text: "Tutup bergerak ke atas dan alas bergerak ke bawah. Selimut tetap di tengah sehingga ketiga bagian tabung dapat diamati dengan jelas.",
      fact: "2 lingkaran + 1 selimut",
      caption: "Tutup dan alas terangkat menjauh dari selimut tabung."
    },
    net: {
      kicker: "BENTUK JARING-JARING", title: "Jaring-jaring Tabung",
      text: "Selimut dibentangkan menjadi persegi panjang. Panjangnya sama dengan keliling lingkaran alas, sedangkan lebarnya sama dengan tinggi tabung. Dua lingkaran menjadi alas dan tutup.",
      fact: "1 persegi panjang + 2 lingkaran",
      caption: "Jaring-jaring tabung — satu persegi panjang dan dua lingkaran."
    },
    rebuild: {
      kicker: "MENYUSUN KEMBALI", title: "Tabung Terbentuk Kembali",
      text: "Alas dan tutup bergerak kembali mendekati selimut hingga membentuk tabung utuh seperti semula.",
      fact: "3 sisi • 2 rusuk lengkung • 0 titik sudut",
      caption: "Berhasil! Bagian-bagian kembali membentuk tabung utuh."
    }
  };

  const buildButtons = $$('[data-tabung-build]');
  const buildStage = $('#tabungBuildStage');
  let buildMode = 'solid';

  function updateBuildCopy(mode) {
    const info = buildCopy[mode] || buildCopy.solid;
    buildButtons.forEach((button) => {
      const active = button.dataset.tabungBuild === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $('#tabungBuildKicker').textContent = info.kicker;
    $('#tabungBuildTitle').textContent = info.title;
    $('#tabungBuildText').textContent = info.text;
    $('#tabungBuildFact').textContent = info.fact;
    $('#tabungBuildCaption').textContent = info.caption;
  }

  function setBuildState(mode) {
    if (!buildCopy[mode] || !buildStage) return;
    buildMode = mode;
    updateBuildCopy(mode);
    buildStage.dataset.buildState = mode === 'solid' || mode === 'rebuild' ? 'whole' : mode;
    // Three.js controls the actual 3D geometry. The legacy CSS illustration is
    // no longer used for rendering or animation.
    window.dispatchEvent(new CustomEvent('tabung:build-mode', { detail: { mode } }));
  }

  buildButtons.forEach((button) => {
    button.addEventListener('click', () => setBuildState(button.dataset.tabungBuild));
  });
  setBuildState('solid');

  const fmt = (value) => new Intl.NumberFormat("id-ID",{maximumFractionDigits:2}).format(value);
  const fractionPi = '<span class="tabung-math-fraction" aria-label="dua puluh dua per tujuh"><span>22</span><span>7</span></span>';
  const formulaInfo = {
    volume: {
      kicker:"RUMUS VOLUME", equation:"V = π × r² × t",
      help:"Volume menunjukkan banyaknya ruang yang dapat diisi di dalam tabung.",
      label:"Volume tabung", unit:"cm³", note:"Volume diperoleh dengan mengalikan luas alas lingkaran dengan tinggi tabung.",
      parts:[["π",`Konstanta lingkaran (π ≈ ${fractionPi})`],["r","Jari-jari alas tabung"],["t","Tinggi tabung"]],
      example:"Volume tabung"
    },
    lateral: {
      kicker:"RUMUS LUAS SELIMUT", equation:"Lₛ = 2 × π × r × t",
      help:"Luas selimut adalah luas sisi lengkung tabung jika dibentangkan menjadi persegi panjang.",
      label:"Luas selimut tabung", unit:"cm²", note:"Panjang persegi panjang sama dengan keliling alas (2 × π × r), sedangkan lebarnya sama dengan tinggi tabung.",
      parts:[["2 × π × r","Keliling lingkaran alas"],["t","Tinggi tabung"],["Lₛ","Luas sisi lengkung saja"]],
      example:"Luas selimut tabung"
    },
    base: {
      kicker:"RUMUS LUAS ALAS / TUTUP", equation:"Lₐ = π × r²",
      help:"Alas dan tutup tabung berbentuk dua lingkaran yang sama besar. Rumus ini menghitung luas satu lingkaran.",
      label:"Luas satu alas / tutup", unit:"cm²", note:"Jika yang dihitung alas dan tutup sekaligus, kalikan luas satu lingkaran dengan 2.",
      parts:[["π",`Konstanta lingkaran (π ≈ ${fractionPi})`],["r²","Jari-jari × jari-jari"],["Lₐ","Luas satu lingkaran"]],
      example:"Luas satu lingkaran alas"
    },
    closed: {
      kicker:"RUMUS LUAS PERMUKAAN TERTUTUP", equation:"Lₚ = 2 × π × r × (r + t)",
      help:"Tabung tertutup memiliki alas, tutup, dan selimut. Luas permukaannya adalah jumlah luas ketiga bagian tersebut.",
      label:"Luas permukaan tabung tertutup", unit:"cm²", note:"Rumus ini menghitung dua lingkaran (alas dan tutup) ditambah satu selimut tabung.",
      parts:[["2 × π × r²","Luas alas dan tutup"],["2 × π × r × t","Luas selimut"],["Lₚ","Jumlah seluruh sisi"]],
      example:"Luas permukaan tabung tertutup"
    },
    open: {
      kicker:"RUMUS LUAS PERMUKAAN TERBUKA", equation:"Lₚ = π × r² + 2 × π × r × t",
      help:"Tabung terbuka tanpa tutup memiliki satu alas dan satu selimut. Karena tidak memiliki tutup, luas tutup tidak dihitung.",
      label:"Luas permukaan tabung tanpa tutup", unit:"cm²", note:"Gunakan rumus ini untuk benda berbentuk tabung yang terbuka di bagian atas, misalnya wadah atau kaleng tanpa penutup.",
      parts:[["π × r²","Luas satu alas"],["2 × π × r × t","Luas selimut"],["Tanpa tutup","Lingkaran atas tidak dihitung"]],
      example:"Luas permukaan tabung tanpa tutup"
    }
  };

  // Penanda ukuran pada model rumus Tabung.
  // GLB dipertahankan apa adanya; hanya dua garis ukur yang ditambahkan
  // sebagai overlay dan diproyeksikan mengikuti kamera, seperti pada Limas.
  const tabungFormulaModel = $("#tabungFormulaModel");
  const tabungMeasureEntries = {};
  let tabungMeasureSvg = null;
  let tabungMeasureResizeObserver = null;
  let tabungMeasureFrame = 0;
  let tabungBoundsRetry = 0;

  const TABUNG_MODEL_FALLBACK = {
    center: [0, 0, 0],
    radius: 0.798,
    halfHeight: 0.9395
  };

  function setupTabungMeasurementOverlay() {
    const mv = tabungFormulaModel;
    if (!mv || mv.dataset.dimensionOverlayReady === "true") return false;

    const stage = mv.closest(".tabung-formula-visual");
    if (!stage) return false;

    // Model tidak berputar otomatis agar penanda ukuran mudah diamati.
    // Pengguna tetap dapat memutar dan memperbesar model secara manual.
    mv.removeAttribute("auto-rotate");
    mv.removeAttribute("auto-rotate-delay");
    mv.removeAttribute("rotation-per-second");
    mv.setAttribute("camera-controls", "");
    mv.setAttribute("camera-orbit", "35deg 72deg 3.4m");
    mv.setAttribute("min-camera-orbit", "auto 20deg 2.5m");
    mv.setAttribute("max-camera-orbit", "auto 110deg 6m");

    // Bersihkan penanda versi sebelumnya agar tidak ada label/titik ganda.
    mv.querySelectorAll(
      ".tabung-measure-anchor, .tabung-dimension-anchor, .tabung-dimension-hotspot"
    ).forEach(node => node.remove());
    stage.querySelectorAll(
      ".tabung-measure-overlay, .tabung-measure-label, .tabung-dimension-lines, .tabung-dimension-label"
    ).forEach(node => node.remove());

    const svgNS = "http://www.w3.org/2000/svg";
    tabungMeasureSvg = document.createElementNS(svgNS, "svg");
    tabungMeasureSvg.setAttribute("class", "tabung-dimension-lines");
    tabungMeasureSvg.setAttribute("aria-hidden", "true");
    tabungMeasureSvg.setAttribute("preserveAspectRatio", "none");
    stage.appendChild(tabungMeasureSvg);

    const definitions = [
      {
        id: "radius",
        color: "blue",
        title: "JARI-JARI (r)",
        // Garis pada bidang lingkaran alas: dari pusat ke tepi.
        labelOffset: [-26, -17]
      },
      {
        id: "height",
        color: "orange",
        title: "TINGGI (t)",
        // Garis tegak di sumbu tengah tabung.
        labelOffset: [40, 0]
      }
    ];

    definitions.forEach(item => {
      const start = document.createElement("span");
      start.slot = `hotspot-tabung-${item.id}-start`;
      start.className = "tabung-dimension-anchor";
      start.dataset.normal = "0 0 1";
      start.setAttribute("data-visibility-attribute", "visible");

      const end = document.createElement("span");
      end.slot = `hotspot-tabung-${item.id}-end`;
      end.className = "tabung-dimension-anchor";
      end.dataset.normal = "0 0 1";
      end.setAttribute("data-visibility-attribute", "visible");

      mv.append(start, end);

      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("class", `tabung-dimension-line ${item.color}`);
      line.setAttribute("opacity", "0");
      tabungMeasureSvg.appendChild(line);

      const startDot = document.createElementNS(svgNS, "circle");
      startDot.setAttribute("class", `tabung-dimension-dot ${item.color}`);
      startDot.setAttribute("r", "4.2");
      startDot.setAttribute("opacity", "0");
      tabungMeasureSvg.appendChild(startDot);

      const endDot = document.createElementNS(svgNS, "circle");
      endDot.setAttribute("class", `tabung-dimension-dot ${item.color}`);
      endDot.setAttribute("r", "4.2");
      endDot.setAttribute("opacity", "0");
      tabungMeasureSvg.appendChild(endDot);

      const label = document.createElement("div");
      label.className = `tabung-dimension-label ${item.color}`;
      label.setAttribute("aria-hidden", "true");
      label.textContent = `${item.title} · — cm`;
      stage.appendChild(label);

      tabungMeasureEntries[item.id] = {
        ...item,
        startSlot: start.slot,
        endSlot: end.slot,
        line,
        startDot,
        endDot,
        label
      };
    });

    mv.dataset.dimensionOverlayReady = "true";

    const project = () => {
      if (!mv.isConnected || !stage.isConnected ||
          typeof mv.queryHotspot !== "function" || !tabungMeasureSvg) return;

      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      tabungMeasureSvg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      tabungMeasureSvg.setAttribute("width", String(rect.width));
      tabungMeasureSvg.setAttribute("height", String(rect.height));

      Object.values(tabungMeasureEntries).forEach(entry => {
        const a = mv.queryHotspot(entry.startSlot)?.canvasPosition;
        const b = mv.queryHotspot(entry.endSlot)?.canvasPosition;
        const valid = a && b &&
          Number.isFinite(a.x) && Number.isFinite(a.y) &&
          Number.isFinite(b.x) && Number.isFinite(b.y);

        if (!valid) {
          entry.line.setAttribute("opacity", "0");
          entry.startDot.setAttribute("opacity", "0");
          entry.endDot.setAttribute("opacity", "0");
          entry.label.style.opacity = "0";
          return;
        }

        entry.line.setAttribute("x1", a.x);
        entry.line.setAttribute("y1", a.y);
        entry.line.setAttribute("x2", b.x);
        entry.line.setAttribute("y2", b.y);
        entry.line.setAttribute("opacity", "1");

        entry.startDot.setAttribute("cx", a.x);
        entry.startDot.setAttribute("cy", a.y);
        entry.startDot.setAttribute("opacity", "1");
        entry.endDot.setAttribute("cx", b.x);
        entry.endDot.setAttribute("cy", b.y);
        entry.endDot.setAttribute("opacity", "1");

        // Label HTML diproyeksikan pada posisi garis, tidak ditumpuk di origin.
        const rawX = (a.x + b.x) / 2 + entry.labelOffset[0];
        const rawY = (a.y + b.y) / 2 + entry.labelOffset[1];
        const halfW = Math.max(44, entry.label.offsetWidth / 2);
        const halfH = Math.max(14, entry.label.offsetHeight / 2);
        const x = Math.max(halfW + 5, Math.min(rect.width - halfW - 5, rawX));
        const y = Math.max(halfH + 5, Math.min(rect.height - halfH - 5, rawY));
        entry.label.style.left = `${x}px`;
        entry.label.style.top = `${y}px`;
        entry.label.style.opacity = "1";
      });
    };

    const schedule = () => {
      cancelAnimationFrame(tabungMeasureFrame);
      tabungMeasureFrame = requestAnimationFrame(() => {
        requestAnimationFrame(project);
      });
    };

    [
      "load", "camera-change", "resize", "slotchange",
      "model-visibility"
    ].forEach(eventName => mv.addEventListener(eventName, schedule));

    if (typeof ResizeObserver !== "undefined") {
      tabungMeasureResizeObserver = new ResizeObserver(schedule);
      tabungMeasureResizeObserver.observe(stage);
    }

    mv._scheduleTabungDimensionProjection = schedule;
    schedule();
    return true;
  }

  function updateTabungMeasurementAnchors() {
    const mv = tabungFormulaModel;
    if (!mv) return;

    if (!setupTabungMeasurementOverlay() &&
        mv.dataset.dimensionOverlayReady !== "true") return;

    let center = TABUNG_MODEL_FALLBACK.center;
    let radius = TABUNG_MODEL_FALLBACK.radius;
    let halfHeight = TABUNG_MODEL_FALLBACK.halfHeight;

    // Ambil ukuran aktual GLB melalui API publik model-viewer.
    try {
      if (typeof mv.getBoundingBoxCenter === "function" &&
          typeof mv.getDimensions === "function") {
        const c = mv.getBoundingBoxCenter();
        const d = mv.getDimensions();
        const read = (value, key, index) =>
          Number.isFinite(value?.[key]) ? value[key] :
          (Number.isFinite(value?.[index]) ? value[index] : NaN);

        const cx = read(c, "x", 0);
        const cy = read(c, "y", 1);
        const cz = read(c, "z", 2);
        const sx = read(d, "x", 0);
        const sy = read(d, "y", 1);
        const sz = read(d, "z", 2);

        if ([cx, cy, cz, sx, sy, sz].every(Number.isFinite) &&
            sx > 0 && sy > 0 && sz > 0) {
          center = [cx, cy, cz];
          radius = Math.min(sx, sz) / 2;
          halfHeight = sy / 2;
          tabungBoundsRetry = 0;
        } else if (!mv.loaded && tabungBoundsRetry++ < 120) {
          requestAnimationFrame(updateTabungMeasurementAnchors);
          return;
        }
      }
    } catch (_) {
      if (!mv.loaded && tabungBoundsRetry++ < 120) {
        requestAnimationFrame(updateTabungMeasurementAnchors);
        return;
      }
    }

    const [cx, cy, cz] = center;
    const topY = cy + halfHeight;
    const bottomY = cy - halfHeight;

    // Arah garis mengikuti sisi depan kamera agar selalu terlihat saat diputar.
    let theta = 35 * Math.PI / 180;
    try {
      const orbit = mv.getCameraOrbit?.();
      if (orbit && Number.isFinite(orbit.theta)) theta = orbit.theta;
    } catch (_) {}

    const frontX = Math.sin(theta);
    const frontZ = Math.cos(theta);

    // Biru: jari-jari lingkaran alas, dari pusat alas menuju keliling.
    const radiusStart = [cx, bottomY, cz];
    const radiusEnd = [
      cx + frontX * radius * 0.92,
      bottomY,
      cz + frontZ * radius * 0.92
    ];

    // Oren: tinggi tabung, tegak lurus dari pusat alas ke pusat tutup.
    const heightStart = [cx, bottomY, cz];
    const heightEnd = [cx, topY, cz];

    const setPosition = (slot, point) => {
      const anchor = mv.querySelector(`[slot="${slot}"]`);
      if (anchor) {
        anchor.dataset.position = point.map(value => Number(value).toFixed(4)).join(" ");
      }
    };

    const radiusEntry = tabungMeasureEntries.radius;
    const heightEntry = tabungMeasureEntries.height;
    if (!radiusEntry || !heightEntry) return;

    setPosition(radiusEntry.startSlot, radiusStart);
    setPosition(radiusEntry.endSlot, radiusEnd);
    setPosition(heightEntry.startSlot, heightStart);
    setPosition(heightEntry.endSlot, heightEnd);

    const radiusValue = Number($("#tabungRadius")?.value || 7);
    const heightValue = Number($("#tabungHeight")?.value || 10);
    radiusEntry.label.textContent = `JARI-JARI (r) · ${radiusValue} cm`;
    heightEntry.label.textContent = `TINGGI (t) · ${heightValue} cm`;

    mv._scheduleTabungDimensionProjection?.();
  }

  function updateTabungMeasureLabels(radius, height) {
    const radiusLabel = tabungMeasureEntries.radius?.label;
    const heightLabel = tabungMeasureEntries.height?.label;
    if (radiusLabel) radiusLabel.textContent = `JARI-JARI (r) · ${radius} cm`;
    if (heightLabel) heightLabel.textContent = `TINGGI (t) · ${height} cm`;
  }

  if (tabungFormulaModel) {
    const initialize = () => {
      setupTabungMeasurementOverlay();
      updateTabungMeasurementAnchors();
    };

    tabungFormulaModel.addEventListener("load", initialize);
    tabungFormulaModel.addEventListener("camera-change", updateTabungMeasurementAnchors);
    tabungFormulaModel.addEventListener("resize", updateTabungMeasurementAnchors);
    tabungFormulaModel.addEventListener("slotchange", () =>
      tabungFormulaModel._scheduleTabungDimensionProjection?.()
    );

    window.addEventListener("resize", updateTabungMeasurementAnchors);
    window.addEventListener("tabung:stage", event => {
      if (event.detail?.stage === "formula") {
        requestAnimationFrame(() => requestAnimationFrame(initialize));
      }
    });

    if (customElements.get("model-viewer")) {
      initialize();
      if (tabungFormulaModel.loaded) requestAnimationFrame(initialize);
    } else {
      customElements.whenDefined("model-viewer").then(initialize);
    }
  }

  function updateFormula() {
    const r = Number($("#tabungRadius").value), t = Number($("#tabungHeight").value);
    updateTabungMeasureLabels(r, t);
    const pi = 22/7;
    const values = {
      volume: pi*r*r*t,
      lateral: 2*pi*r*t,
      base: pi*r*r,
      closed: 2*pi*r*(r+t),
      open: pi*r*r + 2*pi*r*t
    };
    const info = formulaInfo[activeCalc] || formulaInfo.volume;
    const value = values[activeCalc] ?? values.volume;
    $("#tabungRadiusValue").textContent = `${r} cm`;
    $("#tabungHeightValue").textContent = `${t} cm`;
    const exampleRadius = $("#tabungExampleRadius");
    const exampleHeight = $("#tabungExampleHeight");
    if (exampleRadius) exampleRadius.textContent = `${r} cm`;
    if (exampleHeight) exampleHeight.textContent = `${t} cm`;

    $$('[data-tabung-calc]').forEach((button) => {
      const active = button.dataset.tabungCalc === activeCalc;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $("#tabungEquationKicker").textContent = info.kicker;
    $("#tabungEquation").textContent = info.equation;
    $("#tabungEquationHelp").textContent = info.help;
    const substitutions = {
      volume:`V = ${fractionPi} × ${r}² × ${t}`,
      lateral:`Lₛ = 2 × ${fractionPi} × ${r} × ${t}`,
      base:`Lₐ = ${fractionPi} × ${r}²`,
      closed:`Lₚ = 2 × ${fractionPi} × ${r} × (${r} + ${t})`,
      open:`Lₚ = ${fractionPi} × ${r}² + 2 × ${fractionPi} × ${r} × ${t}`
    };
    $("#tabungCalculation").innerHTML = `${substitutions[activeCalc]} = ${fmt(value)}`;
    $("#tabungAnswerLabel").textContent = info.label;
    $("#tabungAnswer").textContent = `${fmt(value)} ${info.unit}`;
    $("#tabungFormulaParts").innerHTML = info.parts.map(([term,desc]) => `<div><strong>${term}</strong><span>${desc}</span></div>`).join('');
    $("#tabungFormulaNote").textContent = info.note;
    $("#tabungExampleText").textContent = `Dengan jari-jari ${r} cm dan tinggi ${t} cm, ${info.example.toLowerCase()} adalah ${fmt(value)} ${info.unit}.`;
  }
  $("#tabungRadius").addEventListener("input",updateFormula);
  $("#tabungHeight").addEventListener("input",updateFormula);
  $$('[data-tabung-calc]').forEach((button) => button.addEventListener('click',() => {
    activeCalc = button.dataset.tabungCalc;
    updateFormula();
  }));
  updateFormula();
})();
