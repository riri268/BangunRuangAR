/*
 * Pengelola peran BangunRuangAR pada halaman utama.
 * Login tetap dilakukan melalui panel Guru/Siswa di dalam iframe monitoring.
 * Modul ini hanya membaca sesi Firebase yang sama dan mengatur menu sidebar.
 */
import { firebaseConfig } from "../monitoring/public/js/firebase-config.js";
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const studentNav = document.getElementById("studentModeNav");
const teacherNav = document.getElementById("teacherControlNav");

// Selama status login diperiksa, kedua menu terlihat tetapi terkunci.
document.body.dataset.userRole = "loading";
document.body.dataset.authReady = "false";

// Hindari kedua menu sempat terlihat sebelum status akun selesai diperiksa.
if (studentNav) studentNav.hidden = true;
if (teacherNav) teacherNav.hidden = true;

function setRoleMenuState(element, allowed, message) {
  if (!element) return;

  // Jangan sembunyikan menu: tampilkan status terkunci agar pengguna memahami
  // bahwa portal tersedia, tetapi memerlukan jenis akun yang sesuai.
  element.hidden = false;
  element.classList.toggle("role-locked", !allowed);
  element.setAttribute("aria-disabled", String(!allowed));
  element.title = allowed ? "" : message;

  let indicator = element.querySelector(".role-lock-indicator");
  if (!indicator) {
    indicator = document.createElement("span");
    indicator.className = "role-lock-indicator";
    indicator.setAttribute("aria-hidden", "true");
    indicator.textContent = "🔒";
    element.appendChild(indicator);
  }
  indicator.hidden = allowed;
}

function publishRole(role, profile = null) {
  document.body.dataset.userRole = role;
  document.body.dataset.authReady = "true";

  // Guest dapat memilih portal login; akun terverifikasi hanya dapat membuka
  // portal sesuai perannya. Peran unknown/loading dikunci pada kedua menu.
  const studentAllowed = role === "guest" || role === "student";
  const teacherAllowed = role === "guest" || role === "teacher";
  setRoleMenuState(
    studentNav,
    studentAllowed,
    role === "teacher"
      ? "Mode Fokus hanya tersedia untuk akun siswa."
      : "Akses Mode Fokus belum dapat diverifikasi."
  );
  setRoleMenuState(
    teacherNav,
    teacherAllowed,
    role === "student"
      ? "Kendali Guru hanya tersedia untuk akun guru."
      : "Akses Kendali Guru belum dapat diverifikasi."
  );

  const detail = { role, profile };
  window.BRAuthState = detail;
  window.dispatchEvent(new CustomEvent("br-auth-role-change", { detail }));
}

if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
  publishRole("guest");
  console.error("[BangunRuangAR] Konfigurasi Firebase belum tersedia.");
} else {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      publishRole("guest");
      return;
    }

    try {
      const token = await user.getIdTokenResult();

      if (token.claims.role === "student") {
        const studentSnap = await getDoc(doc(db, "students", user.uid));
        if (studentSnap.exists() && studentSnap.data().active === true) {
          publishRole("student", {
            uid: user.uid,
            name: studentSnap.data().name || "Siswa",
            studentClass: studentSnap.data().studentClass || ""
          });
        } else {
          publishRole("unknown");
        }
        return;
      }

      const teacherSnap = await getDoc(doc(db, "users", user.uid));
      if (teacherSnap.exists() &&
          teacherSnap.data().role === "teacher" &&
          teacherSnap.data().active === true) {
        publishRole("teacher", {
          uid: user.uid,
          name: teacherSnap.data().name || user.displayName || user.email || "Guru"
        });
      } else {
        publishRole("unknown");
      }
    } catch (error) {
      console.error("[BangunRuangAR] Gagal memeriksa peran pengguna:", error);
      publishRole("unknown");
    }
  });
}

// Penanda terkunci dibuat ringan agar tetap menyatu dengan tema sidebar.
const style = document.createElement("style");
style.textContent = `
  #studentModeNav[hidden],
  #teacherControlNav[hidden] { display: none !important; }

  #studentModeNav.role-locked,
  #teacherControlNav.role-locked {
    opacity: .62;
    cursor: not-allowed;
    filter: saturate(.72);
  }

  #studentModeNav.role-locked:hover,
  #teacherControlNav.role-locked:hover {
    transform: none;
  }

  .role-lock-indicator {
    margin-left: auto;
    padding-left: 8px;
    font-size: 12px;
    line-height: 1;
  }
`;
document.head.appendChild(style);
