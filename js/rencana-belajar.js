/* Jalur Rencana Belajarku — pengendali urutan aktivitas SRL. */
(() => {
  const KEY = "br_srl_learning_plan_v2";
  const $ = (id) => document.getElementById(id);
  const card = $("srlWorkflowCard");
  if (!card) return;
  const labels = { material: "Materi", video: "Video", explore: "Eksplorasi 3D", practice: "Latihan Soal", quiz: "Kuis" };
  // Gunakan ikon PNG yang sudah tersedia pada folder aset proyek.
  // Pemetaan ini hanya mengubah ilustrasi Jalur Belajarku, bukan alur aktivitas.
  const iconAssets = {
    material: "assets/images/rencanabelajar/tinjau.png",
    video: "assets/images/progresbelajar/icon_video.png",
    explore: "assets/images/rencanabelajar/amati.png",
    practice: "assets/images/rencanabelajar/cobalatihan.png",
    quiz: "assets/images/progresbelajar/icon_target.png"
  };
  const topicNames = { kubus:"Kubus", balok:"Balok", prisma:"Prisma", limas:"Limas", tabung:"Tabung", kerucut:"Kerucut", bola:"Bola" };
  const materialOpeners = { kubus:"openKubusMaterial", balok:"openBalokMaterial", prisma:"openPrismaMaterial", limas:"openLimasMaterial", tabung:"openTabungMaterial", kerucut:"openKerucutMaterial", bola:"openBolaMaterial" };
  // Nama atribut tahap mengikuti modul materi yang sudah ada di index.html.
  const materialStepAttrs = { kubus:"kubus", balok:"kubus", prisma:"prisma", limas:"kubus", tabung:"tabung", kerucut:"kubus", bola:"bola" };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { return null; } };
  // Satu-satunya pemilik data rencana. Modul lain menggunakan API ini, bukan menulis storage sendiri.
  window.BangunRuangSRL = Object.freeze({
    getPlan: () => read(),
    reportPracticeResult: (detail) => {
      window.dispatchEvent(new CustomEvent("br:srl-practice-result", { detail: detail || {} }));
    },
  });
  const write = (p) => {
    localStorage.setItem(KEY, JSON.stringify(p));
    render(p);
    window.dispatchEvent(new CustomEvent("br:srl-plan-updated", { detail: { plan: p } }));
  };
  const indexOf = (p) => Math.min(Math.max(0, Number(p.currentActivityIndex) || 0), Math.max(0, p.activities.length - 1));

  // Pemantauan durasi: hanya menghitung waktu saat halaman aktif/terlihat.
  // Waktu disimpan per aktivitas dan totalnya, sehingga tetap tersedia setelah pindah halaman.
  let activityClockInterval = null;
  function flushActivityClock(p = read(), now = Date.now(), force = false) {
    if (!p?.activeActivityClock) return p;
    const clock = p.activeActivityClock;
    const started = Number(clock.runningSince || 0);
    if (started > 0 && (!document.hidden || force)) {
      const seconds = Math.max(0, Math.floor((now - started) / 1000));
      if (seconds > 0) {
        p.activityTimeSeconds = { ...(p.activityTimeSeconds || {}), [clock.activity]: Number(p.activityTimeSeconds?.[clock.activity] || 0) + seconds };
        p.actualStudyTimeSeconds = Number(p.actualStudyTimeSeconds || 0) + seconds;
      }
    }
    p.activeActivityClock = { activity: clock.activity, runningSince: document.hidden ? 0 : now };
    return p;
  }
  function stopActivityClock(p = read()) {
    if (!p?.activeActivityClock) return p;
    const clock = p.activeActivityClock;
    const started = Number(clock.runningSince || 0);
    if (started > 0 && !document.hidden) {
      const seconds = Math.max(0, Math.floor((Date.now() - started) / 1000));
      p.activityTimeSeconds = { ...(p.activityTimeSeconds || {}), [clock.activity]: Number(p.activityTimeSeconds?.[clock.activity] || 0) + seconds };
      p.actualStudyTimeSeconds = Number(p.actualStudyTimeSeconds || 0) + seconds;
    }
    p.activeActivityClock = null;
    return p;
  }
  function startActivityClock(p, activity) {
    if (p.activeActivityClock?.activity !== activity) stopActivityClock(p);
    p.activeActivityClock = { activity, runningSince: document.hidden ? 0 : Date.now() };
    if (activityClockInterval) clearInterval(activityClockInterval);
    activityClockInterval = window.setInterval(() => {
      const current = read();
      if (!current?.activeActivityClock) { clearInterval(activityClockInterval); activityClockInterval = null; return; }
      flushActivityClock(current);
      write(current);
    }, 15000);
  }
  document.addEventListener('visibilitychange', () => {
    const p = read();
    if (!p?.activeActivityClock) return;
    if (document.hidden) {
      flushActivityClock(p, Date.now(), true);
      p.activeActivityClock.runningSince = 0;
    } else {
      p.activeActivityClock.runningSince = Date.now();
    }
    write(p);
  });
  window.addEventListener('beforeunload', () => {
    const p = read();
    if (!p?.activeActivityClock) return;
    flushActivityClock(p);
    p.activeActivityClock.runningSince = 0;
    localStorage.setItem(KEY, JSON.stringify(p));
  });

  $("srlPlanToggle")?.addEventListener("click", () => {
    const fields = $("srlPlanFields");
    const button = $("srlPlanToggle");
    if (!fields || !button) return;
    const willHide = !fields.hidden;
    fields.hidden = willHide;
    button.setAttribute("aria-expanded", String(!willHide));
    button.textContent = willHide ? "Buka Rencana" : "Tutup Rencana";
  });

  function renderAdaptivePanel(p) {
    const panel = $("srlAdaptivePanel");
    if (!panel) return;
    const rawScore = p?.resultScore ?? p?.practiceScore ?? p?.quizScore;
    const score = Number(rawScore);
    const hasScore = Number.isFinite(score) && rawScore !== null && rawScore !== undefined;
    if (!p || !hasScore || p.adaptationDismissedForScore === score || p.adaptationAppliedForScore === score) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    const title = $("srlAdaptiveTitle");
    const message = $("srlAdaptiveMessage");
    const strengthen = $("srlAdaptStrengthen");
    const challenge = $("srlAdaptChallenge");
    const continueButton = $("srlAdaptContinue");
    if (score < 60) {
      if (title) title.textContent = "Mari kuatkan pemahamanmu";
      if (message) message.textContent = `Hasil latihanmu ${score}%. Tidak apa-apa jika belum mencapai target. Kamu dapat mengulang bagian materi yang menjadi target sebelum mencoba lagi.`;
      if (strengthen) { strengthen.hidden = false; strengthen.textContent = "Ulangi materi target"; }
      if (challenge) challenge.hidden = true;
      if (continueButton) continueButton.textContent = "Lanjutkan rencana";
    } else if (score < 80) {
      if (title) title.textContent = "Pemahamanmu mulai berkembang";
      if (message) message.textContent = `Hasil latihanmu ${score}%. Tinjau kembali pembahasan pada target yang masih sulit, atau lanjutkan rencana jika sudah siap.`;
      if (strengthen) { strengthen.hidden = false; strengthen.textContent = "Tinjau kembali target"; }
      if (challenge) challenge.hidden = true;
      if (continueButton) continueButton.textContent = "Lanjutkan rencana";
    } else {
      if (title) title.textContent = "Bagus! Kamu siap menerima tantangan";
      if (message) message.textContent = `Hasil latihanmu ${score}%. Kamu dapat menaikkan tingkat kesulitan untuk menguji pemahaman lebih dalam, atau melanjutkan rencana semula.`;
      if (strengthen) strengthen.hidden = true;
      if (challenge) challenge.hidden = false;
      if (continueButton) continueButton.textContent = "Tetap sesuai rencana";
    }
    panel.dataset.score = String(score);
  }

  const DEFAULT_ACTIVITY_ORDER = ["material", "video", "explore", "practice", "quiz"];
  const STRATEGY_ACTIVITY_PRIORITY = {
    "Mengamati model 3D": ["explore", "material", "video", "practice", "quiz"],
    "Mengingat materi dan rumus": ["material", "video", "explore", "practice", "quiz"],
    "Mencoba soal secara mandiri": ["practice", "quiz", "material", "video", "explore"],
    "Membaca pembahasan": ["practice", "material", "video", "explore", "quiz"],
  };

  // Strategi yang dipilih menentukan prioritas kegiatan. Kegiatan yang tidak
  // menjadi prioritas tetap dipertahankan setelahnya sesuai urutan baku.
  function orderActivitiesByStrategies(activities, strategies) {
    const selected = [...new Set((activities || []).filter((key) => DEFAULT_ACTIVITY_ORDER.includes(key)))];
    const selectedSet = new Set(selected);
    const ordered = [];
    (Array.isArray(strategies) ? strategies : []).forEach((strategy) => {
      (STRATEGY_ACTIVITY_PRIORITY[strategy] || []).forEach((key) => {
        if (selectedSet.has(key) && !ordered.includes(key)) ordered.push(key);
      });
    });
    DEFAULT_ACTIVITY_ORDER.forEach((key) => {
      if (selectedSet.has(key) && !ordered.includes(key)) ordered.push(key);
    });
    return ordered;
  }

  function render(p = read()) {
    card.hidden = false;
    // Rekomendasi adaptif ditampilkan pada halaman Progres Belajar, bukan di sini.

    const hasPlan = !!(p && Array.isArray(p.activities) && p.activities.length > 0);
    const orderedSelected = hasPlan
      ? orderActivitiesByStrategies(p.activities, Array.isArray(p.srlPlanStrategy) ? p.srlPlanStrategy : [])
      : [];
    const allActivities = [...orderedSelected, ...DEFAULT_ACTIVITY_ORDER.filter((key) => !orderedSelected.includes(key))];
    const selected = new Set(hasPlan ? orderedSelected : []);
    const done = new Set(hasPlan ? (p.completedActivities || []) : []);
    const totalSelected = selected.size;
    const completed = [...selected].filter((key) => done.has(key)).length;
    const currentIndex = hasPlan ? indexOf(p) : -1;
    const currentKey = hasPlan ? p.activities[currentIndex] : null;
    const finished = hasPlan && totalSelected > 0 && completed === totalSelected;

    $("srlWorkflowCount").textContent = hasPlan
      ? `${completed}/${totalSelected} selesai`
      : "0/5 selesai";
    $("srlWorkflowProgress").style.width = `${hasPlan && totalSelected ? Math.round(completed / totalSelected * 100) : 0}%`;

    const list = $("srlWorkflowSteps");
    list.replaceChildren();

    allActivities.forEach((key, visualIndex) => {
      const isSelected = selected.has(key);
      const isDone = isSelected && done.has(key);
      const isCurrent = isSelected && !isDone && key === currentKey;
      const li = document.createElement("li");
      li.className = [
        `is-${key}`,
        !isSelected ? "is-unselected" : "is-planned",
        isCurrent ? "is-current" : "",
        isDone ? "is-done" : ""
      ].filter(Boolean).join(" ");

      const button = document.createElement("button");
      button.type = "button";
      button.className = "srl-workflow-step-button";
      button.disabled = !isSelected;
      button.setAttribute("aria-pressed", String(isSelected));
      button.setAttribute("aria-label", isSelected
        ? `${labels[key]}. ${isDone ? "Sudah selesai. Klik untuk membuka kembali." : isCurrent ? "Aktivitas saat ini. Klik untuk mulai." : "Sudah masuk rencana. Klik untuk mulai."}`
        : `${labels[key]}. Belum dipilih dalam rencana.`);

      const marker = document.createElement("span");
      marker.className = "srl-step-marker";
      marker.textContent = isDone ? "✓" : String(visualIndex + 1);

      const icon = document.createElement("span");
      icon.className = "srl-step-icon";
      icon.setAttribute("aria-hidden", "true");
      const iconImage = document.createElement("img");
      iconImage.src = iconAssets[key] || "assets/images/latihansoal/rencanabelajar/icon-materi.png";
      iconImage.alt = "";
      iconImage.onerror = () => {
        iconImage.remove();
        const fallbackSymbols = { material: "▤", video: "▶", explore: "◇", practice: "☑", quiz: "★" };
        icon.textContent = fallbackSymbols[key] || "•";
      };
      icon.append(iconImage);

      const copy = document.createElement("span");
      copy.className = "srl-step-copy";
      const strong = document.createElement("strong");
      strong.textContent = labels[key] || key;
      const small = document.createElement("small");
      small.textContent = isDone
        ? "Sudah diselesaikan"
        : (!isSelected ? "Belum masuk rencana" : (isCurrent ? "Sedang dipelajari" : "Masuk rencana"));
      copy.append(strong, small);

      const status = document.createElement("span");
      status.className = "srl-step-status";
      status.textContent = isDone ? "Selesai" : (!isSelected ? "Belum dipilih" : (isCurrent ? "Sedang aktif" : "Dipilih"));

      button.append(marker, icon, copy, status);
      li.append(button);
      list.append(li);
    });

    const completeButton = $("srlCompleteStep");
    const currentWasLaunched = hasPlan && !!currentKey && (p.launchedActivities || []).includes(currentKey);
    // Latihan Soal tercatat otomatis ketika hasil akhir keluar. Aktivitas lain
    // memerlukan konfirmasi siswa setelah benar-benar dipelajari/dikerjakan.
    if (completeButton) {
      completeButton.hidden = !hasPlan || finished || currentKey === "practice" || !currentWasLaunched;
      completeButton.disabled = !currentWasLaunched || finished;
      const activeTopicName = topicNames[p.currentTopic] || topicNames[p.topics?.[0]] || "materi";
      completeButton.textContent = currentKey === "quiz"
        ? "Saya sudah menyelesaikan kuis"
        : ["material", "video", "explore"].includes(currentKey)
          ? `Saya selesai belajar ${activeTopicName}`
          : "Saya sudah menyelesaikan aktivitas ini";
      completeButton.setAttribute("aria-label", completeButton.textContent);
    }

    const continueButton = $("srlContinueStep");
    continueButton.disabled = !hasPlan || finished;
    const continueLabel = finished
      ? "Semua aktivitas selesai"
      : "Mulai Sesuai Rencana";
    continueButton.setAttribute("aria-label", continueLabel);
    continueButton.setAttribute("title", continueLabel);

    const plannedSeconds = Math.max(0, Number(p?.srlPlanDuration || 0) * 60);
    const actualSeconds = Math.max(0, Number(p?.actualStudyTimeSeconds || 0));
    const formatDuration = (seconds) => `${Math.floor(seconds / 60)} menit ${seconds % 60} detik`;
    const activityTimes = hasPlan
      ? orderedSelected.filter((key) => Number(p.activityTimeSeconds?.[key] || 0) > 0)
          .map((key) => `${labels[key]} ${formatDuration(Number(p.activityTimeSeconds[key]))}`).join(" · ")
      : "";
    const timeSummary = hasPlan
      ? `Durasi aktual: ${formatDuration(actualSeconds)} dari target ${p.srlPlanDuration || 0} menit${activityTimes ? `. Rincian: ${activityTimes}` : ""}.`
      : "";
    $("srlWorkflowNote").textContent = !hasPlan
      ? "Pilih kegiatan pada formulir, lalu simpan rencanamu. Kartu berwarna akan menunjukkan kegiatan yang kamu pilih."
      : (finished
        ? `Hebat! Semua aktivitas dalam rencanamu sudah selesai. ${timeSummary} Buka Progres Belajar untuk melihat evaluasi dan rekomendasi langkah berikutnya.`
        : `Materi: ${(p.topics || []).map((t) => topicNames[t] || t).join(", ")}. Strategi: ${(Array.isArray(p.srlPlanStrategy) ? p.srlPlanStrategy : []).join(" + ") || "belum ditentukan"}. Urutan kegiatan mengikuti prioritas strategi tersebut. ${timeSummary} Kartu berwarna adalah kegiatan pilihanmu; kartu abu-abu belum masuk rencana.${currentWasLaunched && currentKey !== "practice" ? " Setelah selesai, kembali ke sini dan konfirmasi aktivitasmu." : ""}`);

  }

  function routeStageForTarget(target) {
    return ({
      "Memahami sifat dan unsur bangun ruang": "shape",
      "Mengenali dan memahami jaring-jaring": "build",
      "Menghitung luas permukaan": "formula",
      "Menghitung volume": "formula",
      "Menyelesaikan soal penerapan": "formula",
    })[target] || "observe";
  }

  function launchActivity(key, p) {
    const allTopics = (p.topics || ["kubus"]).filter((topic) => topicNames[topic]);
    const topicProgress = p.completedActivityTopics?.[key] || [];
    const nextTopic = allTopics.find((topic) => !topicProgress.includes(topic));
    const topic = nextTopic || p.currentTopic || allTopics[0] || "kubus";
    p.activityTopicIndex = { ...(p.activityTopicIndex || {}), [key]: Math.max(0, allTopics.indexOf(topic)) };
    p.currentTopic = topic;
    const topicName = topicNames[topic] || "Kubus";
    p.status = "in_progress";
    p.startedAt = p.startedAt || new Date().toISOString();
    p.launchedActivities = [...new Set([...(p.launchedActivities || []), key])];
    p.lastActivityAt = new Date().toISOString();
    startActivityClock(p, key);
    write(p);

    if (key === "material") {
      window.navigateToPage?.("Materi");
      const opener = window[materialOpeners[topic]];
      if (typeof opener !== "function") {
        window.showToast?.(`Materi ${topicName} belum dapat dibuka.`);
        return;
      }
      opener();
      const stage = p.routeStage || routeStageForTarget(p.srlPlanTarget);
      const stepAttr = materialStepAttrs[topic];
      if (stage && stage !== "observe" && stepAttr) {
        window.setTimeout(() => {
          const view = document.getElementById(`${topic}View`);
          const stageButton = view?.querySelector(`[data-${stepAttr}-step="${stage}"]`);
          if (!stageButton) {
            window.showToast?.(`Materi ${topicName} terbuka. Pilih bagian ${stage === "build" ? "jaring-jaring" : stage === "formula" ? "rumus" : "bentuk"} untuk mencapai targetmu.`);
            return;
          }
          stageButton.click();
          // Buka subbagian jaring-jaring, bukan hanya panel Bongkar & Bentuk.
          if (stage === "build" && p.srlPlanTarget === "Mengenali dan memahami jaring-jaring") {
            window.setTimeout(() => {
              const netSelector = topic === "tabung"
                ? '[data-tabung-build="net"]'
                : '[data-build-action="net"]';
              const netButton = view?.querySelector(netSelector);
              if (netButton) netButton.click();
              else window.showToast?.(`Bagian jaring-jaring ${topicName} belum tersedia pada tampilan ini.`);
            }, 100);
          }
        }, 220);
      }
    } else if (key === "video") {
      window.navigateToPage?.("Video");
      if (!window.openVideoForPlan?.(topic)) window.showToast?.(`Video ${topicName} belum tersedia.`);
    } else if (key === "explore") {
      window.navigateToPage?.("Eksplorasi 3D");
      window.setTimeout(() => {
        const button = document.querySelector(`.shape-option[data-shape="${topic}"]`);
        if (button) button.click();
        else window.showToast?.("Pilih model bangun ruang pada halaman Eksplorasi 3D.");
      }, 180);
    } else if (key === "practice") {
      window.navigateToPage?.("Latihan Soal");
      const started = window.BangunRuangLatihan?.startFromPlan(p);
      if (!started) window.showToast?.("Latihan belum dapat dimulai. Periksa pilihan materi dan coba kembali.");
    } else if (key === "quiz") {
      window.navigateToPage?.("Kuis");
      const ok = window.openKuisForPlan?.({ topic: topicName, topics: (p.topics || []).map((t) => topicNames[t]).filter(Boolean), difficulty: p.srlPlanDifficulty, planId: p.id });
      if (!ok) window.showToast?.("Kuis belum dapat dibuka. Silakan coba kembali.");
    }
  }

  $("srlCompleteStep").addEventListener("click", () => {
    const p = read();
    if (!p || !p.activities?.length) return;
    const key = p.activities[indexOf(p)];
    if (!key || !(p.launchedActivities || []).includes(key)) {
      window.showToast?.("Mulai aktivitas dari Jalur Belajarku terlebih dahulu.");
      return;
    }
    if (key === "practice") {
      window.showToast?.("Latihan Soal akan tercatat otomatis setelah hasil akhir ditampilkan.");
      return;
    }
    window.dispatchEvent(new CustomEvent("br:srl-activity-completed", {
      detail: { activity: key, topic: p.currentTopic || p.topics?.[0] || "kubus", source: "student-confirmation" }
    }));
    window.showToast?.(`${labels[key] || key} berhasil dicatat selesai.`);
  });

  function startAdaptiveMaterialReview(p, score) {
    const materialKey = "material";
    p.activities = [...new Set([materialKey, ...(p.activities || [])])];
    p.completedActivities = (p.completedActivities || []).filter((key) => key !== materialKey);
    p.launchedActivities = (p.launchedActivities || []).filter((key) => key !== materialKey);
    p.completedActivityAt = { ...(p.completedActivityAt || {}) };
    delete p.completedActivityAt[materialKey];
    p.completedActivityTopics = { ...(p.completedActivityTopics || {}), [materialKey]: [] };
    p.currentActivityIndex = p.activities.indexOf(materialKey);
    p.currentTopic = p.topics?.[0] || "kubus";
    p.routeStage = ({
      "Memahami sifat dan unsur bangun ruang": "shape",
      "Mengenali dan memahami jaring-jaring": "build",
      "Menghitung luas permukaan": "formula",
      "Menghitung volume": "formula",
      "Menyelesaikan soal penerapan": "formula",
    })[p.srlPlanTarget] || "observe";
    p.srlPlanDifficulty = Number(score) < 60 ? "mudah" : "sedang";
    p.adaptation = { type: "strengthen-understanding", score: Number(score), appliedAt: new Date().toISOString() };
    p.adaptationAppliedForScore = Number(score);
    p.status = "in_progress";
    p.adaptationHistory = [...(p.adaptationHistory || []), p.adaptation];
    write(p);
    window.showToast?.("Rencana disesuaikan. Kita ulangi materi sesuai targetmu terlebih dahulu.");
    launchActivity(materialKey, p);
  }

  function startAdaptiveChallenge(p, score) {
    const levels = ["mudah", "sedang", "sulit"];
    const current = levels.indexOf(p.srlPlanDifficulty || "sedang");
    const atHighestLevel = current >= levels.length - 1;
    p.srlPlanDifficulty = levels[Math.min(levels.length - 1, Math.max(0, current) + 1)];
    const challengeKey = atHighestLevel ? "quiz" : (p.activities?.includes("practice") ? "practice" : "quiz");
    if (!p.activities?.includes(challengeKey)) p.activities = [...(p.activities || []), challengeKey];
    p.completedActivities = (p.completedActivities || []).filter((key) => key !== challengeKey);
    p.launchedActivities = (p.launchedActivities || []).filter((key) => key !== challengeKey);
    p.currentActivityIndex = p.activities.indexOf(challengeKey);
    p.adaptation = { type: "increase-challenge", score: Number(score), difficulty: p.srlPlanDifficulty, appliedAt: new Date().toISOString() };
    p.adaptationAppliedForScore = Number(score);
    p.status = "in_progress";
    p.adaptationHistory = [...(p.adaptationHistory || []), p.adaptation];
    write(p);
    window.showToast?.(atHighestLevel
      ? "Kamu sudah berada pada tingkat Sulit. Sistem menyiapkan Kuis sebagai tantangan lanjutan."
      : `Tingkat kesulitan disesuaikan menjadi ${p.srlPlanDifficulty}.`);
    launchActivity(challengeKey, p);
  }

  $("srlAdaptStrengthen")?.addEventListener("click", () => {
    const p = read();
    const score = Number(p?.resultScore ?? p?.practiceScore ?? p?.quizScore);
    if (!p || !Number.isFinite(score)) return;
    startAdaptiveMaterialReview(p, score);
  });

  $("srlAdaptChallenge")?.addEventListener("click", () => {
    const p = read();
    const score = Number(p?.resultScore ?? p?.practiceScore ?? p?.quizScore);
    if (!p || !Number.isFinite(score)) return;
    startAdaptiveChallenge(p, score);
  });

  $("srlAdaptContinue")?.addEventListener("click", () => {
    const p = read();
    const score = Number(p?.resultScore ?? p?.practiceScore ?? p?.quizScore);
    if (!p || !Number.isFinite(score)) return;
    p.adaptationDismissedForScore = score;
    write(p);
    window.showToast?.("Baik, kamu dapat melanjutkan rencana belajar semula.");
  });

  $("srlWorkflowSteps").addEventListener("click", (event) => {
    const button = event.target.closest(".srl-workflow-step-button");
    if (!button || button.disabled) return;
    const li = button.closest("li");
    const key = [...li.classList].find((name) =>
      ["material", "video", "explore", "practice", "quiz"].includes(name.replace(/^is-/, "")) &&
      name.startsWith("is-")
    )?.slice(3);
    if (!key) return;
    const p = read();
    if (!p || !Array.isArray(p.activities) || !p.activities.includes(key)) return;
    p.currentActivityIndex = p.activities.indexOf(key);
    write(p);
    launchActivity(key, p);
  });

  $("srlContinueStep").addEventListener("click", () => {
    const p = read(); if (!p || !p.activities?.length) return;
    const done = new Set(p.completedActivities || []);
    let index = indexOf(p);
    if (done.has(p.activities[index])) {
      while (index < p.activities.length && done.has(p.activities[index])) index++;
      if (index >= p.activities.length) { render(p); return; }
      p.currentActivityIndex = index; write(p);
    }
    launchActivity(p.activities[index], p);
  });

  // Hasil latihan diterima dan disimpan di sini; latihan-soal.js tidak menulis rencana.
  window.addEventListener("br:srl-practice-result", (event) => {
    const p = read();
    const result = event.detail || {};
    if (!p || !result.planId || p.id !== result.planId || !p.activities?.includes("practice") || !(p.launchedActivities || []).includes("practice")) return;
    p.resultScore = Number(result.score);
    p.practiceScore = Number(result.score);
    p.correctAnswers = Number(result.correctAnswers || 0);
    p.totalQuestions = Number(result.totalQuestions || 0);
    p.actualTopics = Array.isArray(result.topics) ? result.topics : [];
    p.lastPracticeResultAt = new Date().toISOString();
    write(p);
    window.dispatchEvent(new CustomEvent("br:srl-activity-completed", {
      detail: { activity: "practice", score: p.resultScore, topic: p.currentTopic || p.topics?.[0] || null },
    }));
  });

  // Hasil kuis juga dikirim ke pengelola SRL; modul Kuis tidak menulis storage rencana.
  window.addEventListener("br:srl-quiz-result", (event) => {
    const p = read();
    const result = event.detail || {};
    if (!p || !result.planId || p.id !== result.planId || !p.activities?.includes("quiz") || !(p.launchedActivities || []).includes("quiz")) return;
    p.resultScore = Number(result.score);
    p.quizScore = Number(result.score);
    p.correctAnswers = Number(result.correctAnswers || 0);
    p.totalQuestions = Number(result.totalQuestions || 0);
    p.quizTopic = result.quizTopic || p.currentTopic || null;
    p.quizTopics = Array.isArray(result.quizTopics) ? result.quizTopics : [];
    p.lastQuizResultAt = new Date().toISOString();
    write(p);
    window.dispatchEvent(new CustomEvent("br:srl-activity-completed", {
      detail: { activity: "quiz", score: p.resultScore, topic: p.currentTopic || p.topics?.[0] || null },
    }));
  });

  window.addEventListener("br:srl-plan-saved", (event) => { render(event.detail?.plan || read()); });
  window.addEventListener("br:srl-plan-started", (event) => { render(event.detail?.plan || read()); });
  window.addEventListener("br:srl-plan-reset", () => { render(null); });
  window.addEventListener("br:srl-activity-completed", (event) => {
    const p = read();
    const key = event.detail?.activity;
    if (!p || !key || !p.activities?.includes(key)) return;
    // Aktivitas harus pernah diluncurkan dari jalur rencana, bukan sekadar
    // dibuka dari sidebar. Ini mencegah progres SRL tercatat secara keliru.
    if (!(p.launchedActivities || []).includes(key)) return;
    if ((p.completedActivities || []).includes(key)) return;
    if (p.activeActivityClock?.activity === key) stopActivityClock(p);

    const multiTopicActivities = ["material", "video", "explore"];
    if (multiTopicActivities.includes(key)) {
      const topic = event.detail?.topic || p.currentTopic || p.topics?.[0];
      if (!topic || !(p.topics || []).includes(topic)) return;
      const completedForActivity = new Set(p.completedActivityTopics?.[key] || []);
      if (completedForActivity.has(topic)) return;
      completedForActivity.add(topic);
      p.completedActivityTopics = {
        ...(p.completedActivityTopics || {}),
        [key]: [...completedForActivity],
      };
      const remainingTopic = (p.topics || []).find((item) => !completedForActivity.has(item));
      if (remainingTopic) {
        p.currentTopic = remainingTopic;
        p.activityTopicIndex = { ...(p.activityTopicIndex || {}), [key]: p.topics.indexOf(remainingTopic) };
        p.lastActivityAt = new Date().toISOString();
        write(p);
        window.showToast?.(`${topicNames[topic] || topic} selesai. Berikutnya belajar ${topicNames[remainingTopic] || remainingTopic}.`);
        launchActivity(key, p);
        return;
      }
    }

    p.completedActivities = [...new Set([...(p.completedActivities || []), key])];
    p.completedActivityAt = { ...(p.completedActivityAt || {}), [key]: new Date().toISOString() };
    if (event.detail.score != null) {
      p[`${key}Score`] = Number(event.detail.score);
      if (key === "practice" || key === "quiz") {
        p.resultScore = Number(event.detail.score);
        p.resultHistory = [...(p.resultHistory || []), {
          activity: key,
          score: Number(event.detail.score),
          topic: event.detail.topic || p.currentTopic || p.topics?.[0] || null,
          recordedAt: new Date().toISOString(),
        }];
      }
    }
    const index = indexOf(p);
    if (p.activities.filter((item) => p.completedActivities.includes(item)).length === p.activities.length) {
      p.status = "completed";
      p.completedAt = new Date().toISOString();
    } else if (p.activities[index] === key) {
      let nextIndex = index + 1;
      while (nextIndex < p.activities.length && p.completedActivities.includes(p.activities[nextIndex])) nextIndex++;
      p.currentActivityIndex = Math.min(nextIndex, p.activities.length - 1);
    }
    write(p);
  });

  // ============================================================
  // PENGELOLA FORM RENCANA BELAJARKU — satu-satunya pemilik data SRL
  // ============================================================
  function initPlanForm() {
    const planMessage = $("srlPlanMessage");
    const planFields = ["srlPlanPurpose", "srlPlanTarget", "srlPlanStrategy", "srlPlanDifficulty", "srlPlanConfidence", "srlPlanDuration"];
    const materialsWrap = $("srlPlanMaterials");
    const activitiesWrap = $("srlPlanActivities");
    const strategyWrap = $("srlPlanStrategyOptions");
    const strategyInput = $("srlPlanStrategy");
    const activityNames = { material:"Materi", video:"Video", explore:"Eksplorasi 3D", practice:"Latihan Soal", quiz:"Kuis" };
    const readChecked = (wrap) => [...(wrap?.querySelectorAll('input[type="checkbox"]:checked') || [])].map((input) => input.value);
    const setChecked = (wrap, values) => wrap?.querySelectorAll('input[type="checkbox"]').forEach((input) => { input.checked = values.includes(input.value); });
    const normalizeStrategies = (value) => {
      const allowed = ["Mengamati model 3D", "Mengingat materi dan rumus", "Mencoba soal secara mandiri", "Membaca pembahasan"];
      if (Array.isArray(value)) return [...new Set(value.filter((item) => allowed.includes(item)))];
      if (typeof value === "string") {
        const text = value.trim(); if (!text) return [];
        try { const parsed = JSON.parse(text); if (Array.isArray(parsed)) return [...new Set(parsed.filter((item) => allowed.includes(item)))]; } catch (_) {}
        if (text === "Menggabungkan beberapa strategi") return allowed;
        return [...new Set(text.split("||").map((item) => item.trim()).filter((item) => allowed.includes(item)))];
      }
      return [];
    };
    const writeStrategies = () => {
      const values = readChecked(strategyWrap);
      if (strategyInput) strategyInput.value = JSON.stringify(values);
      return values;
    };
    const setPlanMessage = (message) => { if (planMessage) planMessage.textContent = message; };
    const refreshMultiSelectSummaries = () => {
      const groups = [[materialsWrap, topicNames, "Pilih materi bangun ruang"], [activitiesWrap, activityNames, "Pilih aktivitas belajar"]];
      groups.forEach(([wrap, labels, placeholder]) => {
        const summary = wrap?.closest(".srl-multiselect")?.querySelector(".srl-multiselect-summary");
        if (!wrap || !summary) return;
        const values = readChecked(wrap).map((key) => labels[key] || key);
        summary.textContent = values.join(", ") || placeholder;
        summary.title = summary.textContent;
      });
    };
    document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((dropdown) => {
      const trigger = dropdown.querySelector(".srl-multiselect-trigger");
      const menu = dropdown.querySelector(".srl-multiselect-menu");
      trigger?.addEventListener("click", () => {
        const opening = !!menu?.hidden;
        document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((other) => {
          other.classList.remove("is-open");
          const otherMenu = other.querySelector(".srl-multiselect-menu"); if (otherMenu) otherMenu.hidden = true;
          other.querySelector(".srl-multiselect-trigger")?.setAttribute("aria-expanded", "false");
        });
        if (opening && menu) { menu.hidden = false; dropdown.classList.add("is-open"); trigger.setAttribute("aria-expanded", "true"); }
      });
      menu?.addEventListener("change", refreshMultiSelectSummaries);
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest("#srlPlanCard .srl-multiselect")) return;
      document.querySelectorAll("#srlPlanCard .srl-multiselect").forEach((dropdown) => {
        dropdown.classList.remove("is-open");
        const menu = dropdown.querySelector(".srl-multiselect-menu"); if (menu) menu.hidden = true;
        dropdown.querySelector(".srl-multiselect-trigger")?.setAttribute("aria-expanded", "false");
      });
    });
    strategyWrap?.addEventListener("change", () => {
      const values = writeStrategies();
      setPlanMessage(values.length ? `Strategi dipilih: ${values.join(" · ")}. Kamu dapat menggabungkan beberapa strategi.` : "Pilih minimal satu strategi belajar.");
    });
    const syncDifficultyRadios = () => {
      const value = $("srlPlanDifficulty")?.value || "sedang";
      document.querySelectorAll('#srlPlanCard input[name="srlPlanDifficultyChoice"]').forEach((radio) => { radio.checked = radio.value === value; });
    };
    const saved = read();
    if (saved) {
      // Migrasikan rencana lama agar urutan aktivitasnya mengikuti strategi
      // tanpa menghapus hasil atau riwayat penyelesaian yang sudah tersimpan.
      if (Array.isArray(saved.activities)) {
        const ordered = orderActivitiesByStrategies(saved.activities, normalizeStrategies(saved.srlPlanStrategy));
        if (JSON.stringify(ordered) !== JSON.stringify(saved.activities)) {
          saved.activities = ordered;
          const nextIndex = ordered.findIndex((key) => !(saved.completedActivities || []).includes(key));
          saved.currentActivityIndex = nextIndex < 0 ? ordered.length : nextIndex;
          saved.updatedAt = new Date().toISOString();
          localStorage.setItem(KEY, JSON.stringify(saved));
        }
      }
      planFields.forEach((id) => {
        const field = $(id); if (!field || saved[id] == null || id === "srlPlanStrategy") return;
        let value = saved[id];
        if (id === "srlPlanConfidence") {
          value = ({ yakin:"sangat_yakin", cukup:"cukup_yakin", berusaha:"kurang_yakin" })[value] || value;
        }
        field.value = value;
      });
      setChecked(materialsWrap, saved.topics || []);
      setChecked(activitiesWrap, saved.activities || []);
      setChecked(strategyWrap, normalizeStrategies(saved.srlPlanStrategy));
      writeStrategies();
      syncDifficultyRadios();
      refreshMultiSelectSummaries();
      setPlanMessage(`Rencana tersimpan dimuat: ${(saved.topics || []).map((key) => topicNames[key]).filter(Boolean).join(", ")}. Kamu dapat menyesuaikannya.`);
    } else {
      refreshMultiSelectSummaries();
    }

    const purposeLabels = { new:"Mempelajari materi baru", review:"Mengulangi materi", deepen:"Memperdalam pemahaman", practice:"Mempersiapkan latihan soal", test:"Menguji kemampuan" };
    const targetLabels = { "Memahami sifat dan unsur bangun ruang":"Memahami sifat dan unsur", "Mengenali dan memahami jaring-jaring":"Mengenali jaring-jaring", "Menghitung luas permukaan":"Menghitung luas permukaan", "Menghitung volume":"Menghitung volume", "Menyelesaikan soal penerapan":"Menyelesaikan soal penerapan" };
    const confidenceLabels = { belum_yakin:"Belum yakin", kurang_yakin:"Kurang yakin", cukup_yakin:"Cukup yakin", sangat_yakin:"Sangat yakin" };
    const difficultyLabels = { mudah:"Mudah", sedang:"Sedang", sulit:"Sulit" };
    const selectedLabel = (field, labels) => labels[field] || field || "—";
    const updatePreview = () => {
      const purpose = purposeLabels[$("srlPlanPurpose")?.value] || "tujuan belum dipilih";
      const target = targetLabels[$("srlPlanTarget")?.value] || "target belum dipilih";
      const strategies = normalizeStrategies(strategyInput?.value);
      const confidence = confidenceLabels[$("srlPlanConfidence")?.value] || "keyakinan belum dipilih";
      const duration = $("srlPlanDuration")?.value || "30";
      const note = ["belum_yakin", "kurang_yakin"].includes($("srlPlanConfidence")?.value)
        ? "Sistem akan menyarankan langkah yang lebih bertahap, tetapi kamu tetap menentukan pilihan."
        : $("srlPlanConfidence")?.value === "sangat_yakin"
          ? "Kamu dapat mencoba tantangan lebih tinggi setelah memahami konsep."
          : "Pilih aktivitas yang sesuai dengan kesiapanmu.";
      setPlanMessage(`Rencana sementara: ${purpose} · ${target} · strategi ${strategies.join(" + ") || "belum dipilih"} · ${confidence} · ${duration} menit. ${note}`);
    };
    ["srlPlanPurpose", "srlPlanTarget", "srlPlanConfidence", "srlPlanDifficulty", "srlPlanDuration"].forEach((id) => {
      $(id)?.addEventListener("change", () => {
        if (id === "srlPlanDifficulty") syncDifficultyRadios();
        updatePreview();
      });
    });
    document.querySelectorAll('#srlPlanCard input[name="srlPlanDifficultyChoice"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        const difficulty = $("srlPlanDifficulty");
        if (!difficulty) return;
        difficulty.value = radio.value;
        updatePreview();
      });
    });

    $("srlResetPlan")?.addEventListener("click", () => {
      planFields.forEach((id) => { const field = $(id); if (field) field.value = ""; });
      setChecked(materialsWrap, []); setChecked(activitiesWrap, []); setChecked(strategyWrap, []);
      if ($("srlPlanDifficulty")) $("srlPlanDifficulty").value = "sedang";
      if ($("srlPlanDuration")) $("srlPlanDuration").value = "30";
      syncDifficultyRadios();
      localStorage.removeItem(KEY);
      refreshMultiSelectSummaries();
      writeStrategies();
      window.dispatchEvent(new CustomEvent("br:srl-plan-reset"));
      setPlanMessage("Rencana direset. Pilih kembali materi, aktivitas, tujuan, target, dan strategi belajarmu.");
      window.showToast?.("Rencana belajar berhasil direset.");
    });

    const planLabels = {
      srlPlanPurpose: purposeLabels,
      srlPlanTarget: targetLabels,
      srlPlanConfidence: confidenceLabels,
      srlPlanDifficulty: difficultyLabels,
    };
    const escapeHtml = (value) => String(value ?? "—").replace(/[&<>\"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '\"':"&quot;", "'":"&#39;" })[char]);
    const exportRows = (plan) => [
      ["Materi yang dipilih", (plan.topics || []).map((key) => topicNames[key]).filter(Boolean).join(", ") || "—"],
      ["Aktivitas Belajar", (plan.activities || []).map((key) => activityNames[key] || key).join(" → ") || "—"],
      ["Tujuan Belajar", selectedLabel(plan.srlPlanPurpose, purposeLabels)],
      ["Target Belajar", selectedLabel(plan.srlPlanTarget, targetLabels)],
      ["Strategi Belajar", normalizeStrategies(plan.srlPlanStrategy).join(" + ") || "—"],
      ["Keyakinan Diri", selectedLabel(plan.srlPlanConfidence, confidenceLabels)],
      ["Tingkat Kesulitan", selectedLabel(plan.srlPlanDifficulty, difficultyLabels)],
      ["Target Durasi Belajar", `${plan.srlPlanDuration || "—"} menit`],
      ["Durasi Aktual Tercatat", `${Math.floor(Number(plan.actualStudyTimeSeconds || 0) / 60)} menit ${Number(plan.actualStudyTimeSeconds || 0) % 60} detik`],
      ["Rincian Waktu per Aktivitas", Object.entries(plan.activityTimeSeconds || {}).map(([key, seconds]) => `${activityNames[key] || key}: ${Math.floor(Number(seconds || 0) / 60)} menit ${Number(seconds || 0) % 60} detik`).join("; ") || "Belum ada"],
      ["Status Rencana", plan.status === "completed" ? "Selesai" : plan.status === "in_progress" ? "Sedang dikerjakan" : "Direncanakan"],
      ["Hasil Latihan", plan.resultScore != null ? `${plan.resultScore}% (${plan.correctAnswers}/${plan.totalQuestions} benar)` : "Belum dikerjakan"],
      ["Disimpan Pada", new Date(plan.savedAt || Date.now()).toLocaleString("id-ID")],
    ];
    const exportDocument = (plan) => {
      const rows = exportRows(plan);
      return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rencana Belajarku</title><style>body{font-family:Arial,sans-serif;color:#26345c;margin:32px}h1{color:#54249a;margin-bottom:6px}p{color:#58647c}table{border-collapse:collapse;width:100%;margin-top:22px}th,td{border:1px solid #cbd5e8;padding:10px;text-align:left;vertical-align:top}th{background:#eee9ff;width:32%}tr:nth-child(even) td{background:#f8faff}</style></head><body><h1>Rencana Belajarku</h1><p>BangunRuangAR · Catatan perencanaan belajar siswa</p><table><tbody>${rows.map(([label,value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join("")}</tbody></table></body></html>`;
    };
    const download = (content, mime, filename) => {
      const blob = new Blob(["\\ufeff", content], { type: mime }); const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = filename; document.body.append(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
    const closeExport = () => $("srlPlanExportDialog")?.remove();
    const exportPlan = (format) => {
      const plan = read(); if (!plan) { setPlanMessage("Simpan rencana terlebih dahulu sebelum mengunduh dokumen."); return; }
      const date = new Date(plan.savedAt || Date.now()); const stamp = Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0,10) : date.toISOString().slice(0,10);
      const filename = `Rencana-Belajar-BangunRuangAR-${stamp}`; const documentHtml = exportDocument(plan);
      if (format === "excel") { download(documentHtml, "application/vnd.ms-excel;charset=utf-8", `${filename}.xls`); setPlanMessage("Rencana berhasil diekspor ke Excel."); }
      else if (format === "word") { download(documentHtml, "application/msword;charset=utf-8", `${filename}.doc`); setPlanMessage("Rencana berhasil diekspor ke Word."); }
      else if (format === "pdf") {
        const printWindow = window.open("", "_blank");
        if (!printWindow) { setPlanMessage("Jendela PDF diblokir browser. Izinkan pop-up, lalu coba kembali."); return; }
        printWindow.document.open(); printWindow.document.write(`${documentHtml}<script>window.addEventListener('load',function(){setTimeout(function(){window.print();},250);});<\\/script>`); printWindow.document.close();
        setPlanMessage("Pilih ‘Simpan sebagai PDF’ pada dialog cetak.");
      }
      closeExport();
    };
    const showExport = () => {
      closeExport();
      let selectedFormat = "";
      const asset = (name) => `assets/images/rencanabelajar/${name}`;
      const overlay = document.createElement("div");
      overlay.id = "srlPlanExportDialog";
      overlay.className = "srl-export-overlay";

      const panel = document.createElement("section");
      panel.className = "srl-export-modal";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-label", "Unduh Rencana Belajar");

      const close = document.createElement("button");
      close.type = "button";
      close.className = "srl-export-close";
      close.setAttribute("aria-label", "Tutup jendela unduh");
      const closeImage = document.createElement("img");
      closeImage.src = asset("08_tombol_tutup.png");
      closeImage.alt = "";
      close.append(closeImage);
      close.addEventListener("click", closeExport);

      const banner = document.createElement("img");
      banner.className = "srl-export-title-banner";
      banner.src = asset("09_banner_unduh_rencana_belajar.png");
      banner.alt = "Unduh Rencana Belajar";

      const intro = document.createElement("div");
      intro.className = "srl-export-intro";
      const illustration = document.createElement("img");
      illustration.className = "srl-export-illustration";
      illustration.src = asset("01_ilustrasi_clipboard_buku.png");
      illustration.alt = "Ilustrasi buku dan daftar rencana belajar";
      const instruction = document.createElement("img");
      instruction.className = "srl-export-instruction-art";
      instruction.src = asset("07_panel_pilih_format.png");
      instruction.alt = "Pilih format dokumen untuk menyimpan salinan rencanamu.";
      intro.append(illustration, instruction);

      const options = document.createElement("div");
      options.className = "srl-export-options";
      const formats = [
        { key: "excel", title: "Excel (.xls)", sub: "Tabel rencana belajar", image: "02_excel_xls.png", className: "excel" },
        { key: "word", title: "Word (.doc)", sub: "Dokumen yang dapat diedit", image: "03_word_doc.png", className: "word" },
        { key: "pdf", title: "PDF", sub: "Simpan melalui dialog cetak", image: "04_pdf.png", className: "pdf" }
      ];
      const formatButtons = [];
      formats.forEach((format) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `srl-export-format srl-export-format-${format.className}`;
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `${format.title}. ${format.sub}`);
        const image = document.createElement("img");
        image.className = "srl-export-format-icon";
        image.src = asset(format.image);
        image.alt = "";
        const title = document.createElement("strong");
        title.textContent = format.title;
        const sub = document.createElement("span");
        sub.textContent = format.sub;
        button.append(image, title, sub);
        button.addEventListener("click", () => {
          selectedFormat = format.key;
          formatButtons.forEach((item) => {
            const active = item.dataset.format === selectedFormat;
            item.classList.toggle("is-selected", active);
            item.setAttribute("aria-pressed", String(active));
          });
          downloadButton.disabled = false;
        });
        button.dataset.format = format.key;
        formatButtons.push(button);
        options.append(button);
      });

      const actions = document.createElement("div");
      actions.className = "srl-export-actions";
      const later = document.createElement("button");
      later.type = "button";
      later.className = "srl-export-image-button srl-export-later";
      later.setAttribute("aria-label", "Nanti saja");
      const laterImage = document.createElement("img");
      laterImage.src = asset("05_tombol_nanti_saja.png");
      laterImage.alt = "Nanti Saja";
      later.append(laterImage);
      later.addEventListener("click", closeExport);

      const downloadButton = document.createElement("button");
      downloadButton.type = "button";
      downloadButton.className = "srl-export-image-button srl-export-download";
      downloadButton.disabled = true;
      downloadButton.setAttribute("aria-label", "Unduh sekarang");
      const downloadImage = document.createElement("img");
      downloadImage.src = asset("06_tombol_unduh_sekarang.png");
      downloadImage.alt = "Unduh Sekarang";
      downloadButton.append(downloadImage);
      downloadButton.addEventListener("click", () => {
        if (!selectedFormat) {
          setPlanMessage("Pilih salah satu format dokumen terlebih dahulu.");
          return;
        }
        exportPlan(selectedFormat);
      });
      actions.append(later, downloadButton);

      panel.append(close, banner, intro, options, actions);
      overlay.append(panel);
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) closeExport();
      });
      overlay.tabIndex = -1;
      overlay.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeExport();
      });
      document.body.append(overlay);
      later.focus();
    };

    $("srlSavePlan")?.addEventListener("click", () => {
      const topicsChosen = [...new Set(readChecked(materialsWrap).filter((key) => topicNames[key]))];
      const activitiesSelected = [...new Set(readChecked(activitiesWrap).filter((key) => activityNames[key]))];
      const strategiesChosen = writeStrategies();
      const activitiesChosen = orderActivitiesByStrategies(activitiesSelected, strategiesChosen);
      const formValues = Object.fromEntries(planFields.filter((id) => id !== "srlPlanStrategy").map((id) => [id, $(id)?.value || ""]));
      if (!topicsChosen.length || !activitiesChosen.length || !formValues.srlPlanPurpose || !formValues.srlPlanTarget || !strategiesChosen.length || !formValues.srlPlanConfidence) {
        setPlanMessage("Pilih minimal satu materi, satu aktivitas, tujuan, target, satu atau beberapa strategi, serta keyakinan diri.");
        window.showToast?.("Lengkapi rencana belajarmu terlebih dahulu."); return;
      }
      const previous = read();
      if (previous?.activeActivityClock) stopActivityClock(previous);
      const sameFocus = !!previous && JSON.stringify(previous.topics || []) === JSON.stringify(topicsChosen) && previous.srlPlanTarget === formValues.srlPlanTarget;
      const inProgress = previous?.status === "in_progress";
      const preserved = sameFocus ? (previous.completedActivities || []).filter((key) => activitiesChosen.includes(key)) : [];
      const strategyValue = strategiesChosen;
      const revision = { changedAt:new Date().toISOString(), previous:{ ...(previous || {}) }, updated:{ ...formValues, srlPlanStrategy:strategyValue }, preservedProgress:preserved.length };
      const plan = {
        ...(inProgress ? previous : {}),
        id: inProgress ? previous.id : `plan-${Date.now()}`,
        topics: topicsChosen, activities: activitiesChosen, ...formValues, srlPlanStrategy:strategyValue,
        strategyActivityOrder: activitiesChosen,
        routeStage: routeStageForTarget(formValues.srlPlanTarget),
        status: inProgress ? "in_progress" : "planned",
        completedActivities: preserved, launchedActivities: [],
        completedActivityAt: sameFocus ? { ...(previous.completedActivityAt || {}) } : {},
        completedActivityTopics: sameFocus ? { ...(previous.completedActivityTopics || {}) } : {},
        activityTimeSeconds: sameFocus ? { ...(previous.activityTimeSeconds || {}) } : {},
        actualStudyTimeSeconds: sameFocus ? Number(previous.actualStudyTimeSeconds || 0) : 0,
        activeActivityClock: null,
        currentActivityIndex: (() => { const next = activitiesChosen.findIndex((key) => !preserved.includes(key)); return next < 0 ? activitiesChosen.length : next; })(),
        revisionCount: Number(previous?.revisionCount || 0) + (inProgress ? 1 : 0),
        revisionHistory: [...(previous?.revisionHistory || []), ...(inProgress ? [revision] : [])],
        savedAt: previous?.savedAt || new Date().toISOString(), updatedAt:new Date().toISOString(),
      };
      if (!sameFocus) { delete plan.resultScore; delete plan.practiceScore; delete plan.quizScore; delete plan.adaptationDismissedForScore; delete plan.adaptationAppliedForScore; }
      write(plan);
      setPlanMessage(`Rencana tersimpan: ${topicsChosen.map((key) => topicNames[key]).join(", ")} · jalur kegiatan ${activitiesChosen.map((key) => activityNames[key]).join(" → ")} · strategi ${strategiesChosen.join(" + ")} · ${formValues.srlPlanDuration || 30} menit. Urutan kegiatan sudah disesuaikan dengan strategi pilihanmu.`);
      window.showToast?.("Rencana belajarmu berhasil disimpan.");
      showExport();
    });

    // Mulai Sesuai Rencana berada pada tombol srlContinueStep di panel Jalur Belajarku.
    // Tombol Simpan & Mulai Belajar menyimpan dan menampilkan opsi ekspor, sesuai alur UI yang tersedia.
  }

  window.addEventListener("storage", (event) => { if (event.key === KEY) render(read()); });
  initPlanForm();
  const resumedPlan = read();
  if (resumedPlan?.activeActivityClock) {
    resumedPlan.activeActivityClock.runningSince = document.hidden ? 0 : Date.now();
    write(resumedPlan);
    if (resumedPlan.activeActivityClock.activity) startActivityClock(resumedPlan, resumedPlan.activeActivityClock.activity);
  }
  render();
})();
