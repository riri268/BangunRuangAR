/* Jalur Rencana Belajarku — pengendali urutan aktivitas SRL. */
(() => {
  const KEY = "br_srl_learning_plan_v2";
  const $ = (id) => document.getElementById(id);
  const card = $("srlWorkflowCard");
  if (!card) return;
  const labels = { material: "Materi", video: "Video", explore: "Eksplorasi 3D", practice: "Latihan Soal", quiz: "Kuis" };
  const icons = { material: "📘", video: "🎬", explore: "🧊", practice: "✏️", quiz: "🏆" };
  const topicNames = { kubus:"Kubus", balok:"Balok", prisma:"Prisma", limas:"Limas", tabung:"Tabung", kerucut:"Kerucut", bola:"Bola" };
  const materialOpeners = { kubus:"openKubusMaterial", balok:"openBalokMaterial", prisma:"openPrismaMaterial", limas:"openLimasMaterial", tabung:"openTabungMaterial", kerucut:"openKerucutMaterial", bola:"openBolaMaterial" };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (_) { return null; } };
  const write = (p) => { localStorage.setItem(KEY, JSON.stringify(p)); render(p); };
  const indexOf = (p) => Math.min(Math.max(0, Number(p.currentActivityIndex) || 0), Math.max(0, p.activities.length - 1));

  $("srlPlanToggle")?.addEventListener("click", () => {
    const fields = $("srlPlanFields");
    const button = $("srlPlanToggle");
    if (!fields || !button) return;
    const willHide = !fields.hidden;
    fields.hidden = willHide;
    button.setAttribute("aria-expanded", String(!willHide));
    button.textContent = willHide ? "Buka Rencana" : "Tutup Rencana";
  });

  function render(p = read()) {
    if (!p || !Array.isArray(p.activities) || !p.activities.length || p.status === "planned") { card.hidden = true; return; }
    card.hidden = false;
    const done = new Set(p.completedActivities || []);
    const total = p.activities.length;
    const completed = p.activities.filter((key) => done.has(key)).length;
    const index = indexOf(p);
    $("srlWorkflowCount").textContent = `${completed}/${total} selesai`;
    $("srlWorkflowProgress").style.width = `${Math.round(completed / total * 100)}%`;
    const list = $("srlWorkflowSteps"); list.replaceChildren();
    p.activities.forEach((key, i) => {
      const li = document.createElement("li");
      li.className = done.has(key) ? "is-done" : (i === index ? "is-current" : "");
      li.innerHTML = '<span class="srl-step-marker"></span><span class="srl-step-copy"><strong></strong><small></small></span><span class="srl-step-status"></span>';
      li.querySelector(".srl-step-marker").textContent = done.has(key) ? "✓" : String(i + 1);
      li.querySelector("strong").textContent = `${icons[key] || "📚"} ${labels[key] || key}`;
      li.querySelector("small").textContent = done.has(key) ? "Sudah diselesaikan" : (i === index ? "Aktivitas saat ini" : "Menunggu giliran");
      li.querySelector(".srl-step-status").textContent = done.has(key) ? "Selesai" : (i === index ? "Sedang berjalan" : "Berikutnya");
      list.append(li);
    });
    const finished = completed === total;
    $("srlSelfEvaluation").hidden = !finished;
    const currentDone = done.has(p.activities[index]);
    $("srlCompleteStep").disabled = finished || currentDone;
    $("srlCompleteStep").textContent = currentDone ? "Aktivitas Sudah Selesai" : "Tandai Aktivitas Selesai";
    $("srlContinueStep").disabled = finished;
    $("srlContinueStep").textContent = finished ? "Semua Aktivitas Selesai" : (currentDone ? "Buka Aktivitas Berikutnya" : "Buka Aktivitas Saat Ini");
    $("srlWorkflowNote").textContent = finished
      ? "Hebat! Semua aktivitas dalam rencanamu sudah selesai. Lengkapi evaluasi diri berikut untuk menutup siklus belajarmu."
      : `Materi: ${(p.topics || []).map((t) => topicNames[t] || t).join(", ")}. Aktivitas yang dibuka belum otomatis dianggap selesai.`;
    if (p.selfEvaluation) {
      $("srlReflectionConfidence").value = p.selfEvaluation.confidence || "";
      $("srlReflectionText").value = p.selfEvaluation.reflection || "";
      $("srlReflectionMessage").textContent = "Evaluasi diri tersimpan pada rencana ini.";
    }
  }

  function launchActivity(key, p) {
    const topic = p.topics?.[0] || "kubus";
    const topicName = topicNames[topic] || "Kubus";
    if (key === "material") {
      window.navigateToPage?.("Materi");
      const opener = window[materialOpeners[topic]];
      if (typeof opener === "function") opener();
      else window.showToast?.(`Materi ${topicName} belum dapat dibuka.`);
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
      document.querySelectorAll("[data-latihan-topic]").forEach((button) => {
        const shouldSelect = (p.topics || []).includes(button.dataset.latihanTopic);
        const isSelected = button.classList.contains("is-selected");
        if (shouldSelect !== isSelected) button.click();
      });
      const difficulty = $("latihanDifficulty"); if (difficulty && p.srlPlanDifficulty) difficulty.value = p.srlPlanDifficulty;
      $("latihanStart")?.click();
    } else if (key === "quiz") {
      window.navigateToPage?.("Kuis");
      const ok = window.openKuisForPlan?.({ topic: topicName, topics: (p.topics || []).map((t) => topicNames[t]).filter(Boolean), difficulty: p.srlPlanDifficulty, planId: p.id });
      if (!ok) window.showToast?.("Kuis belum dapat dibuka. Silakan coba kembali.");
    }
  }

  $("srlSaveReflection").addEventListener("click", () => {
    const p = read(); if (!p) return;
    const confidence = $("srlReflectionConfidence").value;
    const reflection = $("srlReflectionText").value.trim();
    if (!confidence || !reflection) {
      $("srlReflectionMessage").textContent = "Pilih tingkat keyakinan dan tuliskan refleksimu terlebih dahulu.";
      return;
    }
    p.selfEvaluation = { confidence, reflection, savedAt: new Date().toISOString() };
    write(p);
    $("srlReflectionMessage").textContent = "Evaluasi diri berhasil disimpan. Terima kasih sudah merefleksikan proses belajarmu!";
    window.trackBangunRuangActivity?.("srl_self_evaluation_saved", { title: "Evaluasi diri rencana belajar", confidence });
  });

  $("srlCompleteStep").addEventListener("click", () => {
    const p = read(); if (!p || !p.activities?.length) return;
    const index = indexOf(p); const key = p.activities[index];
    p.completedActivities = [...new Set([...(p.completedActivities || []), key])];
    p.completedActivityAt = { ...(p.completedActivityAt || {}), [key]: new Date().toISOString() };
    if (p.completedActivities.length === p.activities.length) {
      p.status = "completed"; p.completedAt = new Date().toISOString();
    } else {
      p.currentActivityIndex = Math.min(index + 1, p.activities.length - 1);
    }
    write(p);
    window.showToast?.(`${labels[key] || key} ditandai selesai. ${p.status === "completed" ? "Semua aktivitas selesai!" : "Lanjutkan ke aktivitas berikutnya."}`);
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

  window.addEventListener("br:srl-plan-saved", (event) => { render(event.detail?.plan || read()); });
  window.addEventListener("br:srl-plan-started", (event) => { render(event.detail?.plan || read()); });
  window.addEventListener("br:srl-plan-reset", () => { card.hidden = true; });
  window.addEventListener("br:srl-activity-completed", (event) => {
    const p = read(); const key = event.detail?.activity;
    if (!p || !key || !p.activities?.includes(key)) return;
    p.completedActivities = [...new Set([...(p.completedActivities || []), key])];
    p.completedActivityAt = { ...(p.completedActivityAt || {}), [key]: new Date().toISOString() };
    if (event.detail.score != null) p[`${key}Score`] = event.detail.score;
    const index = indexOf(p);
    if (p.activities.filter((item) => p.completedActivities.includes(item)).length === p.activities.length) {
      p.status = "completed"; p.completedAt = new Date().toISOString();
    } else if (p.activities[index] === key) {
      p.currentActivityIndex = Math.min(index + 1, p.activities.length - 1);
    }
    write(p);
  });
  window.addEventListener("storage", (event) => { if (event.key === KEY) render(read()); });
  render();
})();
