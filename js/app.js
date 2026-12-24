/* =========================================================
   NAVIGASI UTAMA BANGUNRUANG
   Mengatur perpindahan tampilan halaman dari sidebar dan
   tombol pintasan, tanpa mengubah fungsi modul pembelajaran.
   ========================================================= */

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}
window.showToast = showToast;

// Daftar halaman yang memang sudah tersedia di index.html.
const pageElements = {
  Beranda: document.getElementById("dashboardView"),
  "Rencana Belajar": document.getElementById("rencanaBelajarView"),
  Materi: document.getElementById("materiView"),
  "Eksplorasi 3D": document.getElementById("exploreView"),
  Video: document.getElementById("videoView"),
  "Latihan Soal": document.getElementById("latihanView"),
  Kuis: document.getElementById("kuisView"),
  "Mode Fokus": document.getElementById("modeFokusView"),
  "Kendali Guru": document.getElementById("kendaliGuruView"),
};

// Kubus adalah subhalaman dari menu Materi. Elemen ini harus ikut
// disembunyikan ketika siswa berpindah ke menu sidebar lain.
const materiDetailView = document.getElementById("kubusView");
const balokDetailView = document.getElementById("balokView");
const prismaDetailView = document.getElementById("prismaView");
const tabungDetailView = document.getElementById("tabungView");
const limasDetailView = document.getElementById("limasView");
const kerucutDetailView = document.getElementById("kerucutView");
const bolaDetailView = document.getElementById("bolaView");

// Menu Games dan Progres Belajar belum memiliki section khusus di HTML.
// Buat halaman informasi ringan agar tombol tetap memberikan respons.
function createInfoPage(id, title, description, icon) {
  let page = document.getElementById(id);
  if (page) return page;

  page = document.createElement("section");
  page.id = id;
  page.className = "app-extra-page";
  page.innerHTML = `
    <div class="app-extra-card">
      <div class="app-extra-icon" aria-hidden="true">${icon}</div>
      <p class="app-extra-kicker">BANGUNRUANG</p>
      <h1>${title}</h1>
      <p>${description}</p>
      <button type="button" class="app-extra-home" data-page="Beranda">⌂ Kembali ke Beranda</button>
    </div>`;
  document.querySelector(".main-content")?.appendChild(page);
  return page;
}

pageElements.Games = document.getElementById("gamesView") || createInfoPage(
  "gamesComingSoon",
  "Games BangunRuang",
  "Bagian permainan edukatif sedang disiapkan. Yuk, lanjutkan belajar materi bangun ruang terlebih dahulu!",
  "🎮",
);
pageElements["Progres Belajar"] = document.getElementById("progressView") || createInfoPage(
  "progressComingSoon",
  "Progres Belajar",
  "Ringkasan perkembangan belajar belum dapat dimuat.",
  "🏆",
);

// Aturan tampilan halaman dibuat terpusat agar setiap menu benar-benar
// menampilkan satu halaman dan menyembunyikan halaman lainnya.
if (!document.getElementById("appPageRouterStyles")) {
  const style = document.createElement("style");
  style.id = "appPageRouterStyles";
  style.textContent = `
    .app-page-hidden { display: none !important; }
    .app-extra-page { min-height: 58vh; padding: clamp(22px, 4vw, 54px); }
    .app-extra-card { max-width: 760px; margin: 4vh auto; padding: clamp(25px, 4vw, 48px); text-align: center; border: 2px solid rgba(255,255,255,.96); border-radius: 30px; background: linear-gradient(145deg, rgba(255,255,255,.97), rgba(239,248,255,.96)); box-shadow: 0 12px 30px rgba(65,105,166,.14); color: #172b68; }
    .app-extra-icon { width: 94px; height: 94px; display: grid; place-items: center; margin: 0 auto 12px; border-radius: 28px; background: linear-gradient(145deg,#fff0c9,#ffe0ef 55%,#dff5ff); font-size: 52px; box-shadow: 0 7px 16px rgba(76,104,170,.13); }
    .app-extra-kicker { margin: 0 0 6px; color: #8a55df; font-size: 12px; font-weight: 1000; letter-spacing: 1.5px; }
    .app-extra-card h1 { margin: 0 0 10px; color: #253b83; font-size: clamp(25px,3vw,36px); font-weight: 1000; }
    .app-extra-card p:not(.app-extra-kicker) { max-width: 560px; margin: 0 auto 22px; color: #52658e; font-weight: 700; line-height: 1.7; }
    .app-extra-home { border: 0; border-radius: 24px; padding: 12px 22px; color: #fff; background: linear-gradient(100deg,#a45af4,#6536df); font: 900 15px Nunito,sans-serif; cursor: pointer; box-shadow: 0 5px 12px rgba(111,69,213,.22); }
    .app-extra-home:hover { transform: translateY(-2px); }
  `;
  document.head.appendChild(style);
}

const allPageViews = [
  ...Object.values(pageElements),
  materiDetailView,
  balokDetailView,
  bolaDetailView,
  prismaDetailView,
  tabungDetailView,
  limasDetailView,
  kerucutDetailView,
].filter(Boolean);
const bodyPageClasses = [
  "page-materi", "page-kubus", "page-kuis", "page-explore", "page-monitoring",
  "page-explorasi3d", "page-video", "page-latihan",
  "page-latihan-soal", "page-rencana-belajar", "page-games", "page-progress",
  "page-kubus", "page-balok", "page-prisma", "page-tabung", "page-limas", "page-kerucut", "page-bola",
];

// Paksa satu tampilan aktif saja. Inline !important diperlukan agar
// aturan display:grid !important milik CSS Progres tidak membatalkan router.
function setPageVisibility(view, visible) {
  if (!view) return;

  if (visible) {
    view.classList.remove("app-page-hidden");
    view.removeAttribute("aria-hidden");
    view.style.removeProperty("display");
  } else {
    view.classList.add("app-page-hidden");
    view.setAttribute("aria-hidden", "true");
    view.style.setProperty("display", "none", "important");
  }
}

let teacherLoginEntryRequested = false;

function trackLearningActivity(type, payload = {}) {
  const tracker = window.BRActivityTracker;
  if (!tracker || typeof tracker.track !== "function") return;
  tracker.track({ type, ...payload }).catch((error) => {
    console.warn("[BangunRuangAR] Aktivitas belum berhasil dikirim:", error);
  });
}
window.trackBangunRuangActivity = trackLearningActivity;

function navigateToPage(pageName) {
  const role = document.body.dataset.userRole || "loading";

  // Kendali Guru hanya dapat dibuka oleh guru terverifikasi,
  // atau oleh guest melalui tautan khusus untuk menampilkan form login.
  if (pageName === "Kendali Guru" &&
      role !== "teacher" &&
      !(["guest", "unknown"].includes(role) && teacherLoginEntryRequested)) {
    showToast(
      role === "student"
        ? "🔒 Kendali Guru hanya tersedia untuk akun guru."
        : "🔒 Akses Kendali Guru belum dapat diverifikasi. Silakan masuk kembali."
    );
    return;
  }
  if (pageName === "Mode Fokus" && role !== "guest" && role !== "student") {
    showToast(
      role === "teacher"
        ? "🔒 Mode Fokus hanya tersedia untuk akun siswa."
        : "🔒 Akses Mode Fokus belum dapat diverifikasi. Silakan masuk kembali."
    );
    return;
  }

  const target = pageElements[pageName];
  if (!target) {
    showToast(`Halaman ${pageName} belum tersedia.`);
    return;
  }

  // Tampilkan hanya halaman tujuan.
  allPageViews.forEach((view) => setPageVisibility(view, false));
  setPageVisibility(target, true);
  const teacherEntry = document.getElementById("teacherLoginEntry");
  const studentEntry = document.getElementById("studentLoginEntry");
  const showGuestAccess = role === "guest" && pageName === "Beranda";
  if (teacherEntry) teacherEntry.hidden = !(showGuestAccess || (role === "unknown" && pageName === "Beranda"));
  if (studentEntry) studentEntry.hidden = !showGuestAccess;

  // Muat halaman monitoring sekali saja di dalam area konten utama.
  const monitoringFrame = target.querySelector?.("iframe.monitoring-frame");
  if (monitoringFrame && !monitoringFrame.getAttribute("src")) {
    const source = monitoringFrame.dataset.src;
    if (source) {
      monitoringFrame.loading = "eager";

      // GitHub Pages project sites can be opened without a trailing slash
      // (for example: /BangunRuangAR). Normalize the project base first so
      // relative iframe paths stay inside the repository folder.
      const projectBase = new URL(window.location.href);
      projectBase.search = "";
      projectBase.hash = "";

      if (!projectBase.pathname.endsWith("/")) {
        const lastSegment = projectBase.pathname.split("/").pop() || "";
        if (lastSegment.includes(".")) {
          projectBase.pathname = projectBase.pathname.slice(
            0,
            projectBase.pathname.lastIndexOf("/") + 1
          );
        } else {
          projectBase.pathname += "/";
        }
      }

      monitoringFrame.src = new URL(source, projectBase).href;
    } else {
      showToast("Halaman monitoring belum memiliki alamat tujuan.");
    }
  }
  if (pageName === "Progres Belajar") {
    window.refreshProgressDashboard?.();
  }

  // Saat siswa menekan Materi dari subhalaman Kubus, tampilkan kembali
  // daftar seluruh bangun ruang, bukan halaman Kubus yang tertinggal.
  if (pageName === "Materi") {
    [
      materiDetailView,
      balokDetailView,
      prismaDetailView,
      tabungDetailView,
      limasDetailView,
      kerucutDetailView,
      bolaDetailView,
    ].filter(Boolean).forEach((view) => setPageVisibility(view, false));
  }

  // Catat pembukaan bagian belajar yang relevan untuk sesi siswa aktif.
  if (pageName === "Video") {
    trackLearningActivity("activity", { title: "Membuka halaman video", page: "Video" });
  } else if (pageName === "Eksplorasi 3D") {
    trackLearningActivity("exploration_opened", { title: "Eksplorasi 3D" });
  } else if (pageName === "Kuis") {
    trackLearningActivity("activity", { title: "Membuka halaman kuis", page: "Kuis" });
  } else if (pageName === "Latihan Soal") {
    trackLearningActivity("activity", { title: "Membuka halaman latihan soal", page: "Latihan Soal" });
  }

  // Pertahankan class body yang digunakan oleh stylesheet halaman tertentu.
  document.body.classList.remove(...bodyPageClasses);
  const pageClass = {
    Materi: "page-materi",
    "Rencana Belajar": "page-rencana-belajar",
    Kuis: "page-kuis",
    "Eksplorasi 3D": "page-explorasi3d",
    Video: "page-video",
    "Latihan Soal": "page-latihan-soal",
    Games: "page-games",
    "Progres Belajar": "page-progress",
    "Mode Fokus": "page-monitoring",
    "Kendali Guru": "page-monitoring",
  }[pageName];
  if (pageClass) document.body.classList.add(pageClass);

  // Sinkronkan status aktif pada seluruh tombol navigasi/pintasan.
  document.querySelectorAll("[data-page]").forEach((button) => {
    const isActive = button.dataset.page === pageName;
    if (button.classList.contains("nav-link")) {
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-current", isActive ? "page" : "false");
    }
  });

  document.getElementById("sidebar")?.classList.remove("open");
  document.body.classList.remove("sidebar-open");
  document.getElementById("mobileMenu")?.setAttribute("aria-expanded", "false");
  document.getElementById("mobileMenu")?.setAttribute("aria-label", "Buka menu navigasi");
  window.scrollTo({ top: 0, behavior: "smooth" });

  const messages = {
    Beranda: "Kamu sedang berada di Beranda BangunRuang.",
    "Rencana Belajar": "Susun tujuan, target, strategi, dan aktivitas belajarmu.",
    Materi: "Pilih salah satu bangun ruang untuk mulai belajar.",
    "Eksplorasi 3D": "Ayo amati model bangun ruang dalam bentuk 3D!",
    Video: "Pilih video pembelajaran yang ingin kamu tonton.",
    "Latihan Soal": "Yuk, asah pemahamanmu melalui latihan soal!",
    Kuis: "Selamat mengerjakan kuis!",
    Games: "Selamat datang di BangunRuang Adventure! Pilih pulau dan mulai misi.",
    "Progres Belajar": "Yuk, lihat perkembangan petualangan geometrimu!",
  };
  showToast(messages[pageName] || `Halaman ${pageName} dibuka.`);
}


// Navigasi subhalaman materi memakai mekanisme yang sama dengan router utama.
window.openMaterialDetail = function (viewId, bodyClass) {
  const view = document.getElementById(viewId);
  if (!view) {
    showToast("Halaman materi belum tersedia.");
    return;
  }
  allPageViews.forEach((item) => setPageVisibility(item, false));
  setPageVisibility(view, true);
  document.body.classList.remove(...bodyPageClasses);
  if (bodyClass) document.body.classList.add(bodyClass);
  const materialNames = {
    kubusView: "Kubus", balokView: "Balok", prismaView: "Prisma",
    tabungView: "Tabung", limasView: "Limas", kerucutView: "Kerucut",
    bolaView: "Bola"
  };
  trackLearningActivity("material_opened", {
    title: materialNames[viewId] || viewId,
    material: materialNames[viewId] || viewId
  });
  document.querySelectorAll(".nav-link").forEach((item) => {
    const active = item.dataset.page === "Materi";
    item.classList.toggle("active", active);
    item.setAttribute("aria-current", active ? "page" : "false");
  });
  document.getElementById("sidebar")?.classList.remove("open");
  document.body.classList.remove("sidebar-open");
  document.getElementById("mobileMenu")?.setAttribute("aria-expanded", "false");
  document.getElementById("mobileMenu")?.setAttribute("aria-label", "Buka menu navigasi");
  window.scrollTo({ top: 0, behavior: "smooth" });
};
window.navigateToPage = navigateToPage;

// Jika status akun berubah ketika pengguna sedang berada di portal yang
// tidak sesuai, kembalikan ke Beranda. Ini juga menangani logout/pergantian akun.
window.addEventListener("br-auth-role-change", (event) => {
  const role = event.detail?.role || "unknown";
  const teacherPage = pageElements["Kendali Guru"];
  const studentPage = pageElements["Mode Fokus"];

  const isVisible = (element) =>
    !!element && !element.classList.contains("app-page-hidden") &&
    getComputedStyle(element).display !== "none";

  if (role === "student" && isVisible(teacherPage)) {
    navigateToPage("Beranda");
    return;
  }

  if (role === "teacher" && isVisible(studentPage)) {
    navigateToPage("Beranda");
    return;
  }

  // Guest yang sedang membuka Mode Fokus tetap berada di sana untuk login siswa.
  // Akun unknown boleh tetap berada di halaman Kendali Guru agar dapat
  // mengganti akun ke email guru yang memiliki role teacher.
  if ((role === "guest" && isVisible(teacherPage)) ||
      (role === "unknown" && isVisible(studentPage))) {
    navigateToPage("Beranda");
  }
});

// Tombol akses pada topbar: pengunjung umum memilih jalur guru atau siswa.
document.getElementById("studentLoginEntry")?.addEventListener("click", () => {
  const role = document.body.dataset.userRole || "loading";
  if (role !== "guest") {
    showToast("Akun yang sedang aktif sudah memiliki akses sesuai perannya.");
    return;
  }
  navigateToPage("Mode Fokus");
});

// Tombol Kendali Guru menampilkan formulir login untuk pengunjung umum.
document.getElementById("teacherLoginEntry")?.addEventListener("click", () => {
  const role = document.body.dataset.userRole || "loading";
  if (!["guest", "unknown"].includes(role)) {
    showToast("Akun yang sedang aktif sudah memiliki akses sesuai perannya.");
    return;
  }
  teacherLoginEntryRequested = true;
  navigateToPage("Kendali Guru");
  teacherLoginEntryRequested = false;
});

// Delegasi event: berlaku untuk sidebar, logo, tombol pintasan,
// tombol kembali, serta tombol yang dibuat secara dinamis.
document.addEventListener("click", (event) => {
  const origin = event.target instanceof Element ? event.target : event.target.parentElement;
  const pageButton = origin?.closest("[data-page]");
  if (!pageButton) return;
  event.preventDefault();
  navigateToPage(pageButton.dataset.page);
}, true);

// Halaman awal selalu Beranda.
allPageViews.forEach((view) => setPageVisibility(view, false));
navigateToPage("Beranda");

// Kartu materi pada Beranda.
// Kubus, Balok, Limas, Kerucut, dan Bola ditangani modul masing-masing.
// Router utama menangani Prisma dan Tabung agar tidak membuka halaman dua kali.
document.querySelectorAll("[data-material]").forEach((card) => {
  card.addEventListener("click", () => {
    const topic = card.dataset.material;
    const openers = {
      Prisma: "openPrismaMaterial",
      Tabung: "openTabungMaterial",
    };
    const openerName = openers[topic];

    if (openerName) {
      const opener = window[openerName];
      if (typeof opener === "function") {
        opener();
      } else {
        showToast(`Halaman ${topic} belum siap. Muat ulang halaman, ya!`);
      }
      return;
    }

    // Modul materi lain memasang event pembukanya sendiri.
    if (["Kubus", "Balok", "Limas", "Kerucut", "Bola"].includes(topic)) return;

    showToast(`Materi ${topic} dipilih. Selamat belajar!`);
  });
});

// Pencarian kartu materi pada halaman Beranda.
const searchInput = document.getElementById("searchInput");
const materialCards = [...document.querySelectorAll(".material-card")];
const emptyState = document.getElementById("emptyState");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;
    materialCards.forEach((card) => {
      const match = (card.dataset.material || "").toLowerCase().includes(query);
      card.hidden = !match;
      if (match) visible++;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  });
}

const themeToggle = document.getElementById("themeToggle");

function syncThemeToggleState() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark");
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap",
  );
}

// Sinkronkan status awal, termasuk ketika halaman dimuat dalam mode gelap.
syncThemeToggleState();

themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  syncThemeToggleState();
  showToast(
    document.body.classList.contains("dark")
      ? "Mode gelap diaktifkan."
      : "Mode terang diaktifkan.",
  );
});

const sidebar = document.getElementById("sidebar");
const mobileMenu = document.getElementById("mobileMenu");

// Gunakan ikon hamburger tiga garis yang konsisten di tablet dan HP.
if (mobileMenu) {
  mobileMenu.innerHTML = `
    <span class="menu-lines" aria-hidden="true">
      <span></span><span></span><span></span>
    </span>`;
  mobileMenu.setAttribute("type", "button");
  mobileMenu.setAttribute("aria-label", "Buka menu navigasi");
  mobileMenu.setAttribute("aria-controls", "sidebar");
  mobileMenu.setAttribute("aria-expanded", "false");
}

function closeSidebar() {
  sidebar?.classList.remove("open");
  document.body.classList.remove("sidebar-open");
  mobileMenu?.setAttribute("aria-expanded", "false");
  mobileMenu?.setAttribute("aria-label", "Buka menu navigasi");
}

mobileMenu?.addEventListener("click", (event) => {
  event.stopPropagation();
  const isOpen = sidebar?.classList.toggle("open") ?? false;
  document.body.classList.toggle("sidebar-open", isOpen);
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.setAttribute(
    "aria-label",
    isOpen ? "Tutup menu navigasi" : "Buka menu navigasi",
  );
});

// Tutup drawer saat area di luar sidebar disentuh.
document.addEventListener("click", (event) => {
  if (!sidebar?.classList.contains("open")) return;
  const target = event.target instanceof Element ? event.target : event.target.parentElement;
  if (target?.closest("#sidebar, #mobileMenu")) return;
  closeSidebar();
});

// Tombol profil ditangani oleh js/profile.js agar modal dapat dibuka dan disimpan.
document.querySelector(".notification")?.addEventListener("click", () =>
  showToast("Belum ada notifikasi baru."),
);

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput?.focus();
  }
  if (event.key === "Escape") {
    closeSidebar();
  }
});


/* Iframe monitoring memakai tinggi responsif dari CSS.
   Jangan ukur lalu menyalin scrollHeight dokumen anak ke tinggi iframe:
   halaman anak menggunakan viewport units sehingga dapat memicu
   pembesaran berulang (feedback loop) hingga puluhan ribu piksel.
   Scroll konten panjang ditangani di dalam iframe. */
