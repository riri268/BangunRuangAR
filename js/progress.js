/* Progres Belajar BangunRuangAR
   Sinkron dengan penyimpanan Games lokal bangunruangAdventure.v1.
   Kode pemantauan di halaman ini hanya pratinjau lokal; akses lintas perangkat
   dan email mingguan tetap memerlukan backend serta autentikasi.
*/
(() => {
  "use strict";
  const STORAGE_KEY = "bangunruangAdventure.v1";
  const PREVIEW_CODE_KEY = "bangunruangProgress.previewCode";
  const $ = (selector, root = document) => root.querySelector(selector);

  const asset = (name) => `assets/images/progresbelajar/${name}`;
  const islands = [
    { id:"kubus", name:"Kubus", image:asset("01_Kubus.png"), color:"#a987df" },
    { id:"balok", name:"Balok", image:asset("02_Balok.png"), color:"#55b5df" },
    { id:"prisma", name:"Prisma", image:asset("03_Prisma.png"), color:"#efb64e" },
    { id:"limas", name:"Limas", image:asset("04_Limas.png"), color:"#75c78a" },
    { id:"tabung", name:"Tabung", image:asset("05_Tabung.png"), color:"#e58bb8" },
    { id:"kerucut", name:"Kerucut", image:asset("06_Kerucut.png"), color:"#a78be1" },
    { id:"bola", name:"Bola", image:asset("07_Bola.png"), color:"#f1ad48" }
  ];
  const modes = [
    { id:"spatial", name:"Spatial Explorer", desc:"Amati dan putar bangun ruang dari berbagai sudut.", icon:asset("02-spatial-explorer.png"), emoji:"🔎" },
    { id:"constructor", name:"Shape Constructor", desc:"Susun unsur untuk membentuk bangun ruang.", icon:asset("icon_kuiscampuran.png"), emoji:"🧩" },
    { id:"net", name:"Net Detective", desc:"Bongkar dan temukan pola jaring-jaring.", icon:asset("03-net-detective.png"), emoji:"🧠" },
    { id:"architect", name:"Geometry Architect", desc:"Rancang benda dengan ide geometrimu.", icon:asset("04-geometry-architect.png"), emoji:"🏗️" }
  ];
  const medals = [
    { id:"first", name:"Penjelajah", open:asset("01-medali-penjelajah-terbuka.png"), locked:asset("04-medali-penjelajah-terkunci.png"), earned:s=>totalStars(s)>=1, requirement:"Kumpulkan bintang pertamamu." },
    { id:"star", name:"Pengamat", open:asset("02-medali-pengamat-terbuka.png"), locked:asset("05-medali-pengamat-terkunci.png"), earned:s=>totalStars(s)>=10, requirement:"Kumpulkan 10 bintang." },
    { id:"master", name:"Ahli Geometri", open:asset("03-medali-ahli-geometri-terbuka.png"), locked:asset("06-medali-ahli-geometri-terkunci.png"), earned:s=>completedIslands(s)===7, requirement:"Lengkapi seluruh tujuh materi." }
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
    if (!value) return "Waktu belum tercatat";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
    return new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}).format(date);
  }
  function ensurePreviewCode() {
    try {
      let code = localStorage.getItem(PREVIEW_CODE_KEY);
      if (!code) {
        const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        const bytes = new Uint8Array(5);
        if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
        else bytes.forEach((_,i)=>bytes[i]=Math.floor(Math.random()*alphabet.length));
        code = "BR-" + [...bytes].map(byte=>alphabet[byte % alphabet.length]).join("");
        localStorage.setItem(PREVIEW_CODE_KEY,code);
      }
      return code;
    } catch (_) { return "BR-DEMO"; }
  }

  function setHeadingAssets() {
    const headingIcons = [
      ["collection", "icon_kuiscampuran.png", "Ikon koleksi bangun ruang"],
      ["modes", "mode.png", "Ikon aktivitas belajar"],
      ["medals", "ic_juara.png", "Ikon medali pencapaian"],
      ["history", "aktivitas.png", "Ikon aktivitas terbaru"]
    ];
    headingIcons.forEach(([key, file, alt]) => {
      const sticker = $(`#progressView [data-progress-heading-icon="${key}"]`);
      if (sticker) sticker.innerHTML = `<img src="${asset(file)}" alt="${alt}" loading="lazy">`;
    });
    const overviewKicker = $("#progressView .progress-overview-main .progress-section-kicker");
    if (overviewKicker) overviewKicker.textContent = "RINGKASAN PENCAPAIAN";
    const mapTitle = $("#progressView .progress-islands-panel .progress-panel-heading h2");
    const mapDescription = $("#progressView .progress-islands-panel .progress-panel-heading p");
    const modeTitle = $("#progressView .progress-modes-panel .progress-panel-heading h2");
    const modeDescription = $("#progressView .progress-modes-panel .progress-panel-heading p");
    if (mapTitle) mapTitle.textContent = "Koleksi 7 Bangun Ruang";
    if (mapDescription) mapDescription.textContent = "Lengkapi koleksi dengan mencoba empat aktivitas pada setiap bangun ruang.";
    if (modeTitle) modeTitle.textContent = "Aktivitas Belajar";
    if (modeDescription) modeDescription.textContent = "Lihat pengalaman belajar yang sudah kamu coba pada setiap materi.";
  }

  function renderOverview(state) {
    const activities = activityCount(state);
    const activityPercent = percent(activities,28);
    const stars = totalStars(state);
    const islandsDone = completedIslands(state);
    const medalsDone = medals.filter(medal=>medal.earned(state)).length;
    const uniqueModes = modes.filter(mode=>islands.some(island=>completedFor(state,island.id).includes(mode.id))).length;
    const setText = (selector,value) => {
      const node = $(selector);
      if (node) node.textContent = value;
    };
    const setWidth = (selector,value) => {
      const node = $(selector);
      if (node) node.style.width = value;
    };
    const statIcons = [
      [".stat-star",asset("ic_bintang.png"),"Bintang"],
      [".stat-island",asset("icon_kuiscampuran.png"),"Materi"],
      [".stat-mode",asset("mode.png"),"Aktivitas"],
      [".stat-medal",asset("01-medali-pencapaian.png"),"Medali"]
    ];
    statIcons.forEach(([cardSelector,src,label])=>{
      const icon = $(`${cardSelector} .progress-stat-icon`,$("#progressView"));
      if (icon) icon.innerHTML = `<img src="${src}" alt="${label}" loading="lazy">`;
    });
    const supportImage = $(".progress-support-art img",$("#progressView"));
    if (supportImage) {
      supportImage.src = asset("05-guru-orang-tua.png");
      supportImage.alt = "Ilustrasi guru dan orang tua mendampingi siswa";
    }
    setText("#progressOverallPercent",`${activityPercent}%`);
    const ring = $("#progressOverallRing");
    if (ring) {
      ring.style.setProperty("--progress-angle",`${activityPercent*3.6}deg`);
      ring.setAttribute("aria-label",`Progres keseluruhan ${activityPercent} persen`);
    }
    setWidth("#progressOverallFill",`${activityPercent}%`);
    setText("#progressActivityCount",`${activities} dari 28 aktivitas selesai`);
    setText("#progressGreeting",activities ? "Lihat, kamu terus berkembang!" : "Ayo mulai petualanganmu!");
    setText("#progressOverallText",activities
      ? `Kamu sudah menyelesaikan ${activities} aktivitas. Terus lengkapi koleksi bangun ruang dan buka medali pencapaian!`
      : "Mulai pelajari tujuh bangun ruang, kumpulkan bintang, dan buka medali pencapaian.");
    setText("#progressStarCount",stars);
    setText("#progressIslandCount",`${islandsDone}/7`);
    setText("#progressModeCount",`${uniqueModes}/4`);
    setText("#progressMedalCount",`${medalsDone}/3`);
  }

  function renderIslands(state) {
    const host = $("#progressIslandGrid");
    if (!host) return;
    host.innerHTML = islands.map((island,index)=>{
      const done = completedFor(state,island.id);
      const count = done.length;
      const stars = starsFor(state,island.id);
      const previousIsland = islands[index - 1];
      const unlocked = index === 0 || (previousIsland && starsFor(state, previousIsland.id) >= 3);
      const isSelected = state.selectedIsland === island.id;
      const marker = stars >= 3
        ? `<span class="progress-island-marker is-complete" aria-label="Pulau selesai">✓</span>`
        : !unlocked
          ? `<span class="progress-island-marker is-locked" aria-label="Pulau belum terbuka">🔒</span>`
          : (count > 0 || isSelected)
            ? `<span class="progress-island-marker is-current" aria-label="Pulau sedang dijelajahi">📍</span>`
            : "";
      const statusText = stars >= 3 ? "Koleksi lengkap" : !unlocked ? "Belum terbuka" : count > 0 ? "Sedang dikumpulkan" : "Siap dipelajari";
      const starMarkup = [1,2,3].map(n=>`<span class="${n<=stars?"earned":""}">★</span>`).join("");
      // Titik tengah pulau diselaraskan dengan artwork peta berdasarkan tangkapan layar.
      const islandCenters = [8.7, 22.1, 35.8, 49.8, 63.3, 77.6, 92.2];
      return `<article class="progress-island-card ${count?"has-progress":"not-started"}" data-island="${island.id}" style="--island-left:${islandCenters[index]}%">
        ${marker}
        <div class="progress-island-art"><img src="${island.image}" alt="Bangun ruang ${island.name}" loading="lazy"></div>
        <div class="progress-island-top"><strong>${island.name}</strong><small>${count}/4 aktivitas</small></div>
        <div class="progress-island-status">${statusText}</div>
        <div class="progress-island-stars" aria-label="${stars} dari 3 bintang">${starMarkup}</div>
        <div class="progress-island-track"><span style="width:${percent(count,4)}%;background:${island.color}"></span></div>
      </article>`;
    }).join("");
  }

  function renderModes(state) {
    const host = $("#progressModeGrid");
    if (!host) return;
    host.innerHTML = modes.map(mode=>{
      const count = islands.filter(island=>completedFor(state,island.id).includes(mode.id)).length;
      const modePercent = percent(count,7);
      return `<article class="progress-mode-card">
        <div class="progress-mode-icon"><img src="${mode.icon}" alt="Ilustrasi ${mode.name}" loading="lazy"></div>
        <div class="progress-mode-copy"><h3>${mode.name}</h3>
        <p>${mode.desc}</p>
        <div class="progress-mode-track"><span style="width:${modePercent}%"></span></div>
        <span class="progress-mode-count">${count}/7 pulau</span></div>
      </article>`;
    }).join("");
  }

  function renderMedals(state) {
    const host = $("#progressMedalGrid");
    if (!host) return;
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
    const note = $("#progressMedalNote");
    if (note) note.textContent = earnedCount===3
      ? "Hebat! Semua medali berhasil kamu kumpulkan."
      : `${earnedCount} dari 3 medali terbuka. ${medals.find(m=>!m.earned(state))?.requirement || "Lanjutkan petualanganmu!"}`;
  }

  function insightItem(iconName,title,description) {
    return `<div class="progress-insight-item"><span><img src="${asset(iconName)}" alt=""></span><div><strong>${title}</strong><p>${description}</p></div></div>`;
  }
  function renderInsight(state) {
    const host = $("#progressInsightContent");
    if (!host) return;
    const activities = activityCount(state);
    if (!activities) {
      host.innerHTML = [
        insightItem("ic_juara.png","Mulai petualanganmu","Pilih satu bangun ruang dan coba Spatial Explorer untuk mengamatinya dari berbagai arah."),
        insightItem("icon_target.png","Coba empat pengalaman","Lanjutkan dengan menyusun, membongkar jaring-jaring, dan merancang benda."),
        insightItem("ic_peta.png","Lengkapi koleksi","Setiap bangun ruang memberi pengalaman berbeda untuk memahami geometri.")
      ].join("");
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
    host.innerHTML = [
      insightItem("ic_juara.png","Kekuatanmu",`${best.name} sudah kamu selesaikan pada ${best.count} dari 7 materi. Pertahankan rasa ingin tahumu!`),
      insightItem("icon_target.png",allModes?"Semua mode sudah dicoba":"Perlu ditingkatkan",allModes?"Lanjutkan memperdalam pemahaman dengan mencoba bangun ruang yang berbeda.":`Coba ${least.name} berikutnya. Saat ini mode tersebut baru selesai di ${least.count} pulau.`),
      insightItem("ic_peta.png","Rekomendasi berikutnya",`${unfinished} materi masih dapat kamu lengkapi. Teruskan belajar!`)
    ].join("");
  }

  function renderHistory(state) {
    const host = $("#progressHistoryList");
    if (!host) return;
    const records = [...state.history]
      .filter(item=>item && item.island && item.mode)
      .sort((a,b)=>new Date(b.completedAt||0)-new Date(a.completedAt||0))
      .slice(0,3);
    const rows = records.length ? records : islands.flatMap(island=>completedFor(state,island.id).map(mode=>({island:island.id,mode,completedAt:null}))).slice(0,3);
    if (!rows.length) {
      host.innerHTML = `<div class="progress-history-empty">Belum ada aktivitas yang tercatat. Yuk, mulai misi pertamamu! 🌈</div>`;
      return;
    }
    host.innerHTML = rows.map(item=>{
      const island = islands.find(entry=>entry.id===item.island);
      const image = island?.image || asset("aktivitas.png");
      return `<div class="progress-history-item">
        <span class="progress-history-icon"><img src="${image}" alt="" loading="lazy"></span>
        <div class="progress-history-copy"><strong>${escapeHtml(modeName(item.mode))} · ${escapeHtml(islandName(item.island))}</strong><small>${escapeHtml(formatDate(item.completedAt))}</small></div>
        <span class="progress-history-status">Selesai</span>
      </div>`;
    }).join("");
  }

  const PARENT_EMAIL_KEY = "bangunruangProgress.parentEmail.v1";

  function renderSupport() {
    const panel = $("#progressView .progress-support-panel");
    if (!panel) return;

    const art = $(".progress-support-art", panel);
    const copy = $(".progress-support-copy", panel);
    const status = $(".progress-support-status", panel);

    if (copy) {
      copy.innerHTML = `
        <span class="progress-section-kicker">BELAJAR BERSAMA</span>
        <h2>Pantauan Guru &amp; Orang Tua</h2>
        <p>Terima laporan perkembangan belajar siswa melalui email secara berkala.</p>`;
    }

    const savedEmail = (() => {
      try { return localStorage.getItem(PARENT_EMAIL_KEY) || ""; }
      catch (_) { return ""; }
    })();

    if (status) {
      status.innerHTML = savedEmail
        ? `<span class="progress-status-dot is-saved"></span>
           <strong>Email sudah dicatat</strong>
           <small>Perangkat ini</small>`
        : `<span class="progress-status-dot"></span>
           <strong>Atur penerima laporan</strong>
           <small>Belum diatur</small>`;
    }

    let formBox = $(".progress-monitor-box", panel);
    if (!formBox) {
      formBox = document.createElement("div");
      formBox.className = "progress-monitor-box";
      panel.appendChild(formBox);
    }

    formBox.innerHTML = `
      <div class="progress-email-features" aria-label="Isi laporan">
        <span><b>▥</b> Hasil Kuis &amp; Latihan</span>
        <span><b>▦</b> Rekap Mingguan</span>
        <span><b>♧</b> Notifikasi Perkembangan</span>
      </div>
      <form class="progress-email-form" data-progress-email-form>
        <label class="progress-email-input-wrap">
          <span aria-hidden="true">✉</span>
          <input
            type="email"
            name="parentEmail"
            value="${escapeHtml(savedEmail)}"
            placeholder="Masukkan alamat email (contoh: nama@email.com)"
            aria-label="Alamat email guru atau orang tua"
            autocomplete="email"
            required>
        </label>
        <button class="progress-email-submit" type="submit">
          <span aria-hidden="true">➤</span> Simpan Email &amp; Aktifkan Laporan
        </button>
        <small class="progress-email-feedback" role="status">
          ${savedEmail
            ? "Email tersimpan di browser ini. Pengiriman laporan memerlukan aktivasi backend."
            : "Masukkan email penerima laporan. Pengiriman otomatis diaktifkan setelah backend terhubung."}
        </small>
      </form>`;
  }

  function refresh() {
    const page = $("#progressView");
    if (!page) return;
    const state = readState();
    setHeadingAssets();
    renderOverview(state);
    renderIslands(state);
    renderModes(state);
    renderInsight(state);
    renderMedals(state);
    renderHistory(state);
    renderSupport();
  }

  document.addEventListener("submit", event => {
    const form = event.target.closest?.("[data-progress-email-form]");
    if (!form) return;
    event.preventDefault();

    const input = $('input[name="parentEmail"]', form);
    const feedback = $(".progress-email-feedback", form);
    const email = (input?.value || "").trim();

    if (!input || !input.checkValidity()) {
      input?.reportValidity();
      return;
    }

    try {
      localStorage.setItem(PARENT_EMAIL_KEY, email);
      if (feedback) {
        feedback.textContent = "Email berhasil dicatat di browser ini. Pengiriman laporan otomatis akan aktif setelah backend dihubungkan.";
        feedback.classList.add("is-saved");
      }
      const status = $("#progressView .progress-support-status");
      if (status) {
        status.innerHTML = `<span class="progress-status-dot is-saved"></span>
          <strong>Email sudah dicatat</strong><small>Perangkat ini</small>`;
      }
    } catch (_) {
      if (feedback) feedback.textContent = "Email belum dapat disimpan. Periksa pengaturan penyimpanan browser.";
    }
  });

  document.addEventListener("click",async event=>{
    const copyButton = event.target.closest?.("[data-copy-monitor-code]");
    if (copyButton) {
      const code = copyButton.dataset.copyMonitorCode || "";
      try {
        await navigator.clipboard.writeText(code);
        copyButton.textContent = "✓";
      } catch (_) {
        copyButton.textContent = "!";
      }
      return;
    }
    const pageButton = event.target.closest?.('[data-page="Progres Belajar"]');
    if (pageButton) setTimeout(refresh,0);
  });
  window.refreshProgressDashboard = refresh;
  window.addEventListener("br:progress-updated",refresh);
  window.addEventListener("storage",event=>{ if (event.key===STORAGE_KEY) refresh(); });
  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",refresh);
  else refresh();
})();
