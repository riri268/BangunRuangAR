/* Progres Belajar BangunRuangAR
   Sumber progres: Materi (7), Kuis (9), dan Latihan Soal (1).
   Data tersimpan lokal pada browser/perangkat siswa.
*/
(() => {
  "use strict";

  const STORAGE_KEY = "bangunruangLearningProgress.v1";
  const PARENT_EMAIL_KEY = "bangunruangProgress.parentEmail.v1";
  const $ = (selector, root = document) => root.querySelector(selector);
  const asset = (name) => `assets/images/progresbelajar/${name}`;

  const materials = [
    { id: "kubus", name: "Kubus", symbol: "🧊", tone: "blue" },
    { id: "balok", name: "Balok", symbol: "📦", tone: "mint" },
    { id: "prisma", name: "Prisma", symbol: "🔷", tone: "pink" },
    { id: "limas", name: "Limas", symbol: "🔺", tone: "yellow" },
    { id: "tabung", name: "Tabung", symbol: "🥫", tone: "mint" },
    { id: "kerucut", name: "Kerucut", symbol: "🍦", tone: "pink" },
    { id: "bola", name: "Bola", symbol: "⚽", tone: "blue" },
  ];

  const quizTypes = [
    { id: "materi", name: "Kuis Per Materi", total: 7, desc: "Selesaikan kuis pada setiap bangun ruang.", icon: asset("icon_kuispermateri.png") },
    { id: "campuran", name: "Kuis Campuran", total: 1, desc: "Uji pemahaman dari ketujuh bangun ruang.", icon: asset("icon_kuiscampuran.png") },
    { id: "tantangan", name: "Kuis Tantangan", total: 1, desc: "Selesaikan tantangan penalaran C4–C5.", icon: asset("mode.png") },
  ];

  function normalizeTopic(value) {
    return String(value || "").trim().toLocaleLowerCase("id");
  }

  function emptyState() {
    return { materials: {}, quizzes: { materi: {}, campuran: null, tantangan: null }, latihan: null, history: [] };
  }

  function readState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      const base = emptyState();
      if (!raw || typeof raw !== "object") return base;
      return {
        materials: raw.materials && typeof raw.materials === "object" ? raw.materials : {},
        quizzes: {
          materi: raw.quizzes?.materi && typeof raw.quizzes.materi === "object" ? raw.quizzes.materi : {},
          campuran: raw.quizzes?.campuran || null,
          tantangan: raw.quizzes?.tantangan || null,
        },
        latihan: raw.latihan || null,
        history: Array.isArray(raw.history) ? raw.history : [],
      };
    } catch (_) {
      return emptyState();
    }
  }

  function writeState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new Event("br:progress-updated"));
    } catch (_) {
      window.showToast?.("Progres belum dapat disimpan. Periksa penyimpanan browser.");
    }
  }

  function recordLearningProgress(type, subtype, topic, details = {}) {
    const state = readState();
    const now = new Date().toISOString();
    const scoreValue = details.score;
    const hasValidScore = scoreValue !== null
      && scoreValue !== undefined
      && String(scoreValue).trim() !== ""
      && Number.isFinite(Number(scoreValue));
    const score = hasValidScore ? Number(scoreValue) : null;
    const weakTopics = Array.isArray(details.weakTopics) ? details.weakTopics : [];
    const incorrectTopics = Array.isArray(details.incorrectTopics) ? details.incorrectTopics : [];
    const weakIndicators = Array.isArray(details.weakIndicators) ? details.weakIndicators : [];
    const topicResults = Array.isArray(details.topicResults) ? details.topicResults : [];
    let label = "";
    let itemTopic = "";

    if (type === "materi") {
      const id = normalizeTopic(subtype);
      if (!materials.some((item) => item.id === id)) return;
      state.materials[id] = { completedAt: now };
      label = "Materi dipelajari";
      itemTopic = materials.find((item) => item.id === id).name;
    } else if (type === "kuis") {
      if (subtype === "materi") {
        const id = normalizeTopic(topic);
        if (!materials.some((item) => item.id === id)) return;
        state.quizzes.materi[id] = {
          completedAt: now, score, total: details.total || null,
          weakTopics, incorrectTopics, weakIndicators, topicResults,
        };
        itemTopic = materials.find((item) => item.id === id).name;
        label = `Kuis Per Materi · ${itemTopic}`;
      } else if (subtype === "campuran" || subtype === "tantangan") {
        state.quizzes[subtype] = {
          completedAt: now, score, total: details.total || null,
          topics: Array.isArray(details.topics) ? details.topics : [],
          weakTopics, incorrectTopics, weakIndicators, topicResults,
        };
        label = subtype === "campuran" ? "Kuis Campuran" : "Kuis Tantangan";
      } else return;
    } else if (type === "latihan") {
      state.latihan = {
        completedAt: now,
        score,
        total: details.total || null,
        topics: Array.isArray(details.topics) ? details.topics : [],
        weakTopics,
        incorrectTopics,
        weakIndicators,
        topicResults,
      };
      label = "Latihan Soal";
    } else return;

    state.history.unshift({
      type, label, topic: itemTopic, score, completedAt: now,
      topics: Array.isArray(details.topics) ? details.topics : [],
      weakTopics,
      incorrectTopics,
      weakIndicators,
      topicResults,
    });
    state.history = state.history.slice(0, 30);
    writeState(state);
  }

  // Dipakai oleh materi.js, kuis.js, dan latihan-soal.js.
  window.recordLearningProgress = recordLearningProgress;

  function completedMaterialCount(state) {
    return materials.filter((item) => state.materials[item.id]?.completedAt).length;
  }

  function completedQuizCount(state) {
    return Object.keys(state.quizzes.materi).filter((id) => materials.some((item) => item.id === id)).length
      + (state.quizzes.campuran?.completedAt ? 1 : 0)
      + (state.quizzes.tantangan?.completedAt ? 1 : 0);
  }

  function totalCompleted(state) {
    return completedMaterialCount(state) + completedQuizCount(state) + (state.latihan?.completedAt ? 1 : 0);
  }

  const TOTAL_ACTIVITIES = 17;
  const percent = (value, total) => total ? Math.round((value / total) * 100) : 0;

  function setText(selector, value) {
    const node = $(selector);
    if (node) node.textContent = value;
  }

  function setHeadingAssets() {
    const headingIcons = [
      ["modes", "icon_kuis.png", "Aktivitas belajar"],
      ["medals", "ic_bintang.png", "Pencapaian belajar"],
      ["history", "aktivitas.png", "Aktivitas terbaru"],
      ["collection", "icon_materi.png", "Koleksi materi"],
    ];
    headingIcons.forEach(([key, file, alt]) => {
      const sticker = $(`#progressView [data-progress-heading-icon="${key}"]`);
      if (sticker) sticker.innerHTML = `<img src="${asset(file)}" alt="${alt}" loading="lazy">`;
    });

    const title = $("#progressView .progress-modes-panel .progress-panel-heading h2");
    const desc = $("#progressView .progress-modes-panel .progress-panel-heading p");
    if (title) title.textContent = "Progres Materi, Kuis, dan Latihan";
    if (desc) desc.textContent = "Pantau penyelesaian setiap bagian pembelajaran.";
    const islandTitle = $("#progressView .progress-materials-panel .progress-panel-heading h2");
    const islandDesc = $("#progressView .progress-materials-panel .progress-panel-heading p");
    if (islandTitle) islandTitle.textContent = "Rincian Materi yang Dipelajari";
    if (islandDesc) islandDesc.textContent = "Tujuh materi akan ditandai setelah kamu mempelajarinya.";
    const medalTitle = $("#progressView .progress-badges-panel .progress-panel-heading h2");
    if (medalTitle) medalTitle.textContent = "Lencana Pencapaian";
  }

  // Ringkasan progres pada halaman Progres Belajar telah dihapus.
  // Perhitungan ringkas berikut hanya memperbarui indikator kecil di Beranda.
  function renderHomeProgress(state) {
    const total = totalCompleted(state);
    const activityPercent = percent(total, TOTAL_ACTIVITIES);
    const homeRing = $(".hero-progress .progress-ring");
    const homePercent = $(".hero-progress .progress-ring span");
    const homeCount = $(".hero-progress .progress-count");
    const homeNote = $(".hero-progress .progress-content small");

    if (homePercent) homePercent.textContent = `${activityPercent}%`;
    if (homeCount) homeCount.textContent = `${total}/${TOTAL_ACTIVITIES}`;
    if (homeNote) homeNote.textContent = "Aktivitas Selesai";
    if (homeRing) {
      homeRing.style.background = `conic-gradient(#42c86d ${activityPercent}%, #dce9f2 ${activityPercent}% 100%)`;
      homeRing.setAttribute("aria-label", `Progres belajar ${activityPercent} persen`);
    }
  }

  function renderMaterials(state) {
    const host = $("#progressIslandGrid");
    if (!host) return;
    host.innerHTML = materials.map((item, index) => {
      const done = Boolean(state.materials[item.id]?.completedAt);
      return `<article class="progress-material-card tone-${item.tone} ${done ? "is-complete" : "is-pending"}">
        <span class="progress-material-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="progress-material-symbol" aria-hidden="true">${item.symbol}</span>
        <strong>${item.name}</strong>
        <small>${done ? "✓ Sudah dipelajari" : "Belum dipelajari"}</small>
      </article>`;
    }).join("");
  }

  function renderModes(state) {
    const host = $("#progressModeGrid");
    if (!host) return;
    const materialCount = completedMaterialCount(state);
    const quizCount = completedQuizCount(state);
    const latihanCount = state.latihan?.completedAt ? 1 : 0;
    const rows = [
      { name: "Materi", desc: "Pelajari tujuh bangun ruang dan karakteristiknya.", count: materialCount, total: 7, icon: asset("ic_peta.png"), tone: "blue" },
      { name: "Kuis", desc: "Selesaikan kuis per materi, campuran, dan tantangan.", count: quizCount, total: 9, icon: asset("icon_kuiscampuran.png"), tone: "pink" },
      { name: "Latihan Soal", desc: "Kerjakan latihan dan pelajari pembahasannya.", count: latihanCount, total: 1, icon: asset("mode.png"), tone: "yellow" },
    ];
    host.innerHTML = rows.map((row) => `<article class="progress-mode-card">
      <div class="progress-mode-icon"><img src="${row.icon}" alt="Ilustrasi ${row.name}" loading="lazy"></div>
      <div class="progress-mode-copy"><h3>${row.name}</h3>
      <p>${row.desc}</p>
      <div class="progress-mode-track"><span style="width:${percent(row.count, row.total)}%"></span></div>
      <span class="progress-mode-count">${row.count}/${row.total} selesai</span></div>
    </article>`).join("");
  }

  function renderMedals(state) {
    const host = $("#progressMedalGrid");
    if (!host) return;
    const materialCount = completedMaterialCount(state);
    const quizCount = completedQuizCount(state);
    const latihanDone = Boolean(state.latihan?.completedAt);
    const medals = [
      { name: "Langkah Pertama", earned: totalCompleted(state) >= 1, open: "01-medali-penjelajah-terbuka.png", locked: "04-medali-penjelajah-terkunci.png", requirement: "Selesaikan satu aktivitas belajar." },
      { name: "Sahabat Kuis", earned: quizCount === 9, open: "02-medali-pengamat-terbuka.png", locked: "05-medali-pengamat-terkunci.png", requirement: "Selesaikan sembilan aktivitas kuis." },
      { name: "Pembelajar Tuntas", earned: materialCount === 7 && quizCount === 9 && latihanDone, open: "03-medali-ahli-geometri-terbuka.png", locked: "06-medali-ahli-geometri-terkunci.png", requirement: "Selesaikan seluruh materi, kuis, dan latihan soal." },
    ];
    let earnedCount = 0;
    host.innerHTML = medals.map((medal) => {
      if (medal.earned) earnedCount++;
      return `<article class="progress-medal-card ${medal.earned ? "is-earned" : "is-locked"}">
        <img src="${asset(medal.earned ? medal.open : medal.locked)}" alt="Lencana ${medal.name}, ${medal.earned ? "terbuka" : "terkunci"}" loading="lazy">
        <strong>${medal.name}</strong><small>${medal.earned ? "Terbuka" : "Terkunci"}</small>
      </article>`;
    }).join("");
    setText("#progressMedalNote", earnedCount === 3
      ? "Hebat! Seluruh lencana pencapaian berhasil kamu buka."
      : `${earnedCount} dari 3 lencana terbuka. ${medals.find((item) => !item.earned)?.requirement || ""}`);
  }

  function insightItem(iconName, title, description) {
    return `<div class="progress-insight-item"><span><img src="${asset(iconName)}" alt=""></span><div><strong>${title}</strong><p>${description}</p></div></div>`;
  }

  function renderInsight(state) {
    const host = $("#progressInsightContent");
    if (!host) return;
    const materialCount = completedMaterialCount(state);
    const quizCount = completedQuizCount(state);
    const latihanDone = Boolean(state.latihan?.completedAt);
    const items = [];
    if (!materialCount) {
      items.push(insightItem("ic_juara.png", "Mulai dari materi", "Pilih satu bangun ruang dan pelajari unsur, bentuk, serta karakteristiknya."));
    } else {
      const remaining = materials.filter((item) => !state.materials[item.id]?.completedAt).map((item) => item.name);
      items.push(insightItem("ic_juara.png", "Materi dipelajari", `${materialCount} dari 7 materi sudah kamu pelajari${remaining.length ? `. Materi berikutnya: ${remaining[0]}` : ". Semua materi sudah dipelajari"}.`));
    }
    if (quizCount < 9) {
      const pending = [];
      if (Object.keys(state.quizzes.materi).length < 7) pending.push("Kuis Per Materi");
      if (!state.quizzes.campuran?.completedAt) pending.push("Kuis Campuran");
      if (!state.quizzes.tantangan?.completedAt) pending.push("Kuis Tantangan");
      items.push(insightItem("icon_target.png", "Target kuis berikutnya", `Kamu telah menyelesaikan ${quizCount} dari 9 aktivitas kuis. Lanjutkan: ${pending.join(", ")}.`));
    } else {
      items.push(insightItem("icon_target.png", "Kuis telah lengkap", "Semua jenis kuis sudah kamu selesaikan. Periksa kembali hasil dan pembahasannya."));
    }
    items.push(insightItem("ic_peta.png", latihanDone ? "Latihan sudah selesai" : "Uji pemahamanmu", latihanDone ? "Latihan Soal sudah tercatat. Kamu dapat mengulanginya untuk memperdalam pemahaman." : "Selesaikan Latihan Soal setelah mempelajari materi dan mengerjakan kuis."));
    host.innerHTML = items.join("");
  }

  function formatDate(value) {
    if (!value) return "Waktu belum tercatat";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
    return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(date);
  }

  function renderHistory(state) {
    const host = $("#progressHistoryList");
    if (!host) return;
    const records = state.history.filter((item) => item?.completedAt).slice(0, 5);
    if (!records.length) {
      host.innerHTML = `<div class="progress-history-empty">Belum ada aktivitas yang tercatat. Yuk, mulai belajar! 🌈</div>`;
      return;
    }
    host.innerHTML = records.map((item) => {
      const scoreText = item.score === null || item.score === undefined ? "" : ` · Nilai ${item.score}%`;
      return `<div class="progress-history-item">
        <span class="progress-history-icon"><img src="${asset("aktivitas.png")}" alt="" loading="lazy"></span>
        <div class="progress-history-copy"><strong>${String(item.label || "Aktivitas belajar").replace(/[&<>"]/g, "")}</strong><small>${formatDate(item.completedAt)}${scoreText}</small></div>
        <span class="progress-history-status">Selesai</span>
      </div>`;
    }).join("");
  }

  function renderSupport() {
    const panel = $("#progressView .progress-support-panel");
    if (!panel) return;
    const copy = $(".progress-support-copy", panel);
    const status = $(".progress-support-status", panel);
    if (copy) {
      copy.innerHTML = `<span class="progress-section-kicker">BELAJAR BERSAMA</span>
        <h2>Pantauan Guru &amp; Orang Tua</h2>
        <p>Progres materi, kuis, dan latihan tersimpan pada browser/perangkat ini. Sinkronisasi lintas perangkat dan laporan email otomatis memerlukan backend.</p>`;
    }
    let savedEmail = "";
    try { savedEmail = localStorage.getItem(PARENT_EMAIL_KEY) || ""; } catch (_) {}
    if (status) {
      status.innerHTML = savedEmail
        ? `<span class="progress-status-dot is-saved"></span><strong>Email sudah dicatat</strong><small>Perangkat ini</small>`
        : `<span class="progress-status-dot"></span><strong>Atur penerima laporan</strong><small>Belum diatur</small>`;
    }
    let formBox = $(".progress-monitor-box", panel);
    if (!formBox) {
      formBox = document.createElement("div");
      formBox.className = "progress-monitor-box";
      panel.appendChild(formBox);
    }
    formBox.innerHTML = `<div class="progress-email-features" aria-label="Isi laporan">
      <span><b>▥</b> Hasil Kuis &amp; Latihan</span><span><b>▦</b> Rekap Progres</span><span><b>♧</b> Perkembangan Materi</span>
      </div><form class="progress-email-form" data-progress-email-form>
      <label class="progress-email-input-wrap"><span aria-hidden="true">✉</span>
      <input type="email" name="parentEmail" value="${savedEmail.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" placeholder="Masukkan alamat email (contoh: nama@email.com)" aria-label="Alamat email guru atau orang tua" autocomplete="email" required></label>
      <button class="progress-email-submit" type="submit"><span aria-hidden="true">➤</span> Simpan Email &amp; Aktifkan Laporan</button>
      <small class="progress-email-feedback" role="status">${savedEmail ? "Email tersimpan di browser ini. Pengiriman laporan otomatis memerlukan backend." : "Masukkan email penerima laporan. Pengiriman otomatis memerlukan backend."}</small>
      </form>`;
  }


  // Rencana Belajarku adalah sumber data tunggal untuk panel jalur belajar.
  // Prioritaskan API SRL jika sudah tersedia; localStorage menjadi fallback
  // agar panel tetap dapat dirender saat progress.js dimuat lebih dahulu.
  function readSRLPlan() {
    try {
      const apiPlan = window.BangunRuangSRL?.getPlan?.();
      if (apiPlan && typeof apiPlan === "object") return apiPlan;
    } catch (_) {}
    try {
      return JSON.parse(localStorage.getItem("br_srl_learning_plan_v2") || "null");
    } catch (_) {
      return null;
    }
  }

  function renderSRLPlan() {
    const host = $("#progressSRLPlanContent");
    const action = $("#progressSRLPlanAction");
    if (!host) return;

    const plan = readSRLPlan();
    const activityLabels = {
      material: "Materi",
      video: "Video",
      explore: "Eksplorasi 3D",
      practice: "Latihan Soal",
      quiz: "Kuis",
    };
    const activityIcons = {
      material: "icon_materi.png",
      video: "icon_video.png",
      explore: "icon_Eksplorasi3D.png",
      practice: "icon_latihansoal.png",
      quiz: "icon_kuis.png",
    };
    const activityTones = {
      material: "blue",
      video: "pink",
      explore: "blue",
      practice: "yellow",
      quiz: "mint",
    };
    const topicLabels = {
      kubus: "Kubus", balok: "Balok", prisma: "Prisma", limas: "Limas",
      tabung: "Tabung", kerucut: "Kerucut", bola: "Bola",
    };
    const escapeHTML = (value) => String(value ?? "—").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
    const formatDuration = (seconds) => {
      const total = Math.max(0, Math.floor(Number(seconds) || 0));
      const minutes = Math.floor(total / 60);
      const remaining = total % 60;
      return remaining ? `${minutes} menit ${remaining} detik` : `${minutes} menit`;
    };
    const image = (file, alt, className = "") =>
      `<img class="${className}" src="${asset(file)}" alt="${escapeHTML(alt)}" loading="lazy" onerror="this.hidden=true">`;

    const sticker = $("#progressView .progress-srl-plan-sticker");
    if (sticker) {
      sticker.innerHTML = image("pemantauan.png", "Ikon pemantauan rencana belajar", "progress-srl-heading-icon");
      sticker.setAttribute("aria-hidden", "true");
    }

    // Tidak ada rencana atau tidak ada aktivitas valid: jangan tampilkan baris contoh.
    const allowedKeys = Object.keys(activityLabels);
    const activities = Array.isArray(plan?.activities)
      ? [...new Set(plan.activities.filter((key) => allowedKeys.includes(key)))]
      : [];

    if (!activities.length) {
      host.innerHTML = `<div class="progress-srl-empty">
        <strong>Belum ada Rencana Belajarku.</strong>
        <p>Susun dan simpan rencana belajar terlebih dahulu. Kegiatan pilihanmu akan muncul otomatis di sini.</p>
      </div>`;
      if (action) {
        action.hidden = false;
        action.textContent = "Buat Rencana Belajar";
        action.dataset.destination = "plan";
        action.classList.remove("has-plan-image");
        action.setAttribute("aria-label", "Buat Rencana Belajar");
      }
      return;
    }

    // Pertahankan urutan activities dari modul Rencana Belajarku karena
    // modul tersebut sudah mengurutkannya berdasarkan strategi siswa.
    const completed = new Set(
      Array.isArray(plan.completedActivities) ? plan.completedActivities.filter((key) => allowedKeys.includes(key)) : []
    );
    const launched = new Set(
      Array.isArray(plan.launchedActivities) ? plan.launchedActivities.filter((key) => allowedKeys.includes(key)) : []
    );
    const total = activities.length;
    const completedCount = activities.filter((key) => completed.has(key)).length;
    const completion = Math.round((completedCount / total) * 100);
    const allDone = completedCount === total;

    const activeClockKey = plan.activeActivityClock?.activity;
    const storedIndex = Number.isInteger(Number(plan.currentActivityIndex))
      ? Number(plan.currentActivityIndex)
      : 0;
    const storedCurrent = activities[storedIndex];
    // Jika indeks tersimpan sudah menunjuk kegiatan selesai, cari kegiatan
    // pertama yang belum selesai agar label "siap dimulai" tidak salah posisi.
    const firstPending = activities.find((key) => !completed.has(key));
    const currentKey = storedCurrent && !completed.has(storedCurrent)
      ? storedCurrent
      : firstPending;

    const isClockRunning = !!activeClockKey
      && activities.includes(activeClockKey)
      && !completed.has(activeClockKey);
    const hasStarted = !!plan.startedAt || plan.status === "in_progress";
    const status = allDone
      ? "Selesai"
      : isClockRunning
        ? "Sedang Berjalan"
        : hasStarted
          ? "Perlu Dilanjutkan"
          : "Belum Dimulai";
    const statusClass = allDone
      ? "is-complete"
      : status === "Sedang Berjalan"
        ? "is-active"
        : status === "Belum Dimulai"
          ? "is-planned"
          : "is-resume";

    const topics = (Array.isArray(plan.topics) ? plan.topics : [])
      .map((key) => topicLabels[key] || key).join(", ") || "Belum dipilih";
    const strategies = Array.isArray(plan.srlPlanStrategy)
      ? plan.srlPlanStrategy.join(" · ")
      : String(plan.srlPlanStrategy || "Belum ditentukan");
    const target = plan.srlPlanTarget || "Belum ditentukan";
    const actualSeconds = Number(plan.actualStudyTimeSeconds || 0);
    const targetMinutes = Number(plan.srlPlanDuration || 0);

    const metaItems = [
      { label: "Materi pilihan", value: topics, icon: "icon_materi.png", tone: "blue" },
      { label: "Target belajar", value: target, icon: "icon_target.png", tone: "pink" },
      { label: "Strategi belajar", value: strategies, icon: "buku.png", tone: "mint" },
      { label: "Durasi belajar", value: `${targetMinutes || "—"} menit ditargetkan · ${formatDuration(actualSeconds)} aktual`, icon: "aktivitas.png", tone: "lavender" },
    ];
    const metaMarkup = metaItems.map((item) => `
      <div class="progress-srl-meta-item tone-${item.tone}">
        <span class="progress-srl-meta-icon">${image(item.icon, item.label)}</span>
        <span class="progress-srl-meta-copy">
          <small>${item.label}</small>
          <strong>${escapeHTML(item.value)}</strong>
        </span>
      </div>`).join("");

    const rows = activities.map((key, index) => {
      const done = completed.has(key);
      const isActive = !done && isClockRunning && key === activeClockKey;
      const isCurrent = !done && key === currentKey;
      const wasLaunched = launched.has(key);

      let stateLabel;
      let stateClass;
      if (done) {
        stateLabel = "Selesai";
        stateClass = "is-complete";
      } else if (isActive) {
        stateLabel = "Sedang dipelajari";
        stateClass = "is-active";
      } else if (isCurrent && !wasLaunched) {
        stateLabel = "Siap dimulai";
        stateClass = "is-pending";
      } else if (wasLaunched) {
        stateLabel = "Perlu dilanjutkan";
        stateClass = "is-resume";
      } else {
        stateLabel = "Menunggu giliran";
        stateClass = "is-pending";
      }

      const dataState = done ? "complete" : isActive ? "active" : isCurrent && !wasLaunched ? "ready" : wasLaunched ? "resume" : "waiting";
      return `<li class="progress-srl-activity ${stateClass} activity-${key} tone-${activityTones[key]}" data-activity="${key}" data-state="${dataState}">
        <span class="progress-srl-activity-number">${done ? "✓" : index + 1}</span>
        <span class="progress-srl-activity-icon">${image(activityIcons[key], activityLabels[key])}</span>
        <span class="progress-srl-activity-name">${escapeHTML(activityLabels[key])}</span>
        <span class="progress-srl-activity-state">${stateLabel}</span>
      </li>`;
    }).join("");

    const guidance = allDone
      ? "Hebat! Semua kegiatan yang kamu rencanakan sudah selesai. Sekarang buka Evaluasi Diriku untuk merefleksikan proses belajarmu."
      : status === "Belum Dimulai"
        ? `Rencanamu sudah tersimpan dengan ${total} kegiatan. Mulai dari ${activityLabels[currentKey] || "kegiatan pertama"} ketika kamu siap.`
        : status === "Sedang Berjalan"
          ? `Kamu sedang mengerjakan ${activityLabels[activeClockKey]}. Setelah selesai, lanjutkan kegiatan berikutnya sesuai urutan rencanamu.`
          : `Kamu sudah menyelesaikan ${completedCount} dari ${total} kegiatan. Lanjutkan ${activityLabels[currentKey] || "kegiatan berikutnya"} agar rencanamu terpenuhi.`;

    host.innerHTML = `<div class="progress-srl-summary">
        <div class="progress-srl-summary-main">
          <div class="progress-srl-status-row">
            <span class="progress-srl-status ${statusClass}">${status}</span>
            <strong>${completedCount} dari ${total} kegiatan selesai</strong>
          </div>
          <div class="progress-srl-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${completion}" aria-label="Ketercapaian Rencana Belajarku">
            <span style="width:${completion}%"></span>
          </div>
          <p class="progress-srl-percent">${completion}% rencana tercapai</p>
        </div>
        <div class="progress-srl-meta">${metaMarkup}</div>
      </div>
      <div class="progress-srl-activity-wrap">
        <h3><span class="progress-srl-activity-heading-icon">${image("pemantauan.png", "Ikon pemantauan jalur belajar")}</span><span>Rincian Jalur Belajarmu</span></h3>
        <ul class="progress-srl-activity-list">${rows}</ul>
      </div>
      <p class="progress-srl-guidance">${escapeHTML(guidance)}</p>`;

    if (action) {
      action.hidden = false;
      const actionLabel = allDone
        ? "Lihat Evaluasi Diriku"
        : status === "Belum Dimulai"
          ? "Mulai Rencana Belajar"
          : "Lanjutkan Rencana";
      action.textContent = actionLabel;
      action.dataset.destination = allDone
        ? "evaluation"
        : status === "Belum Dimulai"
          ? "plan"
          : "continue";
      action.classList.toggle("has-plan-image", !allDone && status !== "Belum Dimulai");
      action.setAttribute("aria-label", actionLabel);
    }
  }

  function renderEvaluation(state) {
    const host = $("#progressEvaluationContent");
    if (!host) return;

    const panel = host.closest(".progress-evaluation-panel");
    const heading = panel?.querySelector(".progress-panel-heading");
    if (heading) {
      heading.classList.add("progress-evaluation-heading");
      const oldSticker = heading.querySelector(".progress-heading-sticker");
      if (oldSticker) oldSticker.remove();

      let icon = heading.querySelector(".progress-evaluation-heading-icon");
      if (!icon) {
        icon = document.createElement("span");
        icon.className = "progress-evaluation-heading-icon";
        icon.setAttribute("aria-hidden", "true");
        heading.insertBefore(icon, heading.firstChild);
      }
      icon.innerHTML = `<img src="${asset("pemantauan.png")}" alt="">`;

      let headingCopy = heading.querySelector(":scope > .progress-evaluation-heading-copy");
      if (!headingCopy) {
        headingCopy = document.createElement("div");
        headingCopy.className = "progress-evaluation-heading-copy";
        [...heading.childNodes].forEach((node) => {
          if (node !== icon) headingCopy.appendChild(node);
        });
        heading.appendChild(headingCopy);
      }
    }

    const plan = readSRLPlan() || {};
    const isValidScore = (value) => value !== null
      && value !== undefined
      && String(value).trim() !== ""
      && Number.isFinite(Number(value));
    const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);

    const topicNames = {
      kubus: "Kubus", balok: "Balok", prisma: "Prisma", limas: "Limas",
      tabung: "Tabung", kerucut: "Kerucut", bola: "Bola",
    };
    const normalize = (value) => String(value ?? "")
      .trim()
      .toLocaleLowerCase("id")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const normalizeTopicId = (value) => normalize(value).replace(/[^a-z0-9]/g, "");
    const cleanTopics = (values) => {
      const list = Array.isArray(values) ? values : values ? [values] : [];
      return [...new Set(list.map((value) => {
        const raw = typeof value === "object" && value
          ? (value.id || value.name || value.topic || value.value)
          : value;
        const id = normalizeTopicId(raw);
        return topicNames[id] || (typeof raw === "string" ? raw.trim() : "");
      }).filter(Boolean))];
    };
    const dateValue = (value) => {
      const time = value ? new Date(value).getTime() : 0;
      return Number.isFinite(time) ? time : 0;
    };

    // Baca variasi nama properti agar tetap kompatibel dengan versi
    // penyimpanan Rencana Belajarku yang berbeda.
    const firstDefined = (...values) => values.find((value) =>
      value !== undefined && value !== null && String(value).trim() !== "");
    const planGoal = String(firstDefined(
      plan.srlPlanPurpose, plan.srlPlanGoal, plan.learningGoal, plan.goal, plan.tujuan, plan.purpose
    ) || "").trim();
    const planTarget = String(firstDefined(
      plan.srlPlanTarget, plan.learningTarget, plan.target, plan.sasaran
    ) || "").trim();
    const planTopics = [...new Set(cleanTopics(firstDefined(
      plan.topics, plan.selectedTopics, plan.materials, plan.materi
    )).map((topic) => {
      const id = normalizeTopicId(topic);
      if (id === "prismasegitiga") return "Prisma";
      if (id === "limassegiempat") return "Limas";
      return topic;
    }))];
    const rawActivities = firstDefined(plan.activities, plan.selectedActivities, plan.kegiatan, []);
    const activityAliases = {
      material: "material", materi: "material",
      video: "video",
      explore: "explore", exploration: "explore", eksplorasi: "explore", "eksplorasi3d": "explore",
      practice: "practice", latihan: "practice", "latihansoal": "practice",
      quiz: "quiz", kuis: "quiz",
    };
    const plannedActivities = [...new Set((Array.isArray(rawActivities) ? rawActivities : [])
      .map((item) => {
        const raw = typeof item === "object" && item
          ? (item.id || item.key || item.value || item.name)
          : item;
        return activityAliases[normalize(raw).replace(/[^a-z0-9]/g, "")];
      })
      .filter(Boolean))];

    const rawStrategies = firstDefined(
      plan.srlPlanStrategy, plan.strategies, plan.strategy, plan.strategi, []
    );
    const plannedStrategies = [...new Set((Array.isArray(rawStrategies) ? rawStrategies : [rawStrategies])
      .map((item) => String(item ?? "").trim()).filter(Boolean))];

    const confidence = String(firstDefined(
      plan.srlPlanConfidence, plan.confidence, plan.keyakinan, ""
    ) || "").trim();
    const difficulty = String(firstDefined(
      plan.srlPlanDifficulty, plan.difficulty, plan.level, plan.tingkatKesulitan, ""
    ) || "").trim();

    const scoreRecords = [];
    const canonicalTopic = (value) => {
      const id = normalizeTopicId(value);
      const aliases = {
        prismasegitiga: "Prisma", limassegiempat: "Limas",
        prisma: "Prisma", limas: "Limas",
      };
      return topicNames[id] || aliases[id] || (typeof value === "string" ? value.trim() : "");
    };
    const canonicalId = (value) => normalizeTopicId(canonicalTopic(value));
    const cleanIndicators = (values) => {
      const list = Array.isArray(values) ? values : values ? [values] : [];
      return list.map((item) => {
        if (typeof item === "string") return item.trim();
        if (!item || typeof item !== "object") return "";
        const topic = canonicalTopic(item.topic || item.material || "");
        const indicator = String(item.indicator || item.prompt || item.label || "").trim();
        const level = String(item.level || "").trim();
        if (!indicator) return "";
        return `${topic ? `${topic} — ` : ""}${indicator}${level ? ` (${level})` : ""}`;
      }).filter(Boolean);
    };
    const addTopicRecord = (record, topic, result) => {
      if (!isValidScore(result?.score)) return;
      scoreRecords.push({
        value: Number(result.score),
        source: record.source,
        type: record.type,
        topics: [canonicalTopic(topic)],
        weakTopics: cleanTopics(result.weakTopics || []).map(canonicalTopic),
        weakIndicators: cleanIndicators(result.weakIndicators || []),
        time: dateValue(result.completedAt || record.completedAt),
      });
    };
    const addRecord = (record) => {
      if (!record?.completedAt || !isValidScore(record.score)) return;
      const topicResults = Array.isArray(record.topicResults) ? record.topicResults : [];
      if (topicResults.length) {
        topicResults.forEach((result) => addTopicRecord(record, result.topic || result.material, result));
        return;
      }
      // Kompatibilitas dengan hasil lama yang belum memiliki rincian per materi.
      const topics = cleanTopics(record.topics || (record.topic ? [record.topic] : []));
      scoreRecords.push({
        value: Number(record.score), source: record.source, type: record.type,
        topics: topics.map(canonicalTopic), weakTopics: cleanTopics(record.weakTopics || record.incorrectTopics || []).map(canonicalTopic),
        weakIndicators: cleanIndicators(record.weakIndicators || record.incorrectIndicators || []),
        time: dateValue(record.completedAt), legacyAggregate: topics.length > 1,
      });
    };

    Object.entries(state.quizzes?.materi || {}).forEach(([id, item]) => {
      if (!item?.completedAt) return;
      addRecord({ ...item, type: "kuis", source: `Kuis Per Materi · ${canonicalTopic(id)}`, topics: [id] });
    });
    ["campuran", "tantangan"].forEach((key) => {
      const item = state.quizzes?.[key];
      if (item?.completedAt) addRecord({ ...item, type: "kuis", source: key === "campuran" ? "Kuis Campuran" : "Kuis Tantangan" });
    });
    if (state.latihan?.completedAt) {
      addRecord({ ...state.latihan, type: "latihan", source: "Latihan Soal" });
    }

    scoreRecords.sort((a, b) => b.time - a.time);
    let effectiveScoreRecord = null;
    let evaluatedTopics = [];
    let coverageText = "";
    if (planTopics.length) {
      const latestByTopic = new Map();
      planTopics.forEach((plannedTopic) => {
        const plannedId = canonicalId(plannedTopic);
        const match = scoreRecords.find((record) =>
          record.topics.some((topic) => canonicalId(topic) === plannedId));
        if (match) latestByTopic.set(plannedId, { ...match, plannedTopic: canonicalTopic(plannedTopic) });
      });
      evaluatedTopics = [...latestByTopic.values()];
      if (evaluatedTopics.length) {
        const average = evaluatedTopics.reduce((sum, item) => sum + Number(item.value), 0) / evaluatedTopics.length;
        const allWeakTopics = [...new Set(evaluatedTopics.flatMap((item) => item.weakTopics || []))];
        const allWeakIndicators = [...new Set(evaluatedTopics.flatMap((item) => item.weakIndicators || []))];
        effectiveScoreRecord = {
          value: Math.round(average),
          source: `Rata-rata hasil terbaru ${evaluatedTopics.length} dari ${planTopics.length} materi`,
          type: "combined",
          topics: evaluatedTopics.map((item) => item.plannedTopic),
          weakTopics: allWeakTopics,
          weakIndicators: allWeakIndicators,
          time: Math.max(...evaluatedTopics.map((item) => item.time || 0)),
        };
        coverageText = `Cakupan penilaian: ${evaluatedTopics.length} dari ${planTopics.length} materi rencana.`;
      }
    } else if (scoreRecords.length) {
      effectiveScoreRecord = scoreRecords[0];
    }

    // Nilai Rencana Belajarku hanya menjadi cadangan untuk data lama.
    if (!effectiveScoreRecord) {
      const storedPlanScore = firstDefined(plan.resultScore, plan.practiceScore, plan.quizScore);
      if (isValidScore(storedPlanScore)) effectiveScoreRecord = {
        value: Number(storedPlanScore), source: "Hasil penilaian Rencana Belajarku",
        type: "srl", topics: planTopics, weakTopics: cleanTopics(plan.weakTopics || plan.incorrectTopics),
        weakIndicators: cleanIndicators(plan.weakIndicators || plan.incorrectIndicators), time: 0,
      };
    }

    if (!effectiveScoreRecord) {
      host.innerHTML = `<div class="progress-evaluation-empty">
        <div class="progress-evaluation-empty-icon">
          <img src="${asset("icon_kuis.png")}" alt="Ilustrasi piala" loading="lazy" onerror="this.style.display='none'">
        </div>
        <div class="progress-evaluation-empty-copy">
          <span class="progress-evaluation-empty-label">REFLEKSI HASIL BELAJAR</span>
          <strong>${planTopics.length || planTarget || planGoal ? "Rencanamu sudah siap dievaluasi" : "Belum ada hasil penilaian"}</strong>
          <p>${planTopics.length || planTarget || planGoal
            ? `Rencana belajarmu${planTopics.length ? ` untuk ${escapeHTML(planTopics.join(", "))}` : ""} sudah tercatat. Selesaikan kegiatan penilaian yang berkaitan dengan target "${escapeHTML(planTarget || "belajarmu")}" agar sistem dapat memberikan evaluasi berdasarkan hasil belajarmu.`
            : "Nilai dan arahan belajarmu akan muncul setelah kamu menyelesaikan kuis atau latihan soal."}</p>
        </div>
      </div>`;
      setText("#progressMotivationText", "Ikuti kegiatan yang sudah kamu rencanakan. Setelah mengerjakan kuis atau latihan soal, periksa kembali hasil evaluasimu.");
      return;
    }

    const safeScore = Math.max(0, Math.min(100, Math.round(Number(effectiveScoreRecord.value))));
    const weakTopics = effectiveScoreRecord.weakTopics || [];
    const weakIndicators = effectiveScoreRecord.weakIndicators || [];
    const focusTopics = weakTopics.length ? weakTopics
      : (effectiveScoreRecord.topics?.length ? effectiveScoreRecord.topics : planTopics);
    const focusText = focusTopics.join(", ");
    const planSummary = [
      planGoal ? `Tujuan: ${planGoal}` : "",
      planTarget ? `target: ${planTarget}` : "",
      planTopics.length ? `materi: ${planTopics.join(", ")}` : "",
    ].filter(Boolean).join(" · ");

    let level;
    let levelClass;
    let meaning;

    if (safeScore < 60) {
      level = "Perlu Ditingkatkan";
      levelClass = "is-low";
      meaning = focusText
        ? `Hasil belajarmu menunjukkan bahwa pemahaman pada ${focusText} masih perlu diperkuat. Mulailah kembali dari konsep dasar dan kerjakan kegiatan secara bertahap.`
        : "Pemahamanmu masih perlu diperkuat. Gunakan hasil ini untuk menentukan bagian yang perlu dipelajari kembali.";
    } else if (safeScore < 80) {
      level = "Berkembang";
      levelClass = "is-growing";
      meaning = focusText
        ? `Pemahamanmu pada ${focusText} sudah berkembang, tetapi masih ada beberapa bagian yang perlu diperiksa kembali.`
        : "Pemahamanmu sudah cukup baik, tetapi beberapa konsep masih perlu diperkuat.";
    } else {
      level = "Baik";
      levelClass = "is-good";
      meaning = focusText
        ? `Hebat! Pemahamanmu pada ${focusText} sudah baik. Pertahankan hasil ini dan lanjutkan ke tantangan berikutnya.`
        : "Hebat! Kamu sudah menunjukkan pemahaman yang baik. Pertahankan hasil ini dan terus kembangkan kemampuanmu.";
    }

    if (planSummary) meaning += ` Rencana belajarmu: ${planSummary}.`;

    const recommendations = [];
    const addRecommendation = (icon, text) => {
      if (!text || recommendations.some((item) => item.text === text)) return;
      recommendations.push({ icon, text });
    };
    const low = safeScore < 60;
    const growing = safeScore >= 60 && safeScore < 80;

    // Dahulukan indikator kesalahan yang benar-benar terdeteksi dari jawaban siswa.
    if (weakIndicators.length) {
      const indicatorText = weakIndicators.slice(0, 2).join("; ");
      addRecommendation("icon_materi.png", `Periksa kembali bagian yang belum tepat: ${indicatorText}. Baca pembahasan, lalu coba soal sejenis.`);
    } else if (weakTopics.length) {
      addRecommendation("icon_materi.png", `Perkuat kembali materi ${weakTopics.join(", ")} dengan membaca penjelasan dan mengerjakan contoh bertahap.`);
    }

    // Rekomendasi berikutnya mengacu pada target yang dipilih siswa.
    const targetText = normalize(planTarget);
    let targetAdvice = "";
    if (/jaring/.test(targetText)) {
      targetAdvice = low
        ? `Buka kembali materi ${focusText || planTopics.join(", ") || "pilihanmu"} dan pelajari jaring-jaringnya. Perhatikan bagaimana setiap sisi tersusun saat bangun ruang dibuka.`
        : growing
          ? `Periksa kembali jaring-jaring ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dan cocokkan setiap bidang dengan bentuk bangun ruangnya.`
          : `Coba gambar atau susun sendiri jaring-jaring ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} untuk menguji pemahamanmu.`;
    } else if (/luas|permukaan/.test(targetText)) {
      targetAdvice = low
        ? `Pelajari kembali cara menentukan luas permukaan ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dengan mengidentifikasi seluruh sisinya.`
        : growing
          ? `Tinjau kembali rumus luas permukaan ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dan cek langkah perhitunganmu.`
          : `Coba selesaikan soal penerapan luas permukaan ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dengan variasi ukuran.`;
    } else if (/volume|isi ruang/.test(targetText)) {
      targetAdvice = low
        ? `Pelajari kembali konsep volume ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} melalui model dan contoh perhitungan sederhana.`
        : growing
          ? `Periksa kembali penggunaan rumus volume ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dan satuan kubiknya.`
          : `Coba soal penerapan volume ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dalam situasi sehari-hari.`;
    } else if (/sifat|unsur/.test(targetText)) {
      targetAdvice = low
        ? `Tinjau kembali sifat dan unsur ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"}, terutama sisi, rusuk, dan titik sudut.`
        : growing
          ? `Cocokkan kembali sifat dan unsur ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dengan model 3D.`
          : `Bandingkan sifat dan unsur ${focusText || planTopics.join(", ") || "bangun ruang pilihanmu"} dengan bangun ruang lainnya.`;
    } else {
      targetAdvice = low
        ? `Pelajari kembali target "${planTarget || "materi pilihanmu"}" pada ${focusText || planTopics.join(", ") || "materi yang kamu pilih"}.`
        : growing
          ? `Periksa kembali pemahamanmu terhadap target "${planTarget || "belajarmu"}" melalui contoh dan pembahasan.`
          : `Terapkan pemahaman pada target "${planTarget || "belajarmu"}" dengan mengerjakan soal yang lebih menantang.`;
    }
    addRecommendation("icon_materi.png", targetAdvice);

    // Tujuan belajar menentukan arah tindakan, bukan sekadar mengulang saran umum.
    const rawGoalText = normalize(planGoal);
    const goalText = ({
      new: "mempelajari materi baru",
      review: "mengulangi materi",
      deepen: "memperdalam pemahaman",
      practice: "mempersiapkan latihan soal",
      test: "menguji kemampuan",
    })[rawGoalText] || rawGoalText;
    if (/mengulangi|ulang/.test(goalText)) {
      addRecommendation("icon_materi.png", `Sesuai tujuan mengulangi materi, buka kembali ${focusText || planTopics.join(", ") || "materi pilihanmu"} dan catat satu konsep yang masih belum kamu kuasai.`);
    } else if (/materi baru|mempelajari/.test(goalText)) {
      addRecommendation("icon_video.png", `Setelah menguatkan bagian yang belum dipahami, lanjutkan mempelajari konsep baru pada ${planTopics.join(", ") || "materi pilihanmu"}.`);
    } else if (/memperdalam/.test(goalText)) {
      addRecommendation("icon_Eksplorasi3D.png", `Perdalam pemahaman dengan membandingkan model 3D ${planTopics.join(", ") || "bangun ruang pilihanmu"} dan menjelaskan perbedaannya.`);
    } else if (/mempersiapkan|latihan/.test(goalText)) {
      addRecommendation("icon_latihansoal.png", "Persiapkan diri dengan mengerjakan latihan secara bertahap dan membaca pembahasan setiap jawaban.");
    } else if (/menguji|kemampuan/.test(goalText)) {
      addRecommendation("icon_kuis.png", "Uji kembali kemampuanmu melalui kuis pada materi yang sudah dipelajari.");
    }

    // Strategi yang dipilih siswa diprioritaskan dan disesuaikan dengan capaian.
    const strategyRules = [
      {
        match: /mengamati|amati|model 3d|eksplor/,
        icon: "icon_Eksplorasi3D.png",
        low: "Amati dan putar model 3D. Cocokkan bentuk, sisi, rusuk, serta titik sudut dengan penjelasan materi.",
        mid: "Gunakan Eksplorasi 3D untuk memeriksa kembali hubungan bentuk dan unsur bangun ruang.",
        high: "Bandingkan model 3D beberapa bangun ruang dan temukan persamaan serta perbedaannya.",
      },
      {
        match: /mengingat|rumus|membaca|baca|pembahasan|contoh|catat|ringkas/,
        icon: "icon_materi.png",
        low: "Baca kembali penjelasan, contoh, dan rumus pada bagian yang belum kamu pahami.",
        mid: "Baca pembahasan soal yang belum tepat, lalu catat alasan jawaban yang benar.",
        high: "Buat ringkasan singkat konsep dan rumus penting sebagai penguatan pemahaman.",
      },
      {
        match: /mencoba|mandiri|latihan|soal|berlatih/,
        icon: "icon_latihansoal.png",
        low: "Kerjakan latihan tingkat mudah terlebih dahulu, kemudian pelajari pembahasan setiap jawaban.",
        mid: "Coba latihan tingkat sedang dan gunakan pembahasan untuk mengevaluasi jawabanmu.",
        high: "Tantang dirimu dengan latihan tingkat sulit atau soal penerapan.",
      },
    ];
    strategyRules.forEach((rule) => {
      if (!plannedStrategies.some((strategy) => rule.match.test(normalize(strategy)))) return;
      addRecommendation(rule.icon, low ? rule.low : growing ? rule.mid : rule.high);
    });

    // Aktivitas dipilih siswa: gunakan urutan rencana, tetapi dahulukan
    // aktivitas yang relevan untuk memperbaiki capaian.
    const activityAdvice = {
      material: [
        "Buka kembali materi pilihanmu dan pelajari konsep dasarnya secara bertahap.",
        "Periksa kembali bagian materi pilihanmu yang masih belum dipahami.",
        "Gunakan materi pilihanmu untuk menghubungkan konsep yang sudah dikuasai.",
      ],
      video: [
        "Tonton video pada materi pilihanmu dan ulangi bagian yang belum jelas.",
        "Gunakan video untuk memperjelas konsep yang masih keliru.",
        "Lanjutkan video pada materi berikutnya untuk memperluas pemahaman.",
      ],
      explore: [
        "Amati model 3D pada materi pilihanmu dan cocokkan unsur bangun dengan penjelasannya.",
        "Eksplorasi kembali model 3D dan periksa sifat bangun ruang yang belum tepat.",
        "Bandingkan model 3D dengan bangun ruang lain untuk memperdalam pemahaman.",
      ],
      practice: [
        "Ulangi latihan tingkat mudah dan baca pembahasan setiap jawaban.",
        "Lanjutkan latihan tingkat sedang untuk memperkuat pemahaman.",
        "Coba latihan tingkat sulit sebagai tantangan berikutnya.",
      ],
      quiz: [
        "Ulangi kuis pada materi pilihanmu setelah mempelajari kembali konsep dasarnya.",
        "Kerjakan kembali kuis dan periksa pembahasan soal yang belum tepat.",
        "Coba kuis campuran untuk menguji pemahaman beberapa bangun ruang.",
      ],
    };
    const activityIcons = {
      material: "icon_materi.png",
      video: "icon_video.png",
      explore: "icon_Eksplorasi3D.png",
      practice: "icon_latihansoal.png",
      quiz: "icon_kuis.png",
    };
    const band = low ? 0 : growing ? 1 : 2;
    plannedActivities.forEach((key) => {
      addRecommendation(activityIcons[key], activityAdvice[key]?.[band]);
    });

    // Jika siswa mengisi durasi/keyakinan, gunakan sebagai penguat arahan
    // tanpa menjadikannya penentu nilai akademik.
    if (confidence && /belum yakin|kurang yakin/i.test(normalize(confidence).replace(/_/g, " "))) {
      addRecommendation("06_lampu_petunjuk.png", "Kamu menyatakan belum terlalu yakin. Belajar kembali secara bertahap dan cek pemahaman setelah setiap kegiatan.");
    } else if (confidence && /sangat yakin/i.test(confidence) && safeScore < 80) {
      addRecommendation("06_lampu_petunjuk.png", "Keyakinanmu sudah tinggi. Cocokkan keyakinan tersebut dengan hasil latihan dan periksa bagian yang jawabannya belum tepat.");
    }
    if (difficulty && low) {
      addRecommendation("icon_latihansoal.png", `Mulai dari latihan tingkat mudah sebelum kembali mencoba tingkat ${escapeHTML(difficulty.toLocaleLowerCase("id"))}.`);
    }

    // Pastikan tiga saran paling relevan yang tampil; isi cadangan hanya
    // dipakai jika rencana siswa belum memuat cukup banyak aktivitas.
    const fallback = [
      ["icon_Eksplorasi3D.png", "Amati model 3D dan cocokkan bentuk serta unsur bangun ruang dengan penjelasan materi."],
      ["icon_latihansoal.png", "Kerjakan latihan secara bertahap, lalu pelajari pembahasannya."],
      ["icon_kuis.png", "Uji kembali pemahamanmu melalui kuis setelah belajar."],
    ];
    fallback.forEach(([iconName, text]) => addRecommendation(iconName, text));
    const finalRecommendations = recommendations.slice(0, 3);

    const recommendationMarkup = finalRecommendations.map((item, index) => `<li>
      <span class="progress-recommendation-number">${index + 1}</span>
      <span class="progress-recommendation-icon-wrap">
        <img class="progress-recommendation-icon" src="${asset(item.icon)}" alt="" loading="lazy" onerror="this.style.display='none'">
      </span>
      <span class="progress-recommendation-text">${escapeHTML(item.text)}</span>
    </li>`).join("");

    const sourceLabel = escapeHTML(effectiveScoreRecord.source || "Hasil belajar terakhir");
    const coverageLabel = coverageText ? ` ${escapeHTML(coverageText)}` : "";
    host.innerHTML = `<div class="progress-evaluation-result">
      <div class="progress-evaluation-top">
        <div class="progress-evaluation-score-card">
          <img src="${asset("icon_kuis.png")}" alt="Piala hasil belajar" loading="lazy" onerror="this.style.display='none'">
          <div class="progress-evaluation-score-copy">
            <span>Hasil Belajar</span>
            <strong>${safeScore}<small>/100</small></strong>
            <span class="progress-evaluation-level ${levelClass}">${level}</span>
          </div>
        </div>
        <div class="progress-evaluation-meaning">
          <strong><img src="${asset("ic_bintang.png")}" alt="" loading="lazy" onerror="this.style.display='none'">Artinya...</strong>
          <p>${escapeHTML(meaning)}</p>
        </div>
      </div>
      <div class="progress-recommendations">
        <div class="progress-recommendations-heading">
          <h3><img src="${asset("06_lampu_petunjuk.png")}" alt="" loading="lazy" onerror="this.style.display='none'">Rekomendasi Langkah Selanjutnya</h3>
        </div>
        <ol>${recommendationMarkup}</ol>
      </div>
      <small class="progress-evaluation-source">${sourceLabel}.${coverageLabel} Evaluasi menggabungkan hasil belajar dengan tujuan, target, materi, strategi, dan aktivitas dalam Rencana Belajarmu. Kamu tetap menentukan langkah berikutnya.</small>
    </div>`;

    setText("#progressMotivationText", low
      ? "Jangan menyerah! Mulailah dari target yang belum dikuasai, gunakan strategi pilihanmu, lalu berlatih secara bertahap."
      : growing
        ? "Kamu sudah berkembang. Periksa kembali bagian yang belum tepat dan lanjutkan kegiatan sesuai rencana belajarmu."
        : "Hebat! Target belajarmu sudah menunjukkan hasil yang baik. Pertahankan pemahaman dan lanjutkan tantangan berikutnya.");
  }
  // Hapus ringkasan statistik yang informasinya sudah tercakup
  // dalam Rencana Belajarku, agar dashboard tidak menampilkan data berulang.
  // Banner, pemantauan Rencana Belajarku, aktivitas, dan koleksi materi tetap ada.
  function removeLegacyProgressPanels() {
    const page = $("#progressView");
    if (!page) return;

    // Panel statistik dan panel SRL baru dipertahankan. Hanya bersihkan
    // komponen arsip yang mungkin masih tertinggal dari markup versi lama.
    [".progress-materials-panel", ".progress-insight-panel", ".progress-badges-panel",
      ".progress-history-panel", ".progress-support-panel"].forEach((selector) => {
      page.querySelectorAll(selector).forEach((panel) => panel.remove());
    });
  }

  function refresh() {
    const page = $("#progressView");
    if (!page) return;
    removeLegacyProgressPanels();
    const state = readState();
    // Ringkasan keseluruhan hanya disinkronkan ke kartu Beranda.
    // Halaman Progres kini berfokus pada rencana belajar yang dibuat siswa.
    renderHomeProgress(state);
    renderSRLPlan();
    renderEvaluation(state);
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("#progressSRLPlanAction");
    if (!button) return;

    const destination = button.dataset.destination || "plan";

    // Evaluasi berada di panel sebelah Rincian Jalur Belajarmu pada
    // halaman Progres Belajar. Jangan pindah ke halaman Rencana Belajar.
    if (destination === "evaluation") {
      const evaluationHost = document.getElementById("progressEvaluationContent");
      const evaluationPanel = evaluationHost?.closest(".progress-evaluation-panel") || evaluationHost;

      if (evaluationPanel) {
        evaluationPanel.hidden = false;
        evaluationPanel.removeAttribute("aria-hidden");
        evaluationPanel.scrollIntoView({ behavior: "smooth", block: "center" });

        // Beri fokus setelah scroll agar perpindahan bagian juga jelas
        // bagi pengguna keyboard/pembaca layar.
        if (!evaluationPanel.hasAttribute("tabindex")) {
          evaluationPanel.setAttribute("tabindex", "-1");
        }
        window.setTimeout(() => evaluationPanel.focus({ preventScroll: true }), 350);
      } else {
        window.showToast?.("Bagian Evaluasi Diriku belum ditemukan. Periksa elemen #progressEvaluationContent.");
      }
      return;
    }

    // Alur Mulai/Lanjutkan Rencana Belajar tetap menggunakan navigasi lama.
    const planNav = document.querySelector('.nav-link[data-page="Rencana Belajar"]');
    if (planNav) planNav.click();

    window.setTimeout(() => {
      if (destination === "continue") {
        document.getElementById("srlContinueStep")?.click();
      } else {
        document.getElementById("srlPlanCard")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 180);
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest?.("#progressMotivationAction")) {
      document.getElementById("progressSRLPlanAction")?.click();
    }
  });

  document.addEventListener("submit", (event) => {
    const form = event.target.closest?.("[data-progress-email-form]");
    if (!form) return;
    event.preventDefault();
    const input = $('input[name="parentEmail"]', form);
    const feedback = $(".progress-email-feedback", form);
    if (!input || !input.checkValidity()) {
      input?.reportValidity();
      return;
    }
    try {
      localStorage.setItem(PARENT_EMAIL_KEY, input.value.trim());
      if (feedback) {
        feedback.textContent = "Email berhasil dicatat di browser ini. Pengiriman laporan otomatis memerlukan backend.";
        feedback.classList.add("is-saved");
      }
      const status = $("#progressView .progress-support-status");
      if (status) status.innerHTML = `<span class="progress-status-dot is-saved"></span><strong>Email sudah dicatat</strong><small>Perangkat ini</small>`;
    } catch (_) {
      if (feedback) feedback.textContent = "Email belum dapat disimpan. Periksa pengaturan penyimpanan browser.";
    }
  });

  document.addEventListener("click", (event) => {
    if (event.target.closest?.('[data-page="Progres Belajar"]')) window.setTimeout(refresh, 0);
  });

  window.refreshProgressDashboard = refresh;
  window.addEventListener("br:progress-updated", refresh);
  window.addEventListener("br:srl-plan-updated", refresh);
  window.addEventListener("br:srl-plan-reset", refresh);
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === "br_srl_learning_plan_v2") refresh();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
})();
