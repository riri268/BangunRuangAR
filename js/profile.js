/* Profil siswa BangunRuang: data tersimpan lokal di browser. */
(() => {
  "use strict";
  const STORAGE_KEY = "bangunruang.studentProfile.v1";
  const DEFAULT_AVATAR = "avatar-siswa-1.png";
  const AVATARS = new Set(["avatar-siswa-1.png","avatar-siswi-berhijab.png","avatar-siswa-kacamata.png","avatar-siswi-pita.png"]);
  const ASSET_ROOT = "assets/images/";
  const modal = document.getElementById("studentProfileModal");
  const opener = document.getElementById("profileButton");
  const form = document.getElementById("studentProfileForm");
  if (!modal || !opener || !form) {
    console.error("Profil siswa tidak aktif: markup modal atau form belum tersedia.");
    return;
  }

  const el = (id) => document.getElementById(id);
  const fields = {
    fullName: el("profileFullName"),
    nickname: el("profileNickname"),
    studentClass: el("profileClass"),
    school: el("profileSchool")
  };
  const avatarChoices = [...modal.querySelectorAll("[data-avatar]")];
  let selectedAvatar = DEFAULT_AVATAR;
  let previousFocus = null;

  function readProfile() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!value || typeof value !== "object") return null;
      return {
        fullName: String(value.fullName || ""),
        nickname: String(value.nickname || ""),
        studentClass: String(value.studentClass || ""),
        school: String(value.school || ""),
        avatar: AVATARS.has(value.avatar) ? value.avatar : DEFAULT_AVATAR
      };
    } catch (error) {
      console.warn("Data profil tidak dapat dibaca.", error);
      return null;
    }
  }
  function profileOrDefault() {
    return readProfile() || {fullName:"",nickname:"",studentClass:"",school:"",avatar:DEFAULT_AVATAR};
  }
  function setAvatar(filename) {
    selectedAvatar = AVATARS.has(filename) ? filename : DEFAULT_AVATAR;
    const path = ASSET_ROOT + selectedAvatar;
    const previewAvatar = el("profilePreviewAvatar");
    const topbarAvatar = el("topbarProfileAvatar");
    if (previewAvatar) previewAvatar.src = path;
    if (topbarAvatar) topbarAvatar.src = path;
    avatarChoices.forEach((button) => {
      const active = button.dataset.avatar === selectedAvatar;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  function updatePreview() {
    const previewName = el("profilePreviewName");
    const previewClass = el("profilePreviewClass");
    if (previewName) previewName.textContent = fields.nickname.value.trim() || "Sobat Baru";
    if (previewClass) previewClass.textContent = fields.studentClass.value || "Siswa BangunRuang";
  }
  function applyProfile(profile) {
    fields.fullName.value = profile.fullName;
    fields.nickname.value = profile.nickname;
    fields.studentClass.value = profile.studentClass;
    fields.school.value = profile.school;
    setAvatar(profile.avatar);
    el("topbarProfileName").textContent = profile.nickname ? `Halo, ${profile.nickname}` : "Halo, Sobat!";
    el("topbarProfileName").title = profile.fullName || profile.nickname || "Profil Siswa";
    updatePreview();
  }
  function openModal() {
    previousFocus = document.activeElement;
    applyProfile(profileOrDefault());
    el("profileSaveNote").textContent = "Data profil disimpan di browser perangkat ini.";
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden","false");
    opener.setAttribute("aria-expanded","true");
    document.body.classList.add("profile-modal-open");
    modal.querySelector(".profile-avatar-option")?.focus();
  }
  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden","true");
    opener.setAttribute("aria-expanded","false");
    document.body.classList.remove("profile-modal-open");
    previousFocus?.focus?.();
  }

  opener.addEventListener("click", openModal);
  avatarChoices.forEach((button) => button.addEventListener("click", () => setAvatar(button.dataset.avatar)));
  [fields.nickname, fields.studentClass].forEach((field) => {
    field.addEventListener("input", updatePreview);
    field.addEventListener("change", updatePreview);
  });
  modal.querySelectorAll("[data-close-profile]").forEach((button) => button.addEventListener("click", closeModal));
  document.addEventListener("keydown", (event) => {
    if (!modal.classList.contains("is-open")) return;
    if (event.key === "Escape") { event.preventDefault(); closeModal(); }
    if (event.key === "Tab") {
      const focusable = [...modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const profile = {
      fullName: fields.fullName.value.trim(),
      nickname: fields.nickname.value.trim(),
      studentClass: fields.studentClass.value,
      school: fields.school.value.trim(),
      avatar: selectedAvatar
    };
    if (!profile.nickname || !profile.studentClass) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      applyProfile(profile);
      el("profileSaveNote").textContent = "Profil berhasil disimpan ✓";
      window.showToast?.("Profil Sobat BangunRuang berhasil disimpan!");
      window.setTimeout(closeModal, 450);
    } catch (error) {
      console.error("Gagal menyimpan profil siswa.", error);
      el("profileSaveNote").textContent = "Penyimpanan browser tidak tersedia.";
    }
  });

  // Dipanggil modul progres/games saat data aktivitas sudah tersedia.
  window.updateStudentProfileStats = ({materials, missions, points} = {}) => {
    const number = (value) => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
    if (materials !== undefined && el("profileMaterialCount")) el("profileMaterialCount").textContent = `${Math.min(7,number(materials))}/7`;
    if (missions !== undefined) {
      if (el("profileMissionCount")) el("profileMissionCount").textContent = String(number(missions));
      if (el("profileJourneyMission")) el("profileJourneyMission").textContent = String(number(missions));
    }
    if (points !== undefined) {
      if (el("profilePointCount")) el("profilePointCount").textContent = String(number(points));
      if (el("profileJourneyPoints")) el("profileJourneyPoints").textContent = String(number(points));
    }
  };
  applyProfile(profileOrDefault());
})();
