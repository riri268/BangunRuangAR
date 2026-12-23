import { auth, db, configured } from "../monitoring/public/js/firebase-client.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  doc, getDoc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const section = document.getElementById("learningPlanSection");
const form = document.getElementById("learningPlanForm");
const feedback = document.getElementById("learningPlanFeedback");
const savedSummary = document.getElementById("learningPlanSaved");
const saveButton = document.getElementById("saveLearningPlanButton");
const targetInput = document.getElementById("learningPlanTarget");

let currentStudent = null;
let currentSessionId = null;
let saving = false;

const checkedValues = name => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);
const setCheckedValues = (name, values = []) => {
  const selected = new Set(values);
  form.querySelectorAll(`input[name="${name}"]`).forEach(input => { input.checked = selected.has(input.value); });
};
const localDateTimeValue = date => {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
};
const showMessage = (message, type = "info") => {
  feedback.textContent = message;
  feedback.dataset.type = type;
};
const setBusy = busy => {
  saving = busy;
  saveButton.disabled = busy;
  saveButton.textContent = busy ? "Menyimpan..." : "Simpan Rencana ✓";
};
const showSavedPlan = plan => {
  savedSummary.hidden = false;
  savedSummary.replaceChildren();
  const title = document.createElement("strong");
  title.textContent = "Rencana sesi ini sudah tersimpan";
  const detail = document.createElement("p");
  const materials = Array.isArray(plan.materials) ? plan.materials.join(", ") : "";
  detail.textContent = `Materi: ${materials || "Belum dipilih"} · Target: ${plan.targetAt ? new Date(plan.targetAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "Belum ditentukan"}`;
  const edit = document.createElement("button");
  edit.type = "button";
  edit.className = "learning-plan-edit";
  edit.textContent = "Ubah rencana";
  edit.addEventListener("click", () => {
    form.hidden = false;
    savedSummary.hidden = true;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  savedSummary.append(title, detail, edit);
};
const applyPlan = plan => {
  setCheckedValues("planMaterial", plan.materials);
  setCheckedValues("planGoal", plan.goals);
  setCheckedValues("planStrategy", plan.strategies);
  if (plan.targetAt) targetInput.value = localDateTimeValue(new Date(plan.targetAt));
  const confidence = form.querySelector(`input[name="planConfidence"][value="${CSS.escape(plan.confidence || "")}"]`);
  if (confidence) confidence.checked = true;
  showSavedPlan(plan);
  form.hidden = true;
};
const resetForm = () => {
  form.reset();
  const target = new Date(Date.now() + 2 * 60 * 60 * 1000);
  targetInput.value = localDateTimeValue(target);
  targetInput.min = localDateTimeValue(new Date());
  savedSummary.hidden = true;
  form.hidden = false;
};

async function loadStudentPlan(user) {
  currentStudent = null;
  currentSessionId = null;
  section.hidden = true;
  if (!user || user.isAnonymous !== true || !configured || !db) return;

  const studentSnap = await getDoc(doc(db, "students", user.uid));
  if (!studentSnap.exists()) return;
  const student = studentSnap.data();
  if (student.active !== true || student.profileComplete !== true || !student.sessionId) return;

  currentStudent = { uid: user.uid, ...student };
  currentSessionId = student.sessionId;
  section.hidden = false;
  const planRef = doc(db, "classSessions", currentSessionId, "learningPlans", user.uid);
  try {
    const planSnap = await getDoc(planRef);
    if (planSnap.exists()) {
      applyPlan(planSnap.data());
      showMessage("Kamu sudah memiliki rencana untuk sesi ini. Kamu masih bisa mengubahnya.", "success");
    } else {
      resetForm();
      showMessage("Mulai dengan membuat rencana belajarmu untuk sesi ini.");
    }
  } catch (error) {
    console.error("[Rencana Belajarku] Gagal memuat rencana:", error);
    resetForm();
    showMessage("Rencana belum dapat dimuat. Pastikan sesi kelas sudah dimulai, lalu coba lagi.", "error");
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (saving) return;
  if (!currentStudent || !currentSessionId || !auth.currentUser?.uid) {
    showMessage("Silakan masuk sebagai siswa dan bergabung dengan sesi kelas terlebih dahulu.", "error");
    return;
  }

  const materials = checkedValues("planMaterial");
  const goals = checkedValues("planGoal");
  const strategies = checkedValues("planStrategy");
  const confidence = form.querySelector('input[name="planConfidence"]:checked')?.value || "";
  const targetAt = targetInput.value ? new Date(targetInput.value) : null;

  if (!materials.length) return showMessage("Pilih minimal satu materi yang ingin kamu pelajari.", "error");
  if (!goals.length) return showMessage("Pilih minimal satu tujuan belajar.", "error");
  if (!strategies.length) return showMessage("Pilih minimal satu cara belajar.", "error");
  if (!targetAt || Number.isNaN(targetAt.getTime()) || targetAt.getTime() <= Date.now()) {
    return showMessage("Pilih target waktu yang masih akan datang.", "error");
  }
  if (!confidence) return showMessage("Pilih tingkat keyakinan awalmu.", "error");

  setBusy(true);
  showMessage("Sedang menyimpan rencana belajarmu...");
  try {
    const planRef = doc(db, "classSessions", currentSessionId, "learningPlans", currentStudent.uid);
    const existing = await getDoc(planRef);
    await setDoc(planRef, {
      studentUid: currentStudent.uid,
      sessionId: currentSessionId,
      studentName: currentStudent.nickname || currentStudent.name || "Siswa",
      studentClass: currentStudent.studentClass || "",
      materials,
      goals,
      strategies,
      targetAt: targetAt.toISOString(),
      confidence,
      status: "planned",
      updatedAt: serverTimestamp(),
      ...(existing.exists() ? {} : { createdAt: serverTimestamp() })
    }, { merge: true });

    showSavedPlan({ materials, goals, strategies, targetAt: targetAt.toISOString(), confidence });
    form.hidden = true;
    showMessage("Hebat! Rencana belajarmu berhasil disimpan untuk sesi ini.", "success");
  } catch (error) {
    console.error("[Rencana Belajarku] Gagal menyimpan:", error);
    showMessage(error?.code === "permission-denied"
      ? "Rencana belum dapat disimpan. Pastikan guru sudah memulai sesi dan kamu sudah bergabung ke kelas aktif."
      : "Rencana belum berhasil disimpan. Periksa koneksi internet lalu coba kembali.", "error");
  } finally {
    setBusy(false);
  }
});

if (configured && auth && db) {
  onAuthStateChanged(auth, user => {
    loadStudentPlan(user).catch(error => {
      console.error("[Rencana Belajarku] Gagal menyiapkan tampilan:", error);
      section.hidden = true;
    });
  });
} else {
  section.hidden = true;
}
