/* Halaman Video BangunRuang.
   Video yang sudah tersedia diputar dari MP4 lokal; materi lain tetap memakai YouTube.
*/
(() => {
  const body = document.body;
  const frame = document.getElementById("youtubeFrame");
  const localVideo = document.getElementById("localVideo");
  const poster = document.getElementById("videoPoster");
  const playButton = document.getElementById("videoBigPlay");
  const previewControls = document.getElementById("videoPreviewControls");
  const previewPlay = document.getElementById("previewPlay");
  const title = document.getElementById("videoTitle");
  const subtitle = document.getElementById("videoSubtitle");
  const source = document.getElementById("videoSource");
  const caption = document.getElementById("videoScreenCaption");
  const list = document.getElementById("videoList");
  const search = document.getElementById("videoSearch");
  const openYoutubeButton = document.getElementById("videoOpenYoutube");
  const toast = (message) => {
    if (typeof window.showToast === "function") window.showToast(message);
  };

  const catalog = {
    intro: {
      title: "Mengenal Bangun Ruang",
      subtitle: "Video Pembelajaran Matematika • Kelas VII",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/mengenal_bangun_ruang.mp4",
      poster: "assets/images/video/thumbnail_mengenal_bangun_ruang.png",
    },
    kubus: {
      title: "Mengenal Kubus",
      subtitle: "Sifat, jaring-jaring, dan rumus kubus",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materikubus.mp4",
      poster: "assets/images/video/thumbnail_Kubus.png",
    },
    balok: {
      title: "Mengenal Balok",
      subtitle: "Sifat, jaring-jaring, dan rumus balok",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materibalok.mp4",
      poster: "assets/images/video/thumbnail_balok.png",
    },
    prisma: {
      title: "Mengenal Prisma",
      subtitle: "Luas permukaan dan volume prisma",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materiprisma.mp4",
      poster: "assets/images/video/thumbnail_Prisma.png",
    },
    limas: {
      title: "Mengenal Limas",
      subtitle: "Volume dan luas permukaan limas",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materilimas.mp4",
      poster: "assets/images/video/thumbnail_Limas.png",
    },
    tabung: {
      title: "Mengenal Tabung",
      subtitle: "Bangun ruang sisi lengkung dan rumusnya",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materitabung.mp4",
      poster: "assets/images/video/thumbnail_Tabung.png",
    },
    kerucut: {
      title: "Mengenal Kerucut",
      subtitle: "Sifat, luas permukaan, dan volume kerucut",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materikerucut.mp4",
      poster: "assets/images/video/thumbnail_Kerucut.png",
    },
    bola: {
      title: "Mengenal Bola",
      subtitle: "Sifat, luas permukaan, dan volume bola",
      channel: "Video Lokal BangunRuang",
      mp4: "assets/images/videomateri/video_materibola.mp4",
      poster: "assets/images/video/thumbnail_Bola.png",
    },
  };

  let currentId = "intro";
  let liked = false;
  let saved = false;

  function stopPlayers() {
    if (localVideo) {
      localVideo.pause();
      localVideo.removeAttribute("src");
      localVideo.load();
      localVideo.hidden = true;
    }
    if (frame) {
      frame.removeAttribute("src");
      frame.hidden = true;
    }
  }

  function setPlayer(id, autoplay = false) {
    const item = catalog[id];
    if (!item || !poster || !playButton) return;

    currentId = id;
    title.textContent = item.title;
    subtitle.textContent = item.subtitle;
    source.textContent = `Sumber: ${item.channel}${item.mp4 ? " • MP4 Lokal" : " • YouTube"}`;
    caption.textContent = item.title;

    const screen = document.querySelector(".video-screen");
    screen?.classList.toggle("shape-video-screen", id !== "intro");
    stopPlayers();

    poster.src = item.poster;
    poster.alt = `Sampul video ${item.title}`;
    poster.hidden = false;
    playButton.hidden = false;
    if (previewControls) previewControls.hidden = false;
    if (openYoutubeButton) openYoutubeButton.hidden = Boolean(item.mp4);

    document.querySelectorAll(".video-list-item").forEach((button) => {
      const active = button.dataset.videoId === id;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (autoplay) playCurrent();
  }

  async function playCurrent() {
    const item = catalog[currentId];
    if (!item) return;

    window.trackBangunRuangActivity?.("video_opened", { title: item.title });
    poster.hidden = true;
    playButton.hidden = true;
    if (previewControls) previewControls.hidden = true;

    if (item.mp4) {
      if (!localVideo) return;
      if (frame) {
        frame.removeAttribute("src");
        frame.hidden = true;
      }
      localVideo.src = item.mp4;
      localVideo.hidden = false;
      localVideo.load();
      try {
        await localVideo.play();
      } catch (error) {
        poster.hidden = false;
        playButton.hidden = false;
        if (previewControls) previewControls.hidden = false;
        toast("Video belum dapat diputar. Periksa file MP4 dan lokasi folder videomateri.");
      }
      return;
    }

    if (!frame) return;
    const params = new URLSearchParams({
      autoplay: "1",
      controls: "1",
      rel: "0",
      playsinline: "1",
      start: String(item.start || 0),
      modestbranding: "1",
    });
    frame.src = `https://www.youtube-nocookie.com/embed/${item.id}?${params.toString()}`;
    frame.hidden = false;
  }

  // Tombol video Tabung tetap menggunakan sumber YouTube yang lama.
  document.querySelectorAll('[data-tabung-video="tabung"]').forEach((button) => {
    button.addEventListener("click", () => {
      setPlayer("tabung", false);
      if (typeof window.navigateToPage === "function") {
        window.navigateToPage("Video");
      } else {
        body.classList.remove("page-materi", "page-explorasi3d");
        body.classList.add("page-video");
      }
    });
  });

  playButton?.addEventListener("click", playCurrent);
  previewPlay?.addEventListener("click", playCurrent);
  // API internal untuk membuka video materi sesuai rencana belajar siswa.
  window.openVideoForPlan = (topicKey) => {
    const id = String(topicKey || "").toLowerCase();
    if (!catalog[id]) { toast("Video untuk materi tersebut belum tersedia."); return false; }
    setPlayer(id, false);
    window.trackBangunRuangActivity?.("srl_plan_video_selected", { title: catalog[id].title, material: id });
    return true;
  };
  // Video lokal yang benar-benar selesai diputar dapat menuntaskan langkah Video pada rencana.
  localVideo?.addEventListener("ended", () => {
    try {
      const plan = JSON.parse(localStorage.getItem("br_srl_learning_plan_v2") || "null");
      if (plan?.status === "in_progress" && plan.activities?.[plan.currentActivityIndex] === "video") {
        window.dispatchEvent(new CustomEvent("br:srl-activity-completed", { detail: { activity: "video" } }));
      }
    } catch (_) { /* Rencana lokal mungkin belum tersedia. */ }
  });

  list?.querySelectorAll("[data-video-id]").forEach((button) => {
    button.addEventListener("click", () => setPlayer(button.dataset.videoId, true));
  });

  openYoutubeButton?.addEventListener("click", () => {
    const item = catalog[currentId];
    if (item?.youtube) window.open(item.youtube, "_blank", "noopener,noreferrer");
  });

  document.getElementById("videoShare")?.addEventListener("click", async () => {
    const item = catalog[currentId];
    const shareUrl = item.mp4 ? window.location.href : item.youtube;
    try {
      if (navigator.share) {
        await navigator.share({
          title: item.title,
          text: `Yuk belajar ${item.title} di BangunRuang!`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        toast("Tautan halaman berhasil disalin.");
      } else {
        toast("Gunakan alamat halaman BangunRuang untuk membagikan video lokal.");
      }
    } catch (_) {
      /* Pengguna membatalkan dialog berbagi. */
    }
  });

  document.getElementById("videoLike")?.addEventListener("click", (event) => {
    liked = !liked;
    event.currentTarget.classList.toggle("active", liked);
    event.currentTarget.setAttribute("aria-pressed", String(liked));
    event.currentTarget.innerHTML = liked ? "♥ <span>Disukai</span>" : "♡ <span>Suka</span>";
    toast(liked ? "Video ditandai disukai." : "Tanda suka dibatalkan.");
  });

  document.getElementById("videoSave")?.addEventListener("click", (event) => {
    saved = !saved;
    event.currentTarget.classList.toggle("active", saved);
    event.currentTarget.setAttribute("aria-pressed", String(saved));
    event.currentTarget.innerHTML = saved ? "✓ <span>Disimpan</span>" : "♧ <span>Simpan</span>";
    try {
      const savedItems = JSON.parse(localStorage.getItem("bangunruangSavedVideos") || "[]");
      const next = saved
        ? [...new Set([...savedItems, currentId])]
        : savedItems.filter((id) => id !== currentId);
      localStorage.setItem("bangunruangSavedVideos", JSON.stringify(next));
    } catch (_) {
      /* Penyimpanan lokal tidak tersedia. */
    }
    toast(saved ? "Video ditambahkan ke daftar simpan." : "Video dihapus dari daftar simpan.");
  });

  search?.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase("id");
    let visible = 0;
    list?.querySelectorAll("[data-video-id]").forEach((button) => {
      const item = catalog[button.dataset.videoId];
      const matches = `${item.title} ${item.subtitle} ${item.channel}`
        .toLocaleLowerCase("id").includes(query);
      button.hidden = !matches;
      if (matches) visible++;
    });
    if (!visible && query) toast("Video tidak ditemukan. Coba kata kunci lain.");
  });

  document.querySelectorAll('[data-page="Video"]').forEach((button) => {
    button.addEventListener("click", () => {
      body.classList.remove("page-materi", "page-explorasi3d");
      body.classList.add("page-video");
      if (search) search.value = "";
      list?.querySelectorAll("[data-video-id]").forEach((item) => (item.hidden = false));
      setPlayer(currentId, false);
    });
  });

  document.querySelectorAll('[data-page]:not([data-page="Video"])').forEach((button) => {
    button.addEventListener("click", () => {
      body.classList.remove("page-video");
      stopPlayers();
    });
  });

  if (new URLSearchParams(location.search).get("page") === "video") {
    body.classList.add("page-video");
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("active", link.dataset.page === "Video");
    });
  }

  list?.querySelectorAll(".video-list-item").forEach((button) => {
    const thumb = button.querySelector(".video-thumb");
    if (!thumb) return;
    if (button.dataset.videoId !== "intro") thumb.classList.add("shape-thumb");
    thumb.querySelectorAll(".video-duration").forEach((duration) => duration.remove());
  });

  // Bersihkan pemutaran saat halaman ditinggalkan.
  localVideo?.addEventListener("error", () => {
    if (!localVideo.hidden) {
      localVideo.pause();
      localVideo.hidden = true;
      poster.hidden = false;
      playButton.hidden = false;
      if (previewControls) previewControls.hidden = false;
      toast("File MP4 tidak ditemukan. Pastikan nama file dan folder videomateri sudah benar.");
    }
  });

  setPlayer("intro", false);
})();
