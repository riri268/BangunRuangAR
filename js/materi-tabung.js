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
    const allViews = [
      document.getElementById("dashboardView"), document.getElementById("materiView"),
      document.getElementById("exploreView"), document.getElementById("videoView"),
      document.getElementById("latihanView"), document.getElementById("kuisView"),
      document.getElementById("kubusView"), document.getElementById("balokView"),
      document.getElementById("prismaView"), document.getElementById("limasView"),
      document.getElementById("tabungView")
    ].filter(Boolean);
    allViews.forEach((item) => {
      item.classList.add("app-page-hidden");
      item.setAttribute("aria-hidden", "true");
    });
    view.classList.remove("app-page-hidden");
    view.removeAttribute("aria-hidden");
    document.body.classList.remove("page-materi","page-kubus","page-balok","page-prisma","page-limas","page-tabung");
    document.body.classList.add("page-tabung");
    document.querySelectorAll(".nav-link").forEach((link) => {
      const active = link.dataset.page === "Materi";
      link.classList.toggle("active", active);
      link.setAttribute("aria-current", active ? "page" : "false");
    });
    document.getElementById("sidebar")?.classList.remove("open");
    document.body.classList.remove("sidebar-open");
    window.scrollTo({top:0,behavior:"smooth"});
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
  $("#tabungBack").addEventListener("click",() => {
    view.classList.add("app-page-hidden");
    view.setAttribute("aria-hidden","true");
    document.body.classList.remove("page-tabung");
    document.body.classList.add("page-materi");
    document.getElementById("materiView")?.classList.remove("app-page-hidden");
    document.getElementById("materiView")?.removeAttribute("aria-hidden");
    window.scrollTo({top:0,behavior:"smooth"});
  });

  const parts = {
    bases: {title:"Alas dan Tutup",desc:"Tabung memiliki dua sisi datar berbentuk lingkaran yang sama besar dan sejajar, yaitu alas dan tutup.",fact:"2 sisi datar berbentuk lingkaran",kicker:"SOROTAN MERAH MUDA",model:"tabung_materi_alas_tutup.glb"},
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
  function updateFormula() {
    const r = Number($("#tabungRadius").value), t = Number($("#tabungHeight").value);
    const pi = 22/7;
    const volume = pi*r*r*t;
    const surface = 2*pi*r*(r+t);
    $("#tabungRadiusValue").textContent = `${r} cm`;
    $("#tabungHeightValue").textContent = `${t} cm`;
    const exampleRadius = $("#tabungExampleRadius");
    const exampleHeight = $("#tabungExampleHeight");
    if (exampleRadius) exampleRadius.textContent = `${r} cm`;
    if (exampleHeight) exampleHeight.textContent = `${t} cm`;
    if (activeCalc === "volume") {
      $("[data-tabung-calc='volume']").setAttribute("aria-pressed", "true");
      $("[data-tabung-calc='surface']").setAttribute("aria-pressed", "false");
      $("#tabungEquationKicker").textContent = "RUMUS VOLUME";
      $("#tabungEquation").textContent = "V = π × r² × t";
      $("#tabungEquationHelp").textContent = "Volume adalah banyaknya ruang yang dapat diisi di dalam tabung.";
      $("#tabungCalculation").textContent = `V = 22/7 × ${r}² × ${t}`;
      $("#tabungAnswerLabel").textContent = "Volume tabung";
      $("#tabungAnswer").textContent = `${fmt(volume)} cm³`;
      $("#tabungExampleText").textContent = `Dengan jari-jari ${r} cm dan tinggi ${t} cm, volume tabung adalah ${fmt(volume)} cm³.`;
    } else {
      $("[data-tabung-calc='volume']").setAttribute("aria-pressed", "false");
      $("[data-tabung-calc='surface']").setAttribute("aria-pressed", "true");
      $("#tabungEquationKicker").textContent = "RUMUS LUAS PERMUKAAN";
      $("#tabungEquation").textContent = "L = 2 × π × r × (r + t)";
      $("#tabungEquationHelp").textContent = "Luas permukaan merupakan jumlah luas dua lingkaran dan selimut tabung.";
      $("#tabungCalculation").textContent = `L = 2 × 22/7 × ${r} × (${r} + ${t})`;
      $("#tabungAnswerLabel").textContent = "Luas permukaan";
      $("#tabungAnswer").textContent = `${fmt(surface)} cm²`;
      $("#tabungExampleText").textContent = `Dengan jari-jari ${r} cm dan tinggi ${t} cm, luas permukaan tabung adalah ${fmt(surface)} cm².`;
    }
  }
  $("#tabungRadius").addEventListener("input",updateFormula);
  $("#tabungHeight").addEventListener("input",updateFormula);
  $$("[data-tabung-calc]").forEach((button) => button.addEventListener("click",() => {
    activeCalc = button.dataset.tabungCalc;
    $$("[data-tabung-calc]").forEach((b) => b.classList.toggle("is-active",b===button));
    updateFormula();
  }));
  updateFormula();
})();
