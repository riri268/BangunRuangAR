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
    const score = Number.isFinite(Number(details.score)) ? Number(details.score) : null;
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
        state.quizzes.materi[id] = { completedAt: now, score, total: details.total || null };
        itemTopic = materials.find((item) => item.id === id).name;
        label = `Kuis Per Materi · ${itemTopic}`;
      } else if (subtype === "campuran" || subtype === "tantangan") {
        state.quizzes[subtype] = { completedAt: now, score, total: details.total || null };
        label = subtype === "campuran" ? "Kuis Campuran" : "Kuis Tantangan";
      } else return;
    } else if (type === "latihan") {
      state.latihan = {
        completedAt: now,
        score,
        total: details.total || null,
        topics: Array.isArray(details.topics) ? details.topics : [],
      };
      label = "Latihan Soal";
    } else return;

    state.history.unshift({ type, label, topic: itemTopic, score, completedAt: now });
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
      ["modes", "mode.png", "Aktivitas belajar"],
      ["medals", "ic_juara.png", "Pencapaian belajar"],
      ["history", "aktivitas.png", "Aktivitas terbaru"],
      ["collection", "ic_peta.png", "Koleksi materi"],
    ];
    headingIcons.forEach(([key, file, alt]) => {
      const sticker = $(`#progressView [data-progress-heading-icon="${key}"]`);
      if (sticker) sticker.innerHTML = `<img src="${asset(file)}" alt="${alt}" loading="lazy">`;
    });

    const kicker = $("#progressView .progress-overview-main .progress-section-kicker");
    if (kicker) kicker.textContent = "RINGKASAN PEMBELAJARAN";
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

  function renderOverview(state) {
    const materialCount = completedMaterialCount(state);
    const quizCount = completedQuizCount(state);
    const latihanCount = state.latihan?.completedAt ? 1 : 0;
    const total = materialCount + quizCount + latihanCount;
    const activityPercent = percent(total, TOTAL_ACTIVITIES);

    setText("#progressOverallPercent", `${activityPercent}%`);
    setText("#progressActivityCount", `${total} dari ${TOTAL_ACTIVITIES} aktivitas selesai`);
    setText("#progressGreeting", total ? "Progres belajarmu terus bertambah!" : "Ayo mulai perjalanan belajarmu!");
    setText("#progressOverallText", total
      ? `Kamu sudah menyelesaikan ${materialCount} materi, ${quizCount} aktivitas kuis, dan ${latihanCount} latihan soal. Terus tingkatkan pemahamanmu!`
      : "Pelajari tujuh bangun ruang, lanjutkan dengan kuis, lalu uji pemahaman melalui latihan soal.");
    const ring = $("#progressOverallRing");
    if (ring) {
      ring.style.setProperty("--progress-angle", `${activityPercent * 3.6}deg`);
      ring.setAttribute("aria-label", `Progres keseluruhan ${activityPercent} persen`);
    }
    const fill = $("#progressOverallFill");
    if (fill) fill.style.width = `${activityPercent}%`;

    setText("#progressStarCount", `${materialCount}/7`);
    setText("#progressIslandCount", `${quizCount}/9`);
    setText("#progressModeCount", `${latihanCount}/1`);
    setText("#progressMedalCount", `${total}/${TOTAL_ACTIVITIES}`);

    const statCards = $("#progressView .progress-stat-grid");
    if (statCards) {
      const labels = [
        ["Materi dipelajari", "dari 7 materi"],
        ["Kuis diselesaikan", "dari 9 aktivitas kuis"],
        ["Latihan selesai", "dari 1 jenis latihan"],
        ["Total aktivitas", `dari ${TOTAL_ACTIVITIES} aktivitas`],
      ];
      statCards.querySelectorAll(".progress-stat-card").forEach((card, i) => {
        const label = card.querySelector("span:not(.progress-stat-icon)");
        const note = card.querySelector("small");
        if (label) label.textContent = labels[i][0];
        if (note) note.textContent = labels[i][1];
      });
    }

    // Sinkronkan ringkasan singkat pada kartu Beranda.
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


  function refresh() {
    const page = $("#progressView");
    if (!page) return;
    const state = readState();
    setHeadingAssets();
    renderOverview(state);
    renderMaterials(state);
    renderModes(state);
    renderInsight(state);
    renderMedals(state);
    renderHistory(state);
    renderSupport();
  }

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
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) refresh();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
})();
