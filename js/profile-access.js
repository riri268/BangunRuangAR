/* Menu akun dan logout terpisah untuk guru dan siswa BangunRuangAR. */
import { firebaseConfig } from "../monitoring/public/js/firebase-config.js";
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const profileButton = document.getElementById("profileButton");
const teacherMenu = document.getElementById("teacherProfileMenu");
const teacherLogoutButton = document.getElementById("teacherLogoutButton");
const studentLogoutButton = document.getElementById("studentLogoutButton");
const topbarName = document.getElementById("topbarProfileName");
const teacherMenuName = document.getElementById("teacherMenuName");
const teacherMenuEmail = document.getElementById("teacherMenuEmail");

let auth = null;
if (firebaseConfig?.apiKey && firebaseConfig?.projectId) {
  const app = getApps().find(item => item.name === "[DEFAULT]") || initializeApp(firebaseConfig);
  auth = getAuth(app);
}

function currentRole() {
  return document.body.dataset.userRole || "guest";
}
function closeTeacherMenu() {
  if (!teacherMenu) return;
  teacherMenu.hidden = true;
  profileButton?.setAttribute("aria-expanded", "false");
}
function showToast(message) {
  if (typeof window.showToast === "function") window.showToast(message);
  else {
    const toast = document.getElementById("toast");
    if (toast) {
      toast.textContent = message;
      toast.classList.add("show");
    }
  }
}
function applyAccountRole(detail = window.BRAuthState || {}) {
  const role = detail.role || currentRole();
  const profile = detail.profile || {};
  if (studentLogoutButton) studentLogoutButton.hidden = role !== "student";

  if (role === "teacher") {
    if (topbarName) topbarName.textContent = `Halo, ${profile.name || "Guru"}!`;
    if (teacherMenuName) teacherMenuName.textContent = profile.name || "Guru BangunRuangAR";
    if (teacherMenuEmail) teacherMenuEmail.textContent = auth?.currentUser?.email || "Akun guru terverifikasi";
  } else if (role === "student") {
    if (teacherMenu) teacherMenu.hidden = true;
  } else {
    if (teacherMenu) teacherMenu.hidden = true;
  }
}

profileButton?.addEventListener("click", (event) => {
  if (currentRole() !== "teacher" || !teacherMenu) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const willOpen = teacherMenu.hidden;
  teacherMenu.hidden = !willOpen;
  profileButton.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) {
    const profile = window.BRAuthState?.profile || {};
    if (teacherMenuName) teacherMenuName.textContent = profile.name || "Guru BangunRuangAR";
    if (teacherMenuEmail) teacherMenuEmail.textContent = auth?.currentUser?.email || "Akun guru terverifikasi";
  }
});

document.addEventListener("click", (event) => {
  if (teacherMenu?.hidden) return;
  const target = event.target instanceof Element ? event.target : event.target?.parentElement;
  if (target?.closest("#teacherProfileMenu, #profileButton")) return;
  closeTeacherMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeTeacherMenu();
});

async function logout(expectedRole) {
  const role = currentRole();
  if (role !== expectedRole) {
    showToast("Status akun sudah berubah. Silakan muat ulang halaman.");
    return;
  }
  if (!auth?.currentUser) {
    showToast("Sesi akun tidak ditemukan. Muat ulang halaman untuk memperbarui akses.");
    return;
  }
  const button = expectedRole === "teacher" ? teacherLogoutButton : studentLogoutButton;
  if (button) button.disabled = true;
  try {
    await signOut(auth);
    closeTeacherMenu();
    // Profil lokal dan progres belajar sengaja tidak dihapus saat logout siswa.
    showToast(expectedRole === "teacher" ? "Guru berhasil keluar." : "Siswa berhasil keluar. Progres belajar tetap tersimpan.");
    if (expectedRole === "student") {
      document.getElementById("studentProfileModal")?.classList.remove("is-open");
      document.getElementById("studentProfileModal")?.setAttribute("aria-hidden", "true");
      document.body.classList.remove("profile-modal-open");
    }
  } catch (error) {
    console.error("Gagal mengakhiri sesi BangunRuangAR:", error);
    showToast("Belum berhasil keluar. Periksa koneksi internet lalu coba lagi.");
  } finally {
    if (button) button.disabled = false;
  }
}

teacherLogoutButton?.addEventListener("click", () => logout("teacher"));
studentLogoutButton?.addEventListener("click", () => logout("student"));
window.addEventListener("br-auth-role-change", (event) => applyAccountRole(event.detail));
applyAccountRole();
