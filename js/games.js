/* BangunRuang Adventure — Games-only interactive prototype */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const STORE = "bangunruangAdventure.v1";
  const ASSET = "assets/images/games/";
  const shapes = (window.BR_GAMES_SHAPES = window.BR_GAMES_SHAPES || {});
  const modes = {
    spatial: {
      name: "Spatial Explorer",
      tag: "MODE 01 · JELAJAHI",
      icon: "ikon-01-kubus-rotasi.png",
      title: "Jelajahi bentuk dari berbagai arah",
      intro: "Putar dan sentuh model untuk menemukan unsur bangun ruang.",
    },
    constructor: {
      name: "Shape Constructor",
      tag: "MODE 02 · RAKIT",
      icon: "ikon-02-susunan-kubus.png",
      title: "Rakit bangun ruang",
      intro: "Seret komponen ke tempatnya dan bentuk bangun ruang.",
    },
    net: {
      name: "Net Detective",
      tag: "MODE 03 · BONGKAR & LIPAT",
      icon: "ikon-03-kubus-jaring.png",
      title: "Bongkar dan lipat jaring-jaring",
      intro: "Amati susunan bidang, lalu lipat hingga membentuk bangun ruang.",
    },
    architect: {
      name: "Geometry Architect",
      tag: "MODE 04 · CIPTAKAN",
      icon: "ikon-04-rumah-bangun-ruang.png",
      title: "Rancang benda dari bangun ruang",
      intro: "Atur ukuran dan tampilan rancanganmu secara langsung.",
    },
  };
  const defaults = {
    goals: [],
    completed: {},
    history: [],
    selectedIsland: "kubus",
  };
  let state = readState(),
    island = "kubus",
    mode = "spatial",
    missionReady = false;

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
      return {
        ...defaults,
        ...saved,
        goals: Array.isArray(saved?.goals) ? saved.goals : [],
        completed:
          saved?.completed && typeof saved.completed === "object" && !Array.isArray(saved.completed)
            ? saved.completed
            : {},
        history: Array.isArray(saved?.history) ? saved.history : [],
        selectedIsland: typeof saved?.selectedIsland === "string"
          ? saved.selectedIsland
          : "kubus",
      };
    } catch (_) {
      return { ...defaults };
    }
  }
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (_) {}
  }
  function doneCount(id) {
    const completed = state.completed?.[id];
    return Array.isArray(completed) ? completed.length : 0;
  }
  function islandsDone() {
    return Object.keys(shapes).filter((k) => doneCount(k) === 4).length;
  }
  function totalDone() {
    return Object.keys(shapes).reduce((n, k) => n + doneCount(k), 0);
  }
  function setFeedback(message, type = "success") {
    const el = $("#gamesTaskFeedback");
    if (!el) return;
    el.textContent = message;
    el.className = `games-task-feedback ${type}`;
    el.hidden = false;
  }
  function cleanup() {
    // Aktivitas misi hanya memakai elemen di dalam modal. Elemen tersebut
    // diganti saat misi berikutnya dibuka, sehingga listener ikut dilepas
    // bersama elemennya dan tidak menumpuk pada document/window.
  }
  function addFinishButton(label = "Selesaikan misi") {
    const tools = $("#gamesActivityTools");
    if (!tools) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "games-primary-button games-activity-finish";
    b.textContent = label;
    b.disabled = true;
    b.dataset.finishMission = "";
    b.addEventListener("click", () => finishMission());
    tools.appendChild(b);
    return b;
  }
  function readyMission(message) {
    if (missionReady) return;
    missionReady = true;
    const b = $("[data-finish-mission]");
    if (b) b.disabled = false;
    setFeedback(message, "success");
  }
  function patchAssets() {
    const banner = $(".games-hero-banner");
    if (banner) banner.src = ASSET + "banner-games-adventure.png";
    const map = $(".games-map-image");
    if (map) map.src = ASSET + "island-map-empty-hd.png";
    $$("[data-island]").forEach((btn) => {
      const id = btn.dataset.island,
        img = $("img", btn);
      if (img && shapes[id]) {
        img.src = ASSET + shapes[id].icon;
        img.alt = "";
      }
      const count = $(`[data-island-stars="${id}"]`);
      if (count) count.textContent = `${doneCount(id)}/4 misi`;
      btn.setAttribute(
        "aria-label",
        `Pulau ${shapes[id]?.name || id}, ${doneCount(id)} dari 4 misi selesai`,
      );
    });
    const cardIcons = {
      spatial: "ikon-01-kubus-rotasi.png",
      constructor: "ikon-02-susunan-kubus.png",
      net: "ikon-03-kubus-jaring.png",
      architect: "ikon-04-rumah-bangun-ruang.png",
    };
    Object.entries(cardIcons).forEach(([id, file]) => {
      const card = $(`[data-mode="${id}"]`)?.closest(".games-mode-card");
      const img = card && $("img", card);
      if (img) {
        img.src = ASSET + file;
        img.alt = modes[id].name;
        img.loading = "lazy";
      }
    });
    const cardCopy = {
      spatial: island === "bola"
        ? ["Pilih pusat, jari-jari, diameter, atau permukaan lengkung untuk melihat model detail.", "Pilih · Amati · Kenali"]
        : ["Putar, sentuh, dan temukan sisi, rusuk, serta titik sudut langsung pada model 3D.", "Amati · Putar · Sentuh"],
      constructor: island === "bola"
        ? ["Amati model detail, lalu pilih nama unsur bola yang tepat.", "Amati · Pilih · Kenali"]
        : ["Seret dan pasang komponen pada tempatnya hingga bangun ruang terbentuk.", "Seret · Pasang · Rakit"],
      net: island === "bola"
        ? ["Bandingkan bola utuh, penampang, dan dua belahannya.", "Amati · Bandingkan · Simpulkan"]
        : ["Buka dan lipat jaring-jaring hingga menjadi bangun ruang yang utuh.", "Buka · Lipat · Periksa"],
      architect: island === "bola"
        ? ["Atur ukuran dan warna bola olahraga pada model 3D.", "Atur · Pilih warna · Ciptakan"]
        : ["Atur ukuran dan tampilan, lalu ciptakan rancangan benda berbentuk bangun ruang.", "Atur · Rancang · Ciptakan"],
    };
    const bolaCardTags = {
      spatial: "MODE 01 · JELAJAHI",
      constructor: "MODE 02 · TEBAK UNSUR",
      net: "MODE 03 · INVESTIGASI",
      architect: "MODE 04 · CIPTAKAN",
    };
    Object.entries(cardCopy).forEach(([id, copy]) => {
      const card = $(`[data-mode="${id}"]`)?.closest(".games-mode-card");
      if (!card) return;
      const p = $("p", card),
        small = $("small", card),
        step = $(".games-mission-step", card);
      if (p) p.textContent = copy[0];
      if (small) small.textContent = copy[1];
      if (step) step.textContent = island === "bola" ? bolaCardTags[id] : modes[id].tag;
    });
    const total = $("#gamesTotalStars");
    if (total) total.textContent = `${totalDone()} / 28`;
    const count = $("#gamesIslandCount");
    if (count) count.textContent = islandsDone();
    const fill = $("#gamesProgressFill");
    if (fill) fill.style.width = `${(islandsDone() / 7) * 100}%`;
    const pct = $("#gamesProgressPercent");
    if (pct) pct.textContent = `${Math.round((islandsDone() / 7) * 100)}%`;
    const text = $("#gamesProgressText");
    if (text)
      text.textContent =
        islandsDone() === 7
          ? "Semua pulau berhasil dituntaskan!"
          : `${7 - islandsDone()} pulau lagi untuk menuntaskan petualangan.`;
    Object.entries({
      first: totalDone() >= 1,
      star: totalDone() >= 14,
      master: islandsDone() === 7,
    }).forEach(([id, earned]) => {
      const badge = $(`[data-badge="${id}"]`);
      if (!badge) return;
      badge.classList.toggle("is-earned", earned);
      badge.classList.toggle("is-locked", !earned);
      const img = $("img", badge);
      if (img) img.src = earned ? img.dataset.openSrc : img.dataset.lockedSrc;
      const status = $(".games-badge-status", badge);
      if (status) status.textContent = earned ? "Terbuka" : "Terkunci";
    });
    const hint = $("#gamesBadgeHint");
    if (hint)
      hint.textContent = `${islandsDone()} dari 7 pulau tuntas. Selesaikan empat mode untuk membuka medali pulau!`;
    $$("[data-mode]").forEach((btn) => {
      const id = btn.dataset.mode,
        card = btn.closest(".games-mode-card");
      if (card) {
        const old = card.querySelector(".games-mode-completion");
        old?.remove();
        const isDone = Array.isArray(state.completed[island]) && state.completed[island].includes(id);
        const mark = document.createElement("span");
        mark.className = "games-mode-completion";
        mark.textContent = isDone ? "✓ Misi selesai" : "Misi belum selesai";
        card.appendChild(mark);
        card.classList.toggle("is-mission-complete", isDone);
      }
    });
    const selected = $("#gamesSelectedIsland");
    if (selected)
      selected.textContent = `Pulau terpilih: ${shapes[state.selectedIsland]?.name || "Kubus"}`;
  }
  function selectIsland(id, scroll = false) {
    if (!shapes[id]) return;
    island = id;
    state.selectedIsland = id;
    save();
    $$("[data-island]").forEach((b) => {
      b.classList.toggle("is-selected", b.dataset.island === id);
      b.setAttribute("aria-pressed", String(b.dataset.island === id));
    });
    patchAssets();
    if (scroll)
      $("#gamesModesPanel")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
  }
  function cubeMarkup(extraClass = "") {
    return `<div class="ga-cube-stage ${extraClass}"><div class="ga-cube" data-ga-cube aria-label="Kubus interaktif">
      <button class="ga-cube-face front" data-cube-face="Depan">DEPAN</button><button class="ga-cube-face back" data-cube-face="">BELAKANG</button>
      <button class="ga-cube-face right" data-cube-face="Kanan">KANAN</button><button class="ga-cube-face left" data-cube-face="Kiri">KIRI</button>
      <button class="ga-cube-face top" data-cube-face="Atas">ATAS</button><button class="ga-cube-face bottom" data-cube-face="Bawah">BAWAH</button></div></div>`;
  }
  function openMission(id, modeId) {
    island = shapes[id] ? id : "kubus";
    mode = modes[modeId] ? modeId : "spatial";
    state.selectedIsland = island;
    save();
    missionReady = false;
    const shape = shapes[island],
      meta = modes[mode],
      modal = $("#gamesModal"),
      viewer = $("#gamesModelViewer"),
      wrap = $("#gamesModelWrap"),
      tools = $("#gamesActivityTools"),
      options = $("#gamesTaskOptions");
    if (!modal || !tools || !viewer || !shape || !Array.isArray(shape.parts) || !shape.parts.length) {
      console.error("[BangunRuangGames] Elemen modal atau konfigurasi bangun ruang belum lengkap.", {
        island,
        hasModal: Boolean(modal),
        hasTools: Boolean(tools),
        hasViewer: Boolean(viewer),
        shape,
      });
      return;
    }
    [...modal.classList]
      .filter((className) => className.startsWith("is-games-"))
      .forEach((className) => modal.classList.remove(className));
    modal.classList.add(`is-games-${island}`);
    $("#gamesModalKicker").textContent =
      `${shape.name.toUpperCase()} · ${meta.name.toUpperCase()}`;
    $("#gamesModalTitle").textContent = `${meta.name} · ${shape.name}`;
    const kerucutDescriptions = {
      spatial: "Kenali empat unsur Kerucut melalui model 3D yang berganti sesuai pilihan.",
      constructor: "Pahami dua komponen yang membentuk Kerucut.",
      net: "Bandingkan jaring-jaring, komponen terurai, dan Kerucut utuh.",
      architect: "Rancang kerucut lalu lintas dengan mengatur ukuran dan warna."
    };
    const bolaDescriptions = {
      spatial: "Jelajahi unsur geometri bola melalui model 3D.",
      constructor: "Kenali empat unsur bola dari model detail.",
      net: "Bandingkan bola utuh, penampang, dan dua belahan.",
      architect: "Gunakan bola olahraga sebagai contoh benda berbentuk bola.",
    };
    const bolaTags = {
      spatial: "MODE 01 · JELAJAHI",
      constructor: "MODE 02 · TEBAK UNSUR",
      net: "MODE 03 · INVESTIGASI",
      architect: "MODE 04 · CIPTAKAN",
    };
    $("#gamesModalDescription").textContent = island === "bola" ? bolaDescriptions[mode] : island === "kerucut" ? kerucutDescriptions[mode] : meta.intro;
    const kerucutTags = { spatial: "MODE 01 · JELAJAHI", constructor: "MODE 02 · RAKIT", net: "MODE 03 · INVESTIGASI", architect: "MODE 04 · CIPTAKAN" };
    $("#gamesTaskLabel").textContent = island === "bola" ? bolaTags[mode] : island === "kerucut" ? kerucutTags[mode] : meta.tag;
    const kerucutTitles = { spatial: "Jelajahi unsur Kerucut", constructor: "Rakit bentuk Kerucut", net: "Detektif jaring-jaring Kerucut", architect: "Rancang kerucut lalu lintas" };
    const bolaTitles = {
      spatial: "Jelajahi unsur bola",
      constructor: "Tebak unsur pada model",
      net: "Bandingkan bentuk bola",
      architect: "Rancang bola olahraga",
    };
    $("#gamesTaskTitle").textContent = island === "bola"
      ? bolaTitles[mode]
      : island === "kerucut"
        ? kerucutTitles[mode]
      : mode === "spatial"
        ? "Temukan bagian-bagian " + shape.name.toLowerCase()
        : mode === "constructor"
          ? "Rakit " + shape.name.toLowerCase()
          : mode === "net"
            ? "Bentuk bangun dari jaring-jaring"
            : "Rancang benda berbentuk " + shape.name.toLowerCase();
    const taskPrompt = $("#gamesTaskPrompt");
    const materialCopy = shape.gameCopy || {};
    taskPrompt.textContent = materialCopy[mode] || (mode === "spatial"
      ? "Putar objek, lalu sentuh bagian yang diminta. Setiap bagian yang ditemukan akan ditandai."
      : mode === "constructor"
        ? "Seret setiap komponen ke ruang rakitan. Perhatikan bentuk dan posisi setiap bagian."
        : mode === "net"
          ? "Ikuti proses membuka dan melipat bidang hingga menjadi bangun ruang yang utuh."
          : "Atur rancangan, amati perubahan model, lalu simpan hasil karyamu.");
    // Pada materi Bola, instruksi cukup ditampilkan sekali di dalam area aktivitas.
    taskPrompt.hidden = island === "bola" || island === "kerucut";
    $("#gamesTaskFeedback").textContent = "";
    $("#gamesTaskFeedback").hidden = true;
    $("#gamesTaskFeedback").className = "games-task-feedback";
    $("#gamesReflection").hidden = true;
    $("#gamesReflectionText").value = "";
    options.replaceChildren();
    options.hidden = true;
    tools.replaceChildren();
    wrap.classList.remove(
      "is-cube-net-focus",
      "is-gift-box-focus",
      "is-spatial-css-model",
      "is-constructor-assembly",
      "is-bola-spatial",
      "is-bola-constructor",
      "is-bola-net",
      "is-bola-architect",
    );
    wrap.querySelector(".cube-fold-stage")?.remove();
    wrap.querySelector(".ga-cube-stage")?.remove();
    wrap.querySelector(".ga-assembly-stage")?.remove();
    wrap.querySelector(".ga-model-hint")?.remove();
    viewer.style.display = "block";
    viewer.removeAttribute("src");
    viewer.removeAttribute("auto-rotate");
    viewer.setAttribute("camera-controls", "");
    // Model viewer dipakai jika file model tersedia pada project utama. Untuk prototipe Kubus, aktivitas interaktif tetap dapat berjalan dengan model CSS 3D.
    // Mode 01-03 memakai model pembelajaran dari konfigurasi materi.
    // Hanya Mode 04 memakai model perwakilan dari assets/models/games/.
    const studyModelPath = shape.model;
    const modelPath = mode === "architect"
      ? (shape.architectModel || studyModelPath)
      : studyModelPath;
    viewer.setAttribute("alt", `Model 3D ${shape.name}`);
    if (mode === "spatial") buildSpatial(shape, tools, viewer, wrap);
    if (mode === "constructor") buildConstructor(shape, tools, viewer, wrap);
    if (mode === "net") buildNet(shape, tools, viewer, wrap);
    if (mode === "architect")
      buildArchitect(shape, tools, viewer, wrap, modelPath);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      if (mode === "spatial" && island !== "kubus" && modelPath) {
        viewer.src = modelPath;
        viewer.updateFraming?.();
      }
    });
    patchAssets();
  }
  function buildSpatial(shape, tools, viewer, wrap) {
    const isCube = island === "kubus";
    const isBalok = island === "balok";
    const isBola = island === "bola";
    const isKerucut = island === "kerucut";
    if (isKerucut) {
      const items = [
        { label: "Alas lingkaran", model: shape.spatialModels?.["Alas lingkaran"], hint: "Perhatikan alas berbentuk lingkaran pada bagian bawah kerucut." },
        { label: "Selimut lengkung", model: shape.spatialModels?.["Selimut lengkung"], hint: "Amati bidang lengkung yang menyelimuti kerucut." },
        { label: "Rusuk lengkung", model: shape.spatialModels?.["Rusuk lengkung"], hint: "Amati batas lengkung tempat alas dan selimut bertemu." },
        { label: "Titik puncak", model: shape.spatialModels?.["Titik puncak"], hint: "Amati satu titik puncak tempat selimut kerucut bertemu." }
      ];
      tools.innerHTML = `<section class="ga-activity ga-kerucut-spatial"><div class="ga-instruction"><b>Pilih satu unsur Kerucut</b><span>Sentuh nama unsur. Model 3D di sebelah kiri akan menampilkan bagian yang kamu pelajari.</span></div>
        <div class="ga-kerucut-choice-grid">${items.map((item,i)=>`<button type="button" class="ga-kerucut-choice" data-kerucut-spatial="${i}"><span>${i+1}</span><b>${item.label}</b><small>Lihat bagian</small></button>`).join("")}</div>
        <p class="ga-kerucut-note" data-kerucut-spatial-note>Mulai dengan memilih salah satu unsur Kerucut.</p>
        <div class="ga-progress-line"><span data-ga-count>0/4 unsur diamati</span><i><b data-ga-fill></b></i></div></section>`;
      const seen = new Set();
      const finish = addFinishButton(); finish.disabled = true;
      wrap?.classList.add("is-kerucut-spatial");
      viewer.style.display = "block"; viewer.src = shape.model;
      viewer.setAttribute("auto-rotate", ""); viewer.setAttribute("rotation-per-second", "14deg");
      viewer.setAttribute("interaction-prompt", "none");
      $$("[data-kerucut-spatial]", tools).forEach(button => button.addEventListener("click", () => {
        const index = Number(button.dataset.kerucutSpatial), item = items[index];
        if (!item) return;
        if (!item.model) {
          setFeedback(`Model untuk ${item.label} belum ditemukan. Periksa folder assets/models/materi/kerucut/.`, "retry");
          return;
        }
        seen.add(index); viewer.src = item.model; viewer.setAttribute("alt", `Model 3D Kerucut: ${item.label}`);
        viewer.updateFraming?.();
        $$("[data-kerucut-spatial]", tools).forEach(b => b.classList.toggle("is-active", b === button));
        $("[data-kerucut-spatial-note]", tools).textContent = item.hint;
        $("[data-ga-count]", tools).textContent = `${seen.size}/4 unsur diamati`;
        $("[data-ga-fill]", tools).style.width = `${seen.size*25}%`;
        if (seen.size === 4) readyMission("Hebat! Kamu sudah mengamati keempat unsur Kerucut.");
      }));
      return;
    }
    const spatialItems = isCube
      ? ["Depan", "Belakang", "Kanan", "Kiri", "Atas", "Bawah"].map((label) => ({ label }))
      : isBalok
        ? [
            { label: "Sisi", model: shape.sideModel },
            { label: "Rusuk", model: shape.edgeModel },
            { label: "Titik sudut", model: shape.vertexModel },
          ]
        : isBola
          ? shape.parts.map((label) => ({
              label,
              model: shape.spatialModels?.[label] || shape.model,
            }))
          : shape.parts.map((label) => ({ label }));
    tools.innerHTML = `<section class="ga-activity ${isBola ? "ga-bola-spatial-activity" : ""}"><div class="ga-instruction"><b>${isBola ? "Pilih unsur yang ingin kamu amati" : "Jelajahi dan sentuh model"}</b><span>${isBola ? "Pilih satu unsur. Model 3D di kiri akan menampilkan penjelasannya." : (shape.spatialIntro || (isCube ? "Sentuh keenam bidang kubus. Putar kubus dengan menggeser area model." : isBalok ? "Pilih sisi, rusuk, dan titik sudut untuk melihat unsur Balok pada model 3D." : "Putar model 3D, lalu tandai unsur yang diminta."))}</span></div>
      ${isCube ? cubeMarkup("is-spatial") : `<div class="ga-model-hint">Gunakan model 3D di sebelah kiri untuk mengamati ${shape.name.toLowerCase()}.</div>`}
      <div class="ga-discovery-list">${spatialItems.map((item, i) => `<button type="button" class="ga-discovery" data-discovery="${i}" ${item.model ? `data-discovery-model="${item.model}"` : ""}><span>${i + 1}</span>${item.label}<b>+</b></button>`).join("")}</div>
      <div class="ga-progress-line"><span data-ga-count>0/${spatialItems.length} bagian ditemukan</span><i><b data-ga-fill></b></i></div></section>`;
    const finish = addFinishButton();
    if (island === "bola" && wrap) {
      wrap.classList.add("is-bola-spatial");
      viewer.style.display = "block";
      viewer.src = shape.model;
      viewer.setAttribute("auto-rotate", "");
      viewer.setAttribute("rotation-per-second", "14deg");
      viewer.setAttribute("interaction-prompt", "none");
    }
    if (isCube && wrap) {
      const stage = $(".ga-cube-stage", tools);
      wrap.appendChild(stage);
      wrap.classList.add("is-spatial-css-model");
      viewer.style.display = "none";
    }
    const found = new Set(),
      target = spatialItems.length;
    const update = () => {
      $("[data-ga-count]", tools).textContent =
        `${found.size}/${target} bagian ditemukan`;
      $("[data-ga-fill]", tools).style.width =
        `${(found.size / target) * 100}%`;
      if (found.size === target)
        readyMission(
          "Luar biasa! Semua bagian bangun ruang berhasil kamu temukan.",
        );
    };
    $$("[data-discovery]", tools).forEach((btn) =>
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.discovery);
        if (!Number.isInteger(i) || found.has(i) || !spatialItems[i]) return;
        found.add(i);
        btn.classList.add("is-found");
        $("b", btn).textContent = "✓";
        const item = spatialItems[i];
        if ((isBalok || isBola) && item.model) {
          viewer.src = item.model;
          viewer.updateFraming?.();
        }
        const face = $(`[data-cube-face="${item.label}"]`, tools);
        face?.classList.add("is-found");
        setFeedback(
          isBalok
            ? `Bagus! Model unsur ${item.label.toLowerCase()} Balok sedang ditampilkan.`
            : `Bagus! Kamu menemukan bagian ${item.label}.`,
        );
        update();
      }),
    );
    if (isCube) {
      let down = null;
      const cube = $("[data-ga-cube]", wrap);
      $$("[data-cube-face]", wrap).forEach((face) =>
        face.addEventListener("click", () => {
          $$("[data-discovery]", tools)
            .find((b) =>
              spatialItems[+b.dataset.discovery]?.label
                .toLowerCase()
                .includes(face.dataset.cubeFace.toLowerCase()),
            )
            ?.click();
        }),
      );
      cube.addEventListener("pointerdown", (e) => {
        down = { x: e.clientX, y: e.clientY };
        cube.setPointerCapture(e.pointerId);
      });
      cube.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - down.x,
          dy = e.clientY - down.y;
        cube.style.setProperty("--rot-y", `${-28 + dx * 0.55}deg`);
        cube.style.setProperty("--rot-x", `${-18 - dy * 0.45}deg`);
      });
      const stopDragging = () => {
        down = null;
      };
      cube.addEventListener("pointerup", stopDragging);
      cube.addEventListener("pointercancel", stopDragging);
      cube.addEventListener("lostpointercapture", stopDragging);
    }
    update();
  }
  function buildConstructor(shape, tools, viewer, wrap) {
    const parts = shape.parts,
      isCube = island === "kubus",
      isBola = island === "bola",
      isKerucut = island === "kerucut";

    if (isKerucut) {
      const components = [
        { id: "base", label: "Alas lingkaran", detail: "Bidang datar berbentuk lingkaran." },
        { id: "mantle", label: "Selimut berbentuk juring", detail: "Bidang yang digulung hingga membentuk selimut kerucut." }
      ];
      const selected = new Set();
      tools.innerHTML = `<section class="ga-activity ga-kerucut-constructor"><div class="ga-instruction"><b>Pasangkan dua komponen Kerucut</b><span>Amati model terurai di sebelah kiri, lalu pilih kedua komponen yang membentuk Kerucut.</span></div>
        <div class="ga-kerucut-build-options">${components.map((item,i)=>`<button type="button" class="ga-kerucut-build-choice" data-kerucut-part="${item.id}"><span>${i+1}</span><b>${item.label}</b><small>${item.detail}</small></button>`).join("")}</div>
        <p class="ga-kerucut-note" data-kerucut-build-note>Pilih komponen pertama, kemudian pilih komponen berikutnya.</p>
        <div class="ga-progress-line"><span data-ga-count>0/2 komponen dipahami</span><i><b data-ga-fill></b></i></div></section>`;
      const finish = addFinishButton(); finish.disabled = true;
      wrap?.classList.add("is-kerucut-constructor");
      viewer.style.display = "block"; viewer.src = shape.constructorModel || shape.explodedModel || shape.model;
      viewer.setAttribute("alt", "Model 3D komponen Kerucut yang terurai");
      viewer.setAttribute("auto-rotate", ""); viewer.setAttribute("rotation-per-second", "12deg");
      viewer.setAttribute("interaction-prompt", "none");
      $$("[data-kerucut-part]", tools).forEach(button => button.addEventListener("click", () => {
        const id = button.dataset.kerucutPart;
        if (!components.some(item => item.id === id)) return;
        selected.add(id); button.classList.add("is-selected"); button.disabled = true;
        $("[data-ga-count]", tools).textContent = `${selected.size}/2 komponen dipahami`;
        $("[data-ga-fill]", tools).style.width = `${selected.size*50}%`;
        $("[data-kerucut-build-note]", tools).textContent = selected.size === 1
          ? "Bagus! Sekarang pilih komponen yang satunya."
          : "Kedua komponen sudah dikenali. Perhatikan bentuk Kerucut utuh.";
        if (selected.size === 2) {
          viewer.src = shape.model; viewer.setAttribute("alt", "Model 3D Kerucut utuh setelah dirakit");
          viewer.updateFraming?.();
          readyMission("Hebat! Alas lingkaran dan selimut berbentuk juring membentuk Kerucut.");
        }
      }));
      return;
    }

    // Bola: satu model detail, satu pertanyaan, empat pilihan jawaban.
    if (isBola) {
      const entries = parts.map((label) => ({ label, model: shape.constructorModels?.[label] || shape.model }));
      const rounds = [...entries].sort(() => Math.random() - 0.5);
      const choices = [...parts];
      let roundIndex = 0;
      let correctCount = 0;
      tools.innerHTML = `<section class="ga-activity ga-bola-quiz-activity">
        <div class="ga-instruction"><b>Amati model, lalu pilih nama unsurnya</b><span>Perhatikan penanda pada model 3D di kiri, kemudian pilih satu jawaban yang tepat.</span></div>
        <div class="ga-bola-quiz-card">
          <div class="ga-bola-quiz-meta"><span data-bola-round>SOAL 1 DARI 4</span><span data-bola-score>0 BENAR</span></div>
          <b class="ga-bola-quiz-question">Unsur bola apakah yang sedang ditampilkan?</b>
          <div class="ga-bola-quiz-options" role="group" aria-label="Pilihan nama unsur bola">
            ${choices.map((label, i) => `<button type="button" class="ga-bola-answer" data-bola-answer="${label}"><span>${String.fromCharCode(65 + i)}</span>${label}</button>`).join("")}
          </div>
          <p class="ga-bola-quiz-feedback" data-bola-quiz-feedback aria-live="polite">Pilih jawaban berdasarkan model 3D.</p>
        </div>
        <div class="ga-progress-line"><span data-ga-count>0/4 unsur dikenali</span><i><b data-ga-fill></b></i></div>
      </section>`;
      addFinishButton();
      const roundLabel = $(`[data-bola-round]`, tools);
      const scoreLabel = $(`[data-bola-score]`, tools);
      const feedback = $(`[data-bola-quiz-feedback]`, tools);
      const buttons = $$(`[data-bola-answer]`, tools);
      const count = $(`[data-ga-count]`, tools);
      const fill = $(`[data-ga-fill]`, tools);
      const showRound = () => {
        const current = rounds[roundIndex];
        roundLabel.textContent = `SOAL ${roundIndex + 1} DARI 4`;
        scoreLabel.textContent = `${correctCount} BENAR`;
        count.textContent = `${correctCount}/4 unsur dikenali`;
        fill.style.width = `${correctCount * 25}%`;
        feedback.textContent = "Pilih jawaban berdasarkan model 3D.";
        feedback.className = "ga-bola-quiz-feedback";
        viewer.src = current.model;
        viewer.setAttribute("alt", `Model detail unsur ${current.label} pada bola`);
        viewer.setAttribute("auto-rotate", "");
        viewer.setAttribute("rotation-per-second", "12deg");
        viewer.setAttribute("interaction-prompt", "none");
        viewer.updateFraming?.();
        buttons.forEach((button) => {
          button.disabled = false;
          button.classList.remove("is-correct", "is-wrong");
        });
      };
      buttons.forEach((button) => button.addEventListener("click", () => {
        if (button.disabled || roundIndex >= rounds.length) return;
        const current = rounds[roundIndex];
        if (button.dataset.bolaAnswer !== current.label) {
          button.classList.add("is-wrong");
          feedback.textContent = "Belum tepat. Amati kembali penanda pada model, lalu coba lagi.";
          feedback.classList.add("is-retry");
          return;
        }
        button.classList.add("is-correct");
        buttons.forEach((item) => { item.disabled = true; });
        correctCount += 1;
        scoreLabel.textContent = `${correctCount} BENAR`;
        count.textContent = `${correctCount}/4 unsur dikenali`;
        fill.style.width = `${correctCount * 25}%`;
        feedback.textContent = `Tepat! Itu adalah unsur ${current.label.toLowerCase()}.`;
        feedback.classList.add("is-correct");
        if (correctCount === 4) {
          roundLabel.textContent = "SELESAI · 4 DARI 4";
          viewer.src = shape.model;
          viewer.setAttribute("alt", "Model bola geometri utuh");
          viewer.updateFraming?.();
          feedback.textContent = "Hebat! Kamu mengenali keempat unsur bola. Model utuh ditampilkan kembali.";
          readyMission("Hebat! Kamu berhasil mengenali pusat, jari-jari, diameter, dan permukaan lengkung bola.");
          return;
        }
        roundIndex += 1;
        window.setTimeout(showRound, 650);
      }));
      if (wrap) wrap.classList.add("is-bola-constructor");
      viewer.style.display = "block";
      showRound();
      return;
    }

    const targets = parts.map((p, i) => `<div class="ga-drop-slot" data-slot="${i}" data-face="${p}"><span>${i + 1}</span><b>Pasang ${p.toLowerCase()}</b></div>`).join("");
    const assembly = isCube
      ? `<div class="ga-assembly-stage" aria-label="Kubus yang dirakit secara bertahap"><div class="ga-assembly-cube" data-assembly-cube><div class="ga-assembly-face front" data-assembly-face="Depan">DEPAN</div><div class="ga-assembly-face back" data-assembly-face="Belakang">BELAKANG</div><div class="ga-assembly-face right" data-assembly-face="Kanan">KANAN</div><div class="ga-assembly-face left" data-assembly-face="Kiri">KIRI</div><div class="ga-assembly-face top" data-assembly-face="Atas">ATAS</div><div class="ga-assembly-face bottom" data-assembly-face="Bawah">BAWAH</div></div><small data-assembly-hint>Seret komponen ke posisi yang sesuai.</small><div class="ga-assembly-counter" data-assembly-counter>0 dari ${parts.length} komponen terpasang</div></div>`
      : `<div class="ga-model-hint">Ruang rakitan ${shape.name}</div>`;
    tools.innerHTML = `<section class="ga-activity"><div class="ga-instruction"><b>Seret komponen untuk membangun ${shape.name.toLowerCase()}</b><span>${shape.constructorIntro || "Pilih komponen, lalu pasang pada posisi yang sesuai hingga bangun ruang terbentuk."}</span></div><div class="ga-constructor-layout"><div class="ga-parts-tray"><b>Komponen tersedia</b>${parts.map((p, i) => `<button draggable="true" type="button" class="ga-part" data-part="${i}" data-face="${p}"><span class="ga-part-swatch" aria-hidden="true"></span>${p}<small>Seret</small></button>`).join("")}</div><div class="ga-drop-grid">${targets}</div></div><div class="ga-progress-line"><span data-ga-count>0/${parts.length} komponen terpasang</span><i><b data-ga-fill></b></i></div></section>`;
    addFinishButton();
    if (wrap) {
      if (isCube) {
        const stage = document.createElement("div");
        stage.className = "ga-assembly-stage ga-assembly-stage-in-model";
        stage.innerHTML = assembly.replace('class="ga-assembly-stage"', 'class="ga-assembly-stage-inner"');
        wrap.appendChild(stage);
        wrap.classList.add("is-spatial-css-model", "is-constructor-assembly");
        viewer.style.display = "none";
      } else if (island === "balok") {
        $(".ga-model-hint", tools)?.remove();
        viewer.style.display = "block";
        viewer.src = shape.constructorModel || shape.model;
        viewer.setAttribute("auto-rotate", "");
        viewer.setAttribute("rotation-per-second", "18deg");
        viewer.setAttribute("interaction-prompt", "none");
      } else {
        const stage = $(".ga-model-hint", tools);
        wrap.appendChild(stage);
        wrap.classList.add("is-spatial-css-model");
        viewer.style.display = "none";
      }
    }
    const placed = new Set(), slots = $$(`[data-slot]`, tools);
    const palette = {
      Depan: { bg: "#9edcf5", border: "#55b6df", text: "#236b91" },
      Belakang: { bg: "#b6e9dd", border: "#62c9ae", text: "#247b68" },
      Kanan: { bg: "#d4c2fa", border: "#ad91e9", text: "#684e9e" },
      Kiri: { bg: "#f6b9d6", border: "#e88fba", text: "#9b4771" },
      Atas: { bg: "#ffe29a", border: "#e9c45f", text: "#896b20" },
      Bawah: { bg: "#b8d4ff", border: "#83aeea", text: "#41699e" },
    };
    const assemblyRoot = wrap?.querySelector(".ga-assembly-stage-inner");
    const update = () => {
      const n = placed.size;
      $("[data-ga-count]", tools).textContent = `${n}/${parts.length} komponen terpasang`;
      $("[data-ga-fill]", tools).style.width = `${(n / parts.length) * 100}%`;
      if (assemblyRoot) {
        const counter = $("[data-assembly-counter]", assemblyRoot);
        const hint = $("[data-assembly-hint]", assemblyRoot);
        if (counter) counter.textContent = `${n} dari ${parts.length} bidang terpasang`;
        if (hint) hint.textContent = n === parts.length ? `Sempurna! ${shape.name} berhasil dirakit.` : "Seret komponen ke posisi yang sesuai.";
      }
      if (n === parts.length) readyMission(`Hebat! Seluruh komponen berhasil dirakit menjadi ${shape.name}.`);
    };
    $$(`[data-part]`, tools).forEach((part) => {
      const color = palette[part.dataset.face];
      if (color) { part.style.setProperty("--part-color", color.bg); part.style.setProperty("--part-border", color.border); part.style.setProperty("--part-text", color.text); }
      part.addEventListener("dragstart", (e) => { e.dataTransfer.setData("text/plain", part.dataset.part); e.dataTransfer.effectAllowed = "move"; part.classList.add("is-dragging"); });
      part.addEventListener("dragend", () => part.classList.remove("is-dragging"));
      // Alternatif layar sentuh: ketuk komponen, lalu ketuk slot yang sesuai.
      part.addEventListener("click", () => {
        const index = Number(part.dataset.part);
        const matching = slots.find((slot) => Number(slot.dataset.slot) === index && !slot.dataset.filled);
        if (matching) place(index, matching);
      });
    });
    slots.forEach((slot) => {
      const color = palette[slot.dataset.face];
      if (color) { slot.style.setProperty("--slot-color", color.bg); slot.style.setProperty("--slot-border", color.border); slot.style.setProperty("--slot-text", color.text); }
      slot.addEventListener("dragover", (e) => { if (!slot.dataset.filled) { e.preventDefault(); slot.classList.add("is-drop-ready"); } });
      slot.addEventListener("dragleave", () => slot.classList.remove("is-drop-ready"));
      slot.addEventListener("drop", (e) => { e.preventDefault(); slot.classList.remove("is-drop-ready"); place(Number(e.dataTransfer.getData("text/plain")), slot); });
    });
    function place(index, slot) {
      if (!Number.isInteger(index) || index < 0 || index >= parts.length || slot.dataset.filled || placed.has(index)) return;
      if (index !== Number(slot.dataset.slot)) {
        setFeedback("Belum cocok. Perhatikan nama komponen dan tempatnya, lalu coba lagi.", "retry");
        slot.classList.add("is-rejected");
        window.setTimeout(() => slot.classList.remove("is-rejected"), 450);
        return;
      }
      placed.add(index);
      const faceName = parts[index];
      slot.dataset.filled = "true";
      slot.classList.add("is-filled");
      slot.innerHTML = `<span>✓</span><b>${faceName}</b>`;
      const part = $(`[data-part="${index}"]`, tools);
      if (part) { part.disabled = true; part.classList.add("is-placed"); $("small", part).textContent = "Terpasang"; }
      assemblyRoot?.querySelector(`[data-assembly-face="${faceName}"]`)?.classList.add("is-placed");
      setFeedback(`Tepat! Komponen ${faceName} berhasil dipasang.`, "success");
      update();
    }
    update();
  }
  function buildNet(shape, tools, viewer, wrap) {
    const finish = addFinishButton();
    if (island === "kerucut") {
      const views = [
        { id: "flat", label: "Jaring-jaring datar", src: shape.netFlatModel, note: "Jaring-jaring terdiri atas satu lingkaran sebagai alas dan satu juring sebagai selimut." },
        { id: "formed", label: "Jaring-jaring 3D", src: shape.netModel, note: "Amati susunan alas dan selimut dalam tampilan tiga dimensi." },
        { id: "open", label: "Komponen terurai", src: shape.explodedModel, note: "Perhatikan posisi alas lingkaran dan selimut sebelum membentuk Kerucut." },
        { id: "whole", label: "Kerucut utuh", src: shape.model, note: "Bandingkan jaring-jaring dan komponen terurai dengan bentuk Kerucut utuh." }
      ];
      tools.innerHTML = `<section class="ga-activity ga-kerucut-net"><div class="ga-instruction"><b>Amati perubahan jaring-jaring Kerucut</b><span>Pilih keempat tampilan, lalu perhatikan hubungan setiap bentuk dengan Kerucut utuh.</span></div>
        <div class="ga-kerucut-view-grid" role="group" aria-label="Tampilan model Kerucut">${views.map((v,i)=>`<button type="button" class="ga-kerucut-view ${i===0?"is-active":""}" data-kerucut-view="${v.id}" aria-pressed="${i===0}"><span>${i+1}</span>${v.label}</button>`).join("")}</div>
        <p class="ga-kerucut-note" data-kerucut-view-note>${views[0].note}</p>
        <div class="ga-progress-line"><span data-ga-count>1/4 tampilan diamati</span><i><b data-ga-fill style="width:25%"></b></i></div></section>`;
      const visited = new Set(["flat"]); finish.disabled = true;
      wrap?.classList.add("is-kerucut-net");
      viewer.style.display = "block"; viewer.src = views[0].src || shape.netModel || shape.model;
      viewer.setAttribute("auto-rotate", ""); viewer.setAttribute("rotation-per-second", "12deg");
      viewer.setAttribute("interaction-prompt", "none");
      $$("[data-kerucut-view]", tools).forEach(button => button.addEventListener("click", () => {
        const view = views.find(item => item.id === button.dataset.kerucutView);
        if (!view) return;
        visited.add(view.id); viewer.src = view.src || shape.model;
        viewer.setAttribute("alt", `Tampilan ${view.label} Kerucut`); viewer.updateFraming?.();
        $$("[data-kerucut-view]", tools).forEach(b => {
          const active = b === button; b.classList.toggle("is-active", active); b.setAttribute("aria-pressed", String(active));
        });
        $("[data-kerucut-view-note]", tools).textContent = view.note;
        $("[data-ga-count]", tools).textContent = `${visited.size}/4 tampilan diamati`;
        $("[data-ga-fill]", tools).style.width = `${visited.size*25}%`;
        if (visited.size === 4) readyMission("Bagus! Kamu sudah membandingkan jaring-jaring, komponen terurai, dan Kerucut utuh.");
      }));
      return;
    }
    if (island === "bola") {
      const views = [
        { id: "section", label: "Penampang", src: shape.netModel || shape.model, note: "Amati bidang penampang yang memperlihatkan bagian dalam bola." },
        { id: "halves", label: "Dua belahan", src: shape.netSplitModel || shape.model, note: "Amati bola yang dibagi menjadi dua belahan." },
        { id: "whole", label: "Bola utuh", src: shape.model, note: "Bandingkan kembali bentuk bola utuh dengan penampang dan dua belahannya." },
      ];
      tools.innerHTML = `<section class="ga-activity ga-bola-net-activity">
        <div class="ga-instruction"><b>Bandingkan tiga tampilan bola</b><span>Pilih ketiga tampilan model, amati perbedaannya, lalu tekan tombol selesai mengamati.</span></div>
        <div class="ga-bola-net-views" role="group" aria-label="Pilih tampilan model bola">
          ${views.map((view, i) => `<button type="button" class="ga-bola-view-choice ${i === 0 ? "is-active" : ""}" data-bola-net-view="${view.id}" aria-pressed="${i === 0}">${view.label}</button>`).join("")}
        </div>
        <p class="ga-net-note" data-bola-net-note>${views[0].note}</p>
        <div class="ga-bola-net-status" data-bola-net-status>1 dari 3 tampilan diamati</div>
        <div class="ga-net-observe"><button type="button" data-observe disabled>Selesai mengamati</button></div>
      </section>`;
      if (wrap) wrap.classList.add("is-bola-net");
      viewer.style.display = "block";
      viewer.src = views[0].src;
      viewer.setAttribute("auto-rotate", "");
      viewer.setAttribute("rotation-per-second", "14deg");
      viewer.setAttribute("interaction-prompt", "none");
      const visited = new Set([views[0].id]);
      const observeButton = $("[data-observe]", tools);
      const updateObserved = () => {
        $("[data-bola-net-status]", tools).textContent = `${visited.size} dari 3 tampilan diamati`;
        observeButton.disabled = visited.size !== views.length;
      };
      $$(`[data-bola-net-view]`, tools).forEach((button) => {
        button.addEventListener("click", () => {
          const view = views.find((item) => item.id === button.dataset.bolaNetView);
          if (!view) return;
          visited.add(view.id);
          viewer.src = view.src;
          viewer.updateFraming?.();
          $$(`[data-bola-net-view]`, tools).forEach((item) => {
            const active = item === button;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-pressed", String(active));
          });
          $(`[data-bola-net-note]`, tools).textContent = view.note;
          updateObserved();
        });
      });
      observeButton.addEventListener("click", () => {
        if (visited.size !== views.length) return;
        readyMission("Bagus! Kamu sudah membandingkan bola utuh, penampang, dan dua belahan. Bola tidak memiliki jaring-jaring datar sederhana.");
      });
      updateObserved();
      finish.disabled = true;
      return;
    }
    if (island !== "kubus") {
      const msg = shape.netIntro || (island === "bola"
        ? "Bola tidak memiliki jaring-jaring datar sederhana. Amati permukaannya dari berbagai arah."
        : `Amati model jaring-jaring ${shape.name}, lalu bandingkan dengan model utuhnya.`);
      let showingNet = Boolean(shape.netModel);
      viewer.style.display = "block";
      viewer.src = shape.netModel || shape.model;
      viewer.setAttribute("auto-rotate", "");
      viewer.setAttribute("rotation-per-second", "18deg");
      tools.innerHTML = `<section class="ga-activity ${island === "bola" ? "ga-bola-net-activity" : ""}"><div class="ga-instruction"><b>${island === "bola" ? "Investigasi permukaan lengkung bola" : "Investigasi jaring-jaring " + shape.name}</b><span>${msg}</span></div><div class="ga-net-observe"><button type="button" data-observe>${island === "bola" ? "Saya sudah mengamati bola" : "Sudah mengamati"}</button><button type="button" data-compare ${shape.netModel ? "" : "disabled"}>${shape.netModel ? "Lihat model utuh" : "Tidak ada jaring-jaring datar"}</button></div><p class="ga-net-note">${island === "bola" ? "Putar model. Perhatikan bahwa permukaan bola melengkung ke segala arah dan tidak tersusun dari bidang datar." : "Amati model 3D di sebelah kiri, lalu bandingkan susunan bidang dengan bentuk utuhnya."}</p></section>`;
      if (island === "bola" && wrap) wrap.classList.add("is-bola-net");
      $("[data-observe]", tools).addEventListener("click", () => {
        readyMission(
          island === "bola"
            ? "Bagus! Kamu telah mengamati permukaan lengkung bola dan memahami bahwa bola tidak memiliki jaring-jaring datar sederhana."
            : "Pengamatan berhasil dicatat. Kamu sudah mengenali karakteristik jaring-jaring ini.",
        );
      });
      $("[data-compare]", tools).addEventListener("click", () => {
        if (!shape.netModel) return;
        showingNet = !showingNet;
        viewer.src = showingNet ? shape.netModel : shape.model;
        $("[data-compare]", tools).textContent = showingNet
          ? "Lihat model utuh"
          : "Lihat jaring-jaring";
        viewer.updateFraming?.();
        setFeedback(
          showingNet
            ? "Sekarang kamu melihat jaring-jaring. Perhatikan susunan bidangnya."
            : "Sekarang kamu melihat model utuh. Bandingkan dengan susunan jaring-jaring.",
        );
      });
      finish.disabled = true;
      return;
    }
    let step = 0;
    const steps = [
      [
        "Tahap 1 · Amati jaring-jaring",
        "Perhatikan enam persegi yang tersusun sebagai pola datar.",
        "Mulai lipat sisi →",
      ],
      [
        "Tahap 2 · Bentuk sisi tegak",
        "Lipat empat bidang di sekitar alas hingga membentuk dinding kubus.",
        "Lipat bidang penutup →",
      ],
      [
        "Tahap 3 · Tutup kubus",
        "Lipat bidang terakhir ke arah dalam hingga menutup bukaan atas kubus.",
        "Periksa kubus →",
      ],
      [
        "Tahap 4 · Periksa hasil",
        "Kubus telah tertutup. Putar hasilnya dan periksa enam bidangnya.",
        "Selesaikan misi ✓",
      ],
    ];
    tools.innerHTML = `<section class="ga-activity ga-net-activity"><div class="ga-instruction"><b>Ubah jaring-jaring menjadi kubus</b><span>Tekan tombol tahap demi tahap. Perhatikan setiap bidang bergerak pada engselnya.</span></div>
      <div class="cube-fold-stage ga-fold-stage" data-cube-fold-stage="0"><div class="cube-fold-scene ga-fold-scene"><div class="cube-net-face base">ALAS</div><div class="cube-net-face flap-top">ATAS<div class="cube-net-face flap-back">BELAKANG</div></div><div class="cube-net-face flap-bottom">BAWAH</div><div class="cube-net-face flap-left">KIRI</div><div class="cube-net-face flap-right">KANAN</div></div></div>
      <div class="ga-fold-copy"><span data-fold-number>TAHAP 1 DARI 4</span><b data-fold-title>${steps[0][0]}</b><p data-fold-text>${steps[0][1]}</p><i><b data-fold-progress></b></i></div>
      <div class="ga-net-controls"><button type="button" class="games-secondary-button" data-fold-reset disabled>Ulangi</button><button type="button" class="games-primary-button" data-fold-next>${steps[0][2]}</button></div></section>`;
    const stage = $("[data-cube-fold-stage]", tools),
      next = $("[data-fold-next]", tools),
      reset = $("[data-fold-reset]", tools);
    if (wrap) {
      wrap.appendChild(stage);
      wrap.classList.add("is-spatial-css-model", "is-cube-net-focus");
      viewer.style.display = "none";
    }
    const netSceneMarkup = `<div class="cube-fold-scene ga-fold-scene"><div class="cube-net-face base">ALAS</div><div class="cube-net-face flap-top">ATAS<div class="cube-net-face flap-back">BELAKANG</div></div><div class="cube-net-face flap-bottom">BAWAH</div><div class="cube-net-face flap-left">KIRI</div><div class="cube-net-face flap-right">KANAN</div></div>`;
    const closedCubeMarkup = `<div class="ga-net-finished-wrap"><div class="ga-net-finished-cube" role="img" aria-label="Kubus utuh dengan enam bidang"><div class="ga-net-cube-face front">DEPAN</div><div class="ga-net-cube-face back">BELAKANG</div><div class="ga-net-cube-face right">KANAN</div><div class="ga-net-cube-face left">KIRI</div><div class="ga-net-cube-face top">ATAS</div><div class="ga-net-cube-face bottom">BAWAH</div></div><span class="ga-net-finished-caption">Kubus tertutup — 6 bidang lengkap</span></div>`;
    const render = () => {
      stage.dataset.cubeFoldStage = String(step);
      $("[data-fold-number]", tools).textContent = `TAHAP ${step + 1} DARI 4`;
      $("[data-fold-title]", tools).textContent = steps[step][0];
      $("[data-fold-text]", tools).textContent = steps[step][1];
      $("[data-fold-progress]", tools).style.width = `${(step + 1) * 25}%`;
      next.textContent = steps[step][2];
      reset.disabled = step === 0;
      finish.disabled = step !== 3;
      // Tahap 3 menampilkan hasil penutupan sebagai kubus utuh.
      // Tahap 4 mempertahankan kubus yang sama untuk pemeriksaan dari berbagai sisi.
      if (step >= 2) {
        if (!stage.querySelector(".ga-net-finished-cube"))
          stage.innerHTML = closedCubeMarkup;
        stage.classList.toggle("is-closing", step === 2);
        stage.classList.toggle("is-closed", step === 3);
      } else {
        if (!stage.querySelector(".cube-fold-scene"))
          stage.innerHTML = netSceneMarkup;
        stage.classList.remove("is-closing", "is-closed");
      }
    };
    next.addEventListener("click", () => {
      if (step < 3) {
        step++;
        render();
        setFeedback(
          step === 3
            ? "Hebat! Semua bidang telah membentuk kubus tertutup."
            : "Bagus! Lanjutkan lipatan berikutnya.",
        );
      } else
        readyMission(
          "Kamu berhasil mengamati jaring-jaring hingga menjadi kubus utuh.",
        );
    });
    reset.addEventListener("click", () => {
      step = 0;
      render();
      setFeedback(
        "Animasi dikembalikan ke bentuk jaring-jaring awal.",
        "retry",
      );
    });
    render();
  }
  function buildArchitect(shape, tools, viewer, wrap, modelPath) {
    const isCube = island === "kubus";
    const isBalok = island === "balok";
    const objectName = isCube
      ? "kotak hadiah berbentuk kubus"
      : isBalok
        ? "kotak sepatu berbentuk balok"
        : `${shape.representativeName || "model " + shape.name.toLowerCase()} berbentuk ${shape.name.toLowerCase()}`;
    const initialSummary = isCube
      ? "Rancangan: kubus dengan rusuk 10 cm."
      : isBalok
        ? "Rancangan: kotak sepatu berbentuk balok dengan skala 100%."
        : `Rancangan: ${shape.representativeName || "model " + shape.name.toLowerCase()} dengan skala 100%.`;

    tools.innerHTML = `<section class="ga-activity">
      <div class="ga-instruction">
        <b>${island === "bola" ? "Atur bola olahraga" : `Rancang ${objectName}`}</b>
        <span>${island === "bola"
          ? "Geser pengatur untuk mengubah ukuran bola olahraga."
          : isCube
            ? "Atur panjang rusuk kotak. Karena berbentuk kubus, panjang, lebar, dan tinggi harus sama."
          : isBalok
            ? "Atur skala kotak sepatu dan amati hubungan bentuknya dengan bangun ruang Balok."
            : (shape.architectIntro || "Atur skala rancangan, pilih warna, lalu amati perubahan model 3D.")}</span>
      </div>
      <div class="ga-design-controls">
        <label for="ga-edge">${isCube ? "Panjang rusuk" : "Skala model"}
          <strong><output data-edge-value>${isCube ? "10 cm" : "100%"}</output></strong>
        </label>
        <input id="ga-edge" type="range" min="5" max="20" value="10" step="1">
        <span class="ga-design-hint">${isCube ? "Panjang = lebar = tinggi" : "Geser untuk memperbesar atau memperkecil model secara proporsional"}</span>
        <b>Pilih warna model</b>
        <div class="ga-color-picks">
          <button type="button" data-tint="pink" aria-label="Pink" class="is-active"></button>
          <button type="button" data-tint="blue" aria-label="Biru"></button>
          <button type="button" data-tint="mint" aria-label="Mint"></button>
          <button type="button" data-tint="yellow" aria-label="Kuning"></button>
        </div>
        ${isBalok ? `<div class="ga-shoebox-actions">
          <button type="button" class="ga-shoebox-toggle" data-shoebox-toggle aria-pressed="false">Buka kotak sepatu</button>
          <span>Amati bagian alas, sisi tegak, dan tutup kotak</span>
        </div>` : ""}
      </div>
      <div class="ga-design-summary" data-design-summary>${initialSummary}</div>
    </section>`;

    const finish = addFinishButton();
    const range = $("#ga-edge", tools);
    const output = $("[data-edge-value]", tools);
    const summary = $("[data-design-summary]", tools);
    const tints = {
      pink: "hue-rotate(300deg) saturate(1.15)",
      blue: "hue-rotate(165deg) saturate(1.2)",
      mint: "hue-rotate(105deg) saturate(1.05)",
      yellow: "hue-rotate(35deg) saturate(1.25)",
    };

    const update = () => {
      const value = Number(range.value);
      const scale = 1 + (value - 10) * 0.025;
      output.textContent = isCube ? `${value} cm` : `${Math.round(scale * 100)}%`;
      summary.textContent = isCube
        ? `Rancangan: kubus dengan panjang, lebar, dan tinggi ${value} cm.`
        : isBalok
          ? `Rancangan: kotak sepatu berbentuk balok dengan skala ${output.textContent}.`
          : `Rancangan: ${shape.representativeName || "model " + shape.name.toLowerCase()} dengan skala ${output.textContent}.`;
      viewer.setAttribute("scale", `${scale} ${scale} ${scale}`);
    };

    range.addEventListener("input", () => {
      update();
      readyMission(
        isCube
          ? "Ukuran kotak hadiah berhasil diperbarui. Periksa kesamaan panjang rusuknya."
          : isBalok
            ? "Ukuran kotak sepatu berhasil diperbarui. Periksa proporsi model Balok."
            : `Skala model ${shape.name.toLowerCase()} berhasil diperbarui.`,
      );
    });

    $$("[data-tint]", tools).forEach((button) => {
      button.addEventListener("click", () => {
        $$("[data-tint]", tools).forEach((item) =>
          item.classList.toggle("is-active", item === button),
        );
        viewer.style.filter = tints[button.dataset.tint];
        readyMission(`Warna rancangan diubah menjadi ${button.getAttribute("aria-label")}.`);
      });
    });

    if (isBalok && shape.architectOpenModel) {
      const toggle = $("[data-shoebox-toggle]", tools);
      let isOpen = false;
      toggle?.addEventListener("click", () => {
        isOpen = !isOpen;
        viewer.src = isOpen ? shape.architectOpenModel : modelPath;
        toggle.textContent = isOpen ? "Tutup kotak sepatu" : "Buka kotak sepatu";
        toggle.setAttribute("aria-pressed", String(isOpen));
        viewer.updateFraming?.();
        readyMission(
          isOpen
            ? "Kotak sepatu dibuka. Amati alas dan empat sisi tegaknya."
            : "Kotak sepatu ditutup kembali. Amati bentuk Balok secara utuh.",
        );
      });
    }

    if (isCube) wrap.classList.add("is-gift-box-focus");
    if (island === "bola") wrap.classList.add("is-bola-architect");
    if (island === "kerucut") wrap.classList.add("is-kerucut-architect");
    viewer.style.display = "block";
    viewer.setAttribute("alt", `Model 3D ${shape.representativeName || shape.name}`);
    viewer.src = modelPath || shape.model;
    viewer.setAttribute("auto-rotate", "");
    viewer.setAttribute("rotation-per-second", "18deg");
    viewer.setAttribute("interaction-prompt", "none");
    viewer.addEventListener("load", () => viewer.updateFraming?.(), { once: true });
    update();
    setFeedback(
      isCube
        ? "Atur ukuran dan warna kotak hadiah. Putar model untuk memeriksa hasilnya."
        : isBalok
          ? "Rancang kotak sepatu, ubah skalanya, lalu buka dan tutup model untuk mengamati bentuk Balok."
          : `Atur skala dan warna ${shape.representativeName || "model " + shape.name.toLowerCase()}, lalu putar untuk memeriksa hasilnya.`,
      "retry",
    );
  }
  function finishMission() {
    if (!missionReady) return;
    const completed = new Set(Array.isArray(state.completed[island]) ? state.completed[island] : []);
    completed.add(mode);
    state.completed[island] = [...completed];
    state.history = Array.isArray(state.history) ? state.history : [];
    state.history.unshift({
      island,
      mode,
      completedAt: new Date().toISOString(),
    });
    state.history = state.history.slice(0, 70);
    save();
    window.dispatchEvent(new CustomEvent("br:progress-updated"));
    patchAssets();
    closeModal();
    const toast = $("#toast");
    if (toast) {
      toast.textContent = `Misi ${modes[mode].name} · ${shapes[island].name} selesai!`;
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2400);
    }
  }
  function closeModal() {
    const modal = $("#gamesModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    const viewer = $("#gamesModelViewer");
    if (viewer) {
      viewer.removeAttribute("src");
      viewer.style.filter = "";
      viewer.removeAttribute("scale");
    }
  }
  function init() {
    const page = $("#gamesView");
    if (!page || page.dataset.gamesReady === "v2") return;
    page.dataset.gamesReady = "v2";
    patchAssets();
    selectIsland(state.selectedIsland || "kubus");
    page.addEventListener("click", (e) => {
      const ib = e.target.closest("[data-island]");
      if (ib) {
        selectIsland(ib.dataset.island, true);
        return;
      }
      const mb = e.target.closest("[data-mode]");
      if (mb) {
        const selectedIsland = state.selectedIsland || "kubus";
        // Pulau Kubus memakai halaman permainan fullscreen tersendiri.
        // Pulau lain tetap menggunakan alur modal lama tanpa perubahan.
        if (selectedIsland === "kubus") {
          const modeMap = {
            spatial: "explore",
            constructor: "challenge",
            net: "challenge",
            architect: "create",
          };
          const gameMode = modeMap[mb.dataset.mode] || "challenge";
          window.location.href = `games/kubus/index.html?mode=${gameMode}`;
          return;
        }
        openMission(selectedIsland, mb.dataset.mode);
      }
    });
    $("#gamesSaveGoals")?.addEventListener("click", () => {
      state.goals = $$("[data-game-goal]:checked").map((x) => x.value);
      save();
      const status = $("#gamesGoalStatus");
      if (status)
        status.textContent = state.goals.length
          ? "Target belajarmu berhasil disimpan! ✨"
          : "Pilih setidaknya satu target belajar.";
    });
    $("#gamesModal")?.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-games]")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#gamesModal")?.classList.contains("is-open"))
        closeModal();
    });
  }
  function loadConfigScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.gamesConfig = "true";
      script.addEventListener("load", resolve, { once: true });
      script.addEventListener("error", () => reject(new Error(`Gagal memuat konfigurasi ${src}`)), { once: true });
      document.head.appendChild(script);
    });
  }

  async function ensureShapeConfigs() {
    const required = ["kubus", "balok", "prisma", "limas", "tabung", "kerucut", "bola"];
    for (const key of required) {
      if (!shapes[key]) await loadConfigScript(`js/games-${key}.js`);
    }
    const missing = required.filter((key) => !shapes[key]);
    if (missing.length) {
      throw new Error(`Konfigurasi pulau belum lengkap: ${missing.join(", ")}`);
    }
    // Pastikan setiap materi memiliki model kontekstual untuk Geometry Architect.
    const missingModels = required.filter((key) => !shapes[key].architectModel);
    if (missingModels.length) {
      throw new Error(`Model perwakilan belum ditentukan: ${missingModels.join(", ")}`);
    }
  }

  function boot() {
    ensureShapeConfigs()
      .then(init)
      .catch((error) => {
        console.error("[BangunRuangGames] Inisialisasi Games gagal:", error);
        const status = $("#gamesGoalStatus");
        if (status) status.textContent = "Fitur Games belum dapat dimuat. Periksa file konfigurasi di folder js.";
      });
  }

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();

  window.BangunRuangGames = {
    openMission,
    selectIsland,
    updateDashboard: patchAssets,
  };
})();
