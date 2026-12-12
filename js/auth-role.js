/* Pengelola peran BangunRuangAR: guru melalui akun email, siswa melalui Anonymous Auth + profil Firestore. */
import { firebaseConfig } from "../monitoring/public/js/firebase-config.js";
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const studentNav = document.getElementById("studentModeNav");
const teacherNav = document.getElementById("teacherControlNav");
const teacherEntry = document.getElementById("teacherLoginEntry");
const studentEntry = document.getElementById("studentLoginEntry");

document.body.dataset.userRole = "loading";
document.body.dataset.authReady = "false";
setVisible(studentNav, false);
setVisible(teacherNav, false);
setVisible(teacherEntry, false);

function setVisible(element, visible) {
  if (!element) return;
  element.hidden = !visible;
  element.setAttribute("aria-hidden", String(!visible));
}
function publishRole(role, profile = null) {
  document.body.dataset.userRole = role;
  document.body.dataset.authReady = "true";
  setVisible(studentNav, role === "student");
  setVisible(teacherNav, role === "teacher");
  setVisible(teacherEntry, role === "guest" || role === "unknown");
  setVisible(studentEntry, role === "guest");
  const detail = { role, profile };
  window.BRAuthState = detail;
  window.dispatchEvent(new CustomEvent("br-auth-role-change", { detail }));
}

if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId) {
  publishRole("guest");
  console.error("[BangunRuangAR] Konfigurasi Firebase belum tersedia.");
} else {
  const app = getApps().find(item => item.name === "[DEFAULT]") || initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  let sequence = 0;
  async function refreshRole(user = auth.currentUser) {
    const current = ++sequence;
    if (!user) { publishRole("guest"); return; }
    try {
      if (user.isAnonymous) {
        const snap = await getDoc(doc(db, "students", user.uid));
        if (current !== sequence) return;
        if (snap.exists() && snap.data().active === true) {
          const student = snap.data();
          publishRole("student", {
            uid: user.uid,
            name: student.name || "Siswa",
            nickname: student.nickname || "",
            studentClass: student.studentClass || "",
            school: student.school || "",
            avatar: student.avatar || "",
            profileComplete: student.profileComplete === true,
            sessionId: student.sessionId || ""
          });
        } else publishRole("guest");
        return;
      }
      const snap = await getDoc(doc(db, "users", user.uid));
      if (current !== sequence) return;
      if (snap.exists() && snap.data().role === "teacher" && snap.data().active === true) {
        const teacher = snap.data();
        publishRole("teacher", { uid: user.uid, name: teacher.name || user.displayName || user.email || "Guru" });
      } else publishRole("unknown");
    } catch (error) {
      if (current !== sequence) return;
      console.error("[BangunRuangAR] Gagal memeriksa peran pengguna:", error);
      publishRole("unknown");
    }
  }
  window.refreshBRAuthRole = () => refreshRole(auth.currentUser);
  onAuthStateChanged(auth, user => refreshRole(user));
  window.addEventListener("br-auth-role-refresh", () => refreshRole(auth.currentUser));
}
