/* Progres Belajar BangunRuangAR
   Membaca status Games dari penyimpanan lokal yang sama.
   Dashboard ini adalah tampilan siswa lokal; sinkronisasi akun/cloud
   dan laporan email memerlukan backend terautentikasi.
*/
(() => {
  "use strict";
  const STORAGE_KEY = "bangunruangAdventure.v1";
  const $ = (selector, root = document) => root.querySelector(selector);

  const islands = [
    { id:"kubus", name:"Kubus", image:"assets/images/progresbelajar/01_Kubus.png", color:"#a987df" },
    { id:"balok", name:"Balok", image:"assets/images/progresbelajar/02_Balok.png", color:"#55b5df" },
    { id:"prisma", name:"Prisma", image:"assets/images/progresbelajar/03_Prisma.png", color:"#efb64e" },
    { id:"limas", name:"Limas", image:"assets/images/progresbelajar/04_Limas.png", color:"#75c78a" },
    { id:"tabung", name:"Tabung", image:"assets/images/progresbelajar/05_Tabung.png", color:"#e58bb8" },
    { id:"kerucut", name:"Kerucut", image:"assets/images/progresbelajar/06_Kerucut.png", color:"#a78be1" },
    { id:"bola", name:"Bola", image:"assets/images/progresbelajar/07_Bola.png", color:"#f1ad48" }
  ];
  const modes = [
    { id:"spatial", name:"Spatial Explorer", desc:"Amati dan putar model 3D dari berbagai sudut.", icon:"assets/images/progresbelajar/02-spatial-explorer.png", emoji:"🔎" },
    { id:"constructor", name:"Shape Constructor", desc:"Susun unsur untuk membentuk bangun ruang.", icon:"assets/images/progresbelajar/icon_kuiscampuran.png", emoji:"🧩" },
    { id:"net", name:"Net Detective", desc:"Bongkar dan temukan pola jaring-jaring.", icon:"assets/images/progresbelajar/03-net-detective.png", emoji:"🧠" },
    { id:"architect", name:"Geometry Architect", desc:"Rancang benda dengan ide geometrimu.", icon:"assets/images/progresbelajar/04-geometry-architect.png", emoji:"🏗️" }
  ];
  const medals = [
    { id:"first", name:"Penjelajah", open:"assets/images/progresbelajar/01-medali-penjelajah-terbuka.png", locked:"assets/images/progresbelajar/04-medali-penjelajah-terkunci.png", earned:s=>totalStars(s)>=1, requirement:"Kumpulkan bintang pertamamu." },
    { id:"star", name:"Pengamat", open:"assets/images/progresbelajar/02-medali-pengamat-terbuka.png", locked:"assets/images/progresbelajar/05-medali-pengamat-terkunci.png", earned:s=>totalStars(s)>=10, requirement:"Kumpulkan 10 bintang." },
    { id:"master", name:"Ahli Geometri", open:"assets/images/progresbelajar/03-medali-ahli-geometri-terbuka.png", locked:"assets/images/progresbelajar/06-medali-ahli-geometri-terkunci.png", earned:s=>completedIslands(s)===7, requirement:"Selesaikan tujuh pulau." }
  ];

  function readState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
        reflections: parsed.reflections && typeof parsed.reflections === "object" ? parsed.reflections : {},
        history: Array.isArray(parsed.history) ? parsed.history : [],
        selectedIsland: parsed.selectedIsland || "kubus"
      };
    } catch (_) {
      return { completed:{}, reflections:{}, history:[], selectedIsland:"kubus" };
    }
  }
  function completedFor(state,id) {
    const list = state.completed?.[id];
    return Array.isArray(list) ? [...new Set(list)] : [];
  }
  function starsFor(state,id) { return Math.min(3,completedFor(state,id).length); }
  function totalStars(state) { return islands.reduce((sum,island)=>sum+starsFor(state,island.id),0); }
  function completedIslands(state) { return islands.filter(island=>starsFor(state,island.id)>=3).length; }
  function activityCount(state) { return islands.reduce((sum,island)=>sum+completedFor(state,island.id).length,0); }
  function percent(value,total) { return total ? Math.round(value/total*100) : 0; }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
  }
  function modeName(id) { return modes.find(mode=>mode.id===id)?.name || id; }
  function islandName(id) { return islands.find(island=>island.id===id)?.name || id; }
  function formatDate(value) {
    if (!value) return "Riwayat lama · tanggal tidak tersedia";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
    return new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(date);
  }

  function renderOverview(state) {
    const activities = activityCount(state);
    const activityPercent = percent(activities,28);
    const stars = totalStars(state);
    const islandsDone = completedIslands(state);
    const medalsDone = medals.filter(medal=>medal.earned(state)).length;
    const uniqueModes = modes.filter(mode=>islands.some(island=>completedFor(state,island.id).includes(mode.id))).length;

    const statIcons = [
      [".stat-star", "assets/images/progresbelajar/ic_bintang.png", "Bintang"],
      [".stat-island", "assets/images/progresbelajar/ic_peta.png", "Pulau"],
      [".stat-mode", "assets/images/progresbelajar/mode.png", "Aktivitas"],
      [".stat-medal", "assets/images/progresbelajar/01-medali-pencapaian.png", "Medali"]
    ];
    statIcons.forEach(([cardSelector, src, label]) => {
      const icon = $(`${cardSelector} .progress-stat-icon`);
      if (icon) icon.innerHTML = `<img src="${src}" alt="${label}" loading="lazy">`;
    });
    const supportImage = $(".progress-support-art img");
    if (supportImage) {
      supportImage.src = "assets/images/progresbelajar/05-guru-orang-tua.png";
      supportImage.alt = "Guru dan orang tua mendampingi siswa";
    }

    $("#progressOverallPercent").textContent = `${activityPercent}%`;
    $("#progressOverallRing").style.setProperty("--progress-angle",`${activityPercent*3.6}deg`);
    $("#progressOverallRing").setAttribute("aria-label",`Progres keseluruhan ${activityPercent} persen`);
    $("#progressOverallFill").style.width = `${activityPercent}%`;
    $("#progressActivityCount").textContent = `${activities} dari 28 aktivitas selesai`;
    $("#progressGreeting").textContent = activities ? "Lihat, kamu terus berkembang!" : "Ayo mulai petualanganmu!";
    $("#progressOverallText").textContent = activities
      ? `Kamu sudah menyelesaikan ${activities} aktivitas. Terus jelajahi pulau dan coba semua mode permainan!`
      : "Selesaikan aktivitas di tujuh pulau untuk mengumpulkan bintang dan membuka medali.";
    $("#progressStarCount").textContent = stars;
    $("#progressIslandCount").textContent = `${islandsDone}/7`;
    $("#progressModeCount").textContent = `${uniqueModes}/4`;
    $("#progressMedalCount").textContent = `${medalsDone}/3`;
  }

  function renderIslands(state) {
    const host = $("#progressIslandGrid");
    host.innerHTML = islands.map(island=>{
      const done = completedFor(state,island.id);
      const count = done.length;
      const stars = starsFor(state,island.id);
      const pct = percent(count,4);
      return `<article class="progress-island-card ${count ? "has-progress" : "not-started"}">
        <div class="progress-island-top"><strong>${island.name}</strong><small>${count}/4 mode</small></div>
        <div class="progress-island-art"><img src="${island.image}" alt="Bangun ruang ${island.name}" loading="lazy"></div>
        <div class="progress-island-status">${count===4?"Petualangan selesai":count===0?"Siap dijelajahi":"Sedang dijelajahi"}</div>
        <div class="progress-island-stars" aria-label="${stars} dari 3 bintang">${[1,2,3].map(n=>`<span class="${n<=stars?"earned":""}">★</span>`).join("")}</div>
        <div class="progress-island-track"><span style="width:${pct}%;background:${island.color}"></span></div>
      </article>`;
    }).join("");
  }

  function renderModes(state) {
    const host = $("#progressModeGrid");
    host.innerHTML = modes.map(mode=>{
      const count = islands.filter(island=>completedFor(state,island.id).includes(mode.id)).length;
      const modePercent = percent(count,7);
      return `<article class="progress-mode-card">
        <div class="progress-mode-icon"><img src="${mode.icon}" alt="" loading="lazy"></div>
        <div class="progress-mode-copy"><h3>${mode.name}</h3>
        <p>${mode.desc}</p>
        <div class="progress-mode-track"><span style="width:${modePercent}%"></span></div>
        <span class="progress-mode-count">${count}/7 pulau</span></div>
      </article>`;
    }).join("");
  }

  function renderMedals(state) {
    const host = $("#progressMedalGrid");
    let earnedCount = 0;
    host.innerHTML = medals.map(medal=>{
      const earned = medal.earned(state);
      if (earned) earnedCount++;
      return `<article class="progress-medal-card ${earned?"is-earned":"is-locked"}">
        <img src="${earned?medal.open:medal.locked}" alt="Medali ${medal.name}, ${earned?"terbuka":"terkunci"}" loading="lazy">
        <strong>${medal.name}</strong>
        <small>${earned?"Terbuka":"Terkunci"}</small>
      </article>`;
    }).join("");
    $("#progressMedalNote").textContent = earnedCount===3
      ? "Hebat! Semua medali berhasil kamu kumpulkan."
      : `${earnedCount} dari 3 medali terbuka. ${medals.find(m=>!m.earned(state))?.requirement || "Lanjutkan petualanganmu!"}`;
  }

  function renderInsight(state) {
    const host = $("#progressInsightContent");
    const activities = activityCount(state);
    if (!activities) {
      host.innerHTML = `
        <div class="progress-insight-item"><span>🌟</span><div><strong>Mulai dari rasa ingin tahu</strong><p>Pilih satu pulau dan coba Spatial Explorer untuk mengamati bangun ruang dari berbagai arah.</p></div></div>
        <div class="progress-insight-item"><span>🧩</span><div><strong>Jelajahi empat pengalaman</strong><p>Setelah mencoba satu mode, lanjutkan dengan menyusun, membuka jaring-jaring, dan merancang benda.</p></div></div>`;
      return;
    }
    const counts = modes.map(mode=>({
      ...mode,
      count:islands.filter(island=>completedFor(state,island.id).includes(mode.id)).length
    })).sort((a,b)=>a.count-b.count);
    const least = counts[0];
    const best = [...counts].sort((a,b)=>b.count-a.count)[0];
    const unfinished = islands.filter(island=>completedFor(state,island.id).length<4).length;
    const allModes = counts.every(mode=>mode.count>0);
    host.innerHTML = `
      <div class="progress-insight-item"><span>🏅</span><div><strong>Aktivitas yang paling sering kamu selesaikan</strong><p>${best.name} sudah kamu selesaikan di ${best.count} dari 7 pulau. Pertahankan rasa ingin tahumu!</p></div></div>
      <div class="progress-insight-item"><span>💡</span><div><strong>${allModes?"Kamu sudah mencoba semua mode!":"Ide petualangan berikutnya"}</strong><p>${allModes?"Lanjutkan memperdalam pemahaman dengan mencoba mode pada bangun ruang yang berbeda.":`Coba ${least.name} berikutnya. Saat ini mode tersebut baru selesai di ${least.count} pulau.`}</p></div></div>
      <div class="progress-insight-item"><span>🗺️</span><div><strong>${unfinished} pulau masih bisa dieksplorasi</strong><p>Lengkapi empat mode di setiap pulau. Bintang dihitung mengikuti aturan pencapaian pada Games.</p></div></div>`;
  }

  function renderHistory(state) {
    const host = $("#progressHistoryList");
    const records = [...state.history].filter(item=>item && item.island && item.mode)
      .sort((a,b)=>new Date(b.completedAt||0)-new Date(a.completedAt||0)).slice(0,5);
    if (records.length) {
      host.innerHTML = records.map(item=>{
        const mode = modes.find(entry=>entry.id===item.mode);
        return `<div class="progress-history-item">
          <span class="progress-history-icon">${mode?.emoji||"✨"}</span>
          <div class="progress-history-copy"><strong>${escapeHtml(modeName(item.mode))} · ${escapeHtml(islandName(item.island))}</strong><small>${escapeHtml(formatDate(item.completedAt))}</small></div>
          <span class="progress-history-status">Selesai</span>
        </div>`;
      }).join("");
      return;
    }
    const fallback = islands.flatMap(island=>completedFor(state,island.id).map(mode=>({island:island.id,mode}))).slice(0,5);
    if (fallback.length) {
      host.innerHTML = fallback.map(item=>`<div class="progress-history-item">
        <span class="progress-history-icon">✨</span>
        <div class="progress-history-copy"><strong>${escapeHtml(modeName(item.mode))} · ${escapeHtml(islandName(item.island))}</strong><small>Aktivitas dari progres tersimpan sebelumnya</small></div>
        <span class="progress-history-status">Selesai</span>
      </div>`).join("");
    } else {
      host.innerHTML = `<div class="progress-history-empty">Belum ada aktivitas yang tercatat. Yuk, pilih pulau dan mulai misi pertamamu! 🌈</div>`;
    }
  }

  function refresh() {
    const page = $("#progressView");
    if (!page) return;
    const state = readState();
    renderOverview(state);
    renderIslands(state);
    renderModes(state);
    renderInsight(state);
    renderMedals(state);
    renderHistory(state);
  }

  window.refreshProgressDashboard = refresh;
  window.addEventListener("br:progress-updated",refresh);
  window.addEventListener("storage",event=>{ if (event.key===STORAGE_KEY) refresh(); });
  document.addEventListener("click",event=>{
    const button = event.target.closest?.('[data-page="Progres Belajar"]');
    if (button) setTimeout(refresh,0);
  });
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",refresh);
  else refresh();
})();
