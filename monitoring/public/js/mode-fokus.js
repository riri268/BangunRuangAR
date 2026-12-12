import { auth, db, configured } from "./firebase-client.js";
import { randomCode, randomPin, randomSalt, pinProof } from "./spark-session.js";
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
  onSnapshot,
  orderBy,
  limit,
  runTransaction,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Penanda untuk memastikan browser memuat revisi alur PIN kelas otomatis.
console.info("[BangunRuangAR] BR_SPARK_CLASS_PIN_VERSION=2026-12-12-r3");

const $ = (id) => document.getElementById(id);
let currentUser = null,
  currentRole = null;
let joinedSession = null;
let latestCredential = null;
let stopSessionsWatch = null,
  stopReportsWatch = null,
  stopStudentsWatch = null;
let stopParticipantsWatch = null,
  stopActivityWatch = null;
let selectedMonitorSession = null;
let latestReports = [];
let visibleReports = [];
let bulkCredentials = [];

function message(text, type = "info") {
  const el = $("message");
  if (!el) return;

  // Notifikasi tetap tampil sampai pengguna menutupnya secara manual.
  el.replaceChildren();
  const textNode = document.createElement("span");
  textNode.className = "message-text";
  textNode.textContent = text;

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "message-close";
  closeButton.setAttribute("aria-label", "Tutup notifikasi");
  closeButton.title = "Tutup";
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => el.classList.remove("show"));

  el.append(textNode, closeButton);
  el.dataset.type = type;
  el.classList.add("show");
}
function friendlyError(error) {
  const code = error?.code || "";
  const raw = error?.message || "";
  if (
    code.includes("permission-denied") ||
    raw.includes("Missing or insufficient permissions")
  ) {
    return 'Akses ditolak. Pastikan akun sudah memiliki dokumen users/{UID} dengan role "teacher" dan active: true.';
  }
  if (code.includes("unauthenticated"))
    return "Sesi login tidak valid. Silakan masuk kembali.";
  if (code.includes("unavailable"))
    return "Layanan Firebase belum tersedia. Periksa koneksi internet.";
  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found")
  )
    return "Email atau password guru tidak sesuai.";
  if (code.includes("resource-exhausted"))
    return (
      raw.replace(/^FirebaseError:\s*/, "") ||
      "Terlalu banyak percobaan. Coba beberapa saat lagi."
    );
  return (
    raw.replace(/^FirebaseError:\s*/, "") ||
    "Terjadi kesalahan. Silakan coba kembali."
  );
}
function setBusy(button, busy, busyText = "Memproses...") {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.textContent = busyText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.originalText || button.textContent;
    button.disabled = false;
  }
}
function activateTab(panelId) {
  document
    .querySelectorAll(".tab")
    .forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.panel === panelId),
    );
  document
    .querySelectorAll(".panel")
    .forEach((panel) => panel.classList.toggle("active", panel.id === panelId));
}
document
  .querySelectorAll(".tab")
  .forEach((btn) =>
    btn.addEventListener("click", () => activateTab(btn.dataset.panel)),
  );

function stopMonitorDetailWatches() {
  if (stopParticipantsWatch) stopParticipantsWatch();
  if (stopActivityWatch) stopActivityWatch();
  stopParticipantsWatch = null;
  stopActivityWatch = null;
}
function activityLabel(event, payload = {}) {
  const title = payload.title || payload.material || payload.activityName || "";
  const labels = {
    material_opened: "Membuka materi",
    video_opened: "Menonton video",
    exploration_opened: "Melakukan eksplorasi 3D",
    practice_completed: "Menyelesaikan latihan soal",
    quiz_completed: "Menyelesaikan kuis",
    game_completed: "Menyelesaikan misi Games",
    reflection_saved: "Menyimpan refleksi",
    page_visible: "Kembali ke halaman belajar",
    page_hidden: "Meninggalkan tab belajar",
    activity: "Melakukan aktivitas belajar",
  };
  const label = labels[event] || "Aktivitas belajar";
  return title ? `${label}: ${title}` : label;
}
function participantIsOnline(participant) {
  const stamp = participant.lastHeartbeat?.toMillis
    ? participant.lastHeartbeat.toMillis()
    : 0;
  return (
    participant.status === "active" && stamp > 0 && Date.now() - stamp < 90000
  );
}
function renderMonitorActivity(participants, logs) {
  const host = $("monitorActivityList");
  if (!host) return;
  const byStudent = new Map();
  logs
    .filter((log) => log.event !== "heartbeat")
    .forEach((log) => {
      const id = log.studentId || "unknown";
      const previous = byStudent.get(id) || {
        count: 0,
        last: null,
        events: {},
      };
      previous.count += 1;
      previous.events[log.event || "activity"] =
        (previous.events[log.event || "activity"] || 0) + 1;
      const millis = log.at?.toMillis ? log.at.toMillis() : 0;
      if (!previous.last || millis > previous.last.millis)
        previous.last = {
          millis,
          event: log.event || "activity",
          payload: log.payload || {},
        };
      byStudent.set(id, previous);
    });
  const participantCount = participants.length;
  const activeCount = participants.filter(participantIsOnline).length;
  $("monitorParticipantCount").textContent = String(participantCount);
  $("monitorEventCount").textContent = String(logs.length);
  if (!participants.length) {
    host.innerHTML =
      '<p class="empty-state">Belum ada siswa yang bergabung pada sesi ini.</p>';
    return;
  }
  host.replaceChildren();
  participants.forEach((p) => {
    const stat = byStudent.get(p.studentId) || { count: 0, last: null };
    const row = document.createElement("article");
    row.className = "monitor-activity-row";
    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = p.name || "Siswa";
    const meta = document.createElement("small");
    const lastText = stat.last
      ? `${activityLabel(stat.last.event, stat.last.payload)} · ${new Date(stat.last.millis).toLocaleString("id-ID")}`
      : "Belum ada aktivitas materi/penilaian yang tercatat";
    meta.textContent = `${p.studentClass || "-"} · ${stat.count} aktivitas · Terakhir: ${lastText}`;
    details.append(name, meta);
    const status = document.createElement("span");
    status.className = "monitor-status";
    status.textContent = participantIsOnline(p)
      ? "Online"
      : p.status === "left"
        ? "Keluar"
        : "Tidak aktif";
    status.classList.toggle("is-offline", !participantIsOnline(p));
    row.append(details, status);
    host.append(row);
  });
}
function watchMonitorSession(sessionId, sessionData) {
  stopMonitorDetailWatches();
  selectedMonitorSession = sessionId;
  $("monitorSelectedSession").textContent =
    `${sessionData.className || "Kelas"} · ${sessionData.lessonName || "Materi"} · ${sessionData.status || "—"}`;
  $("monitorActivityList").innerHTML =
    '<p class="empty-state">Memuat aktivitas sesi...</p>';
  const participantsRef = collection(
    db,
    "classSessions",
    sessionId,
    "participants",
  );
  const logsRef = collection(db, "classSessions", sessionId, "activityLogs");
  let participants = [],
    logs = [];
  const render = () => renderMonitorActivity(participants, logs);
  stopParticipantsWatch = onSnapshot(
    participantsRef,
    (snap) => {
      participants = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    },
    (error) => {
      $("monitorActivityList").textContent =
        "Peserta tidak dapat dimuat: " + friendlyError(error);
    },
  );
  stopActivityWatch = onSnapshot(
    query(logsRef, orderBy("at", "desc"), limit(200)),
    (snap) => {
      logs = snap.docs.map((d) => d.data());
      render();
    },
    (error) => {
      $("monitorActivityList").textContent =
        "Aktivitas tidak dapat dimuat: " + friendlyError(error);
    },
  );
}
function restoreSessionControls(session) {
  if (!session || !session.id) return;
  const previouslySelectedSession = joinedSession;
  joinedSession = session.id;
  const createdPanel = $("sessionCreated");
  if (createdPanel) createdPanel.hidden = false;
  if ($("sessionCode")) $("sessionCode").textContent = session.code || "—";
  const currentPin = $("sessionPin")?.textContent || "";
  // PIN tidak disimpan di Firestore. Pertahankan hanya bila masih tersedia
  // dari sesi yang baru dibuat pada tab ini; setelah refresh tampilkan status aman.
  if ($("sessionPin") && (previouslySelectedSession !== session.id || !/^\d{6}$/.test(currentPin))) {
    $("sessionPin").textContent = "••••••";
  }
  if ($("sessionMeta")) {
    $("sessionMeta").textContent =
      `${session.className || "Kelas"} · ${session.lessonName || "Materi"} · ${session.durationMinutes || "—"} menit · ${session.status || "—"}`;
  }
  if ($("startSession")) $("startSession").hidden = session.status !== "created";
  if ($("endSession")) $("endSession").hidden = session.status !== "active";
  if ($("createSession")) $("createSession").textContent = "Buat sesi baru →";
}

function loadTeacherMonitoring() {
  if (!db || !currentUser || currentRole !== "teacher") return;
  if (stopSessionsWatch) stopSessionsWatch();
  $("monitorSessionList").innerHTML =
    '<p class="empty-state">Memuat sesi pembelajaran...</p>';
  const sessionsQuery = query(
    collection(db, "classSessions"),
    where("teacherUid", "==", currentUser.uid),
  );
  stopSessionsWatch = onSnapshot(
    sessionsQuery,
    (snap) => {
      const sessions = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort(
          (a, b) =>
            (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0),
        );
      $("monitorActiveCount").textContent = String(
        sessions.filter((s) => s.status === "active").length,
      );
      if (!sessions.length) {
        $("monitorSessionList").innerHTML =
          '<p class="empty-state">Belum ada sesi. Buat sesi belajar terlebih dahulu.</p>';
        $("monitorParticipantCount").textContent = "0";
        $("monitorEventCount").textContent = "0";
        stopMonitorDetailWatches();
        selectedMonitorSession = null;
        return;
      }
      const host = $("monitorSessionList");
      host.replaceChildren();
      sessions.forEach((session) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className =
          "monitor-session-button" +
          (session.id === selectedMonitorSession ? " selected" : "");
        const title = document.createElement("strong");
        title.textContent = `${session.className || "Kelas"} · ${session.lessonName || "Materi"}`;
        const meta = document.createElement("small");
        meta.textContent = `${session.code || "-"} · ${session.durationMinutes || "-"} menit · ${session.status || "—"}`;
        button.append(title, meta);
        button.addEventListener("click", () => {
          host
            .querySelectorAll(".monitor-session-button")
            .forEach((el) => el.classList.remove("selected"));
          button.classList.add("selected");
          restoreSessionControls(session);
          watchMonitorSession(session.id, session);
          activateTab("sessionsPanel");
          message(
            session.status === "active"
              ? "Sesi aktif dipilih. Guru dapat melanjutkan pemantauan atau mengakhiri sesi."
              : session.status === "created"
                ? "Sesi yang belum dimulai dipilih. Guru dapat memulai sesi ini."
                : "Riwayat sesi dipilih. Data aktivitas tetap dapat dilihat.",
            "info",
          );
        });
        host.append(button);
      });
      const selected =
        sessions.find((s) => s.id === selectedMonitorSession) || sessions[0];
      const selectedButton = [...host.children].find(
        (_, i) => sessions[i]?.id === selected.id,
      );
      selectedButton?.classList.add("selected");
      restoreSessionControls(selected);
      if (selected.id !== selectedMonitorSession)
        watchMonitorSession(selected.id, selected);
    },
    (error) => {
      $("monitorSessionList").textContent =
        "Sesi tidak dapat dimuat: " + friendlyError(error);
    },
  );
}
function formatReportTime(stamp) {
  if (!stamp) return 'Waktu belum tersedia';
  const date = typeof stamp.toDate === 'function'
    ? stamp.toDate()
    : stamp instanceof Date
      ? stamp
      : typeof stamp === 'number'
        ? new Date(stamp)
        : null;
  return date && !Number.isNaN(date.getTime())
    ? date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Waktu belum tersedia';
}

function reportActivityName(event, payload = {}) {
  const known = activityLabel(event, payload);
  if (known !== 'Aktivitas belajar') return known;
  return payload.activityName || payload.title || event || 'Aktivitas belajar';
}

function renderClassAnalytics(reports) {
  const categories = [
    ['material_opened', 'Materi dibuka'],
    ['video_opened', 'Video'],
    ['exploration_opened', 'Eksplorasi 3D'],
    ['practice_completed', 'Latihan selesai'],
    ['quiz_completed', 'Kuis selesai'],
    ['game_completed', 'Misi games'],
  ];
  const students = new Map();
  const classes = new Map();
  const categoryTotals = Object.fromEntries(categories.map(([key]) => [key, 0]));

  reports.forEach((report) => {
    const studentId = report.studentId || `${report.studentName || 'Siswa'}-${report.studentClass || ''}`;
    const className = report.studentClass || 'Kelas belum diisi';
    if (!students.has(studentId)) {
      students.set(studentId, {
        id: studentId,
        name: report.studentName || 'Siswa',
        className,
        totalEvents: 0,
      });
    }
    const student = students.get(studentId);
    student.totalEvents += Number(report.totalEvents) || 0;

    if (!classes.has(className)) {
      classes.set(className, { name: className, students: new Set(), activeStudents: new Set(), totalEvents: 0 });
    }
    const classSummary = classes.get(className);
    classSummary.students.add(studentId);
    classSummary.totalEvents += Number(report.totalEvents) || 0;
    if ((Number(report.totalEvents) || 0) > 0) classSummary.activeStudents.add(studentId);

    categories.forEach(([key]) => {
      categoryTotals[key] += Number(report.activitySummary?.[key]) || 0;
    });
  });

  const studentList = [...students.values()];
  const active = studentList.filter((student) => student.totalEvents > 0);
  const inactive = studentList.filter((student) => student.totalEvents === 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const totalEvents = studentList.reduce((sum, student) => sum + student.totalEvents, 0);
  const average = studentList.length ? totalEvents / studentList.length : 0;

  const setText = (id, value) => { const node = $(id); if (node) node.textContent = String(value); };
  setText('analyticsActiveStudents', active.length);
  setText('analyticsInactiveStudents', inactive.length);
  setText('analyticsAverageActivities', average.toLocaleString('id-ID', { maximumFractionDigits: 1 }));
  setText('analyticsActiveHint', `Dari ${studentList.length} siswa tercatat`);

  const barsHost = $('analyticsCategoryBars');
  if (barsHost) {
    barsHost.replaceChildren();
    const maxValue = Math.max(1, ...Object.values(categoryTotals));
    categories.forEach(([key, label], index) => {
      const line = document.createElement('div');
      line.className = 'analytics-bar-row';
      const top = document.createElement('div');
      top.className = 'analytics-bar-label';
      const name = document.createElement('span'); name.textContent = label;
      const value = document.createElement('strong'); value.textContent = String(categoryTotals[key]);
      top.append(name, value);
      const track = document.createElement('div'); track.className = 'analytics-bar-track';
      const fill = document.createElement('span');
      fill.className = `analytics-bar-fill analytics-bar-color-${index + 1}`;
      fill.style.width = `${(categoryTotals[key] / maxValue) * 100}%`;
      track.append(fill); line.append(top, track); barsHost.append(line);
    });
    if (!studentList.length) barsHost.innerHTML = '<p class="empty-state">Belum ada data aktivitas.</p>';
  }

  const classHost = $('analyticsClassBreakdown');
  if (classHost) {
    classHost.replaceChildren();
    const sortedClasses = [...classes.values()].sort((a, b) => a.name.localeCompare(b.name, 'id'));
    sortedClasses.forEach((item) => {
      const row = document.createElement('div'); row.className = 'analytics-class-row';
      const name = document.createElement('strong'); name.textContent = item.name;
      const detail = document.createElement('span');
      detail.textContent = `${item.students.size} siswa · ${item.activeStudents.size} aktif · ${item.totalEvents} aktivitas`;
      row.append(name, detail); classHost.append(row);
    });
    if (!sortedClasses.length) classHost.innerHTML = '<p class="empty-state">Belum ada data kelas.</p>';
  }

  const inactiveHost = $('analyticsInactiveList');
  if (inactiveHost) {
    inactiveHost.replaceChildren();
    inactive.forEach((student) => {
      const row = document.createElement('div'); row.className = 'analytics-inactive-item';
      const name = document.createElement('strong'); name.textContent = student.name;
      const meta = document.createElement('small'); meta.textContent = student.className;
      row.append(name, meta); inactiveHost.append(row);
    });
    if (!inactive.length) {
      const empty = document.createElement('p'); empty.className = 'empty-state';
      empty.textContent = studentList.length ? 'Bagus! Semua siswa pada data yang ditampilkan memiliki setidaknya satu catatan aktivitas.' : 'Belum ada data siswa.';
      inactiveHost.append(empty);
    }
  }
}

function renderTeacherReports() {
  const host = $('reportList');
  if (!host) return;
  const sessionFilter = $('reportSessionFilter')?.value || 'all';
  const searchTerm = ($('reportSearch')?.value || '').trim().toLocaleLowerCase('id-ID');
  const filtered = latestReports.filter((report) => {
    const sessionMatch = sessionFilter === 'all' || report.sessionId === sessionFilter;
    const haystack = `${report.studentName || ''} ${report.studentClass || ''} ${report.lessonName || ''} ${report.sessionCode || ''}`.toLocaleLowerCase('id-ID');
    return sessionMatch && (!searchTerm || haystack.includes(searchTerm));
  });
  visibleReports = filtered;
  renderClassAnalytics(filtered);
  const uniqueSessions = new Set(filtered.map((report) => report.sessionId));
  const totalActivities = filtered.reduce((sum, report) => sum + (Number(report.totalEvents) || 0), 0);
  const totalPoints = filtered.reduce((sum, report) => sum + (Number(report.totalPoints) || 0), 0);
  $('reportStudentCount').textContent = String(new Set(filtered.map((report) => report.studentId)).size);
  $('reportSessionCount').textContent = String(uniqueSessions.size);
  $('reportActivityCount').textContent = String(totalActivities);
  $('reportPointsCount').textContent = String(totalPoints);
  $('reportResultInfo').textContent = `Menampilkan ${filtered.length} dari ${latestReports.length} catatan siswa.`;
  host.replaceChildren();
  if (!latestReports.length) {
    host.innerHTML = '<p class="empty-state">Belum ada peserta atau aktivitas pada sesi. Rekap akan terisi setelah siswa masuk dan mengikuti pembelajaran.</p>';
    return;
  }
  if (!filtered.length) {
    host.innerHTML = '<p class="empty-state">Tidak ada data yang cocok. Coba ganti kata pencarian atau pilih sesi lainnya.</p>';
    return;
  }

  filtered.forEach((report) => {
    const row = document.createElement('article');
    row.className = 'report-row report-row-expanded';
    const details = document.createElement('div');
    details.className = 'report-student-main';
    const title = document.createElement('strong');
    title.textContent = report.studentName || 'Siswa';
    const meta = document.createElement('small');
    meta.textContent = `${report.studentClass || 'Kelas belum diisi'} · ${report.sessionCode || 'Tanpa kode'} · ${report.lessonName || 'Materi'}`;
    const detail = document.createElement('small');
    detail.className = 'report-row-detail';
    detail.textContent = `${report.totalEvents || 0} aktivitas tercatat · ${report.totalPoints || 0} poin`;
    details.append(title, meta, detail);

    const state = document.createElement('span');
    state.className = 'monitor-status';
    state.textContent = report.totalEvents ? 'Ada aktivitas' : 'Belum beraktivitas';
    if (!report.totalEvents) state.classList.add('report-status-pending');

    const disclosure = document.createElement('details');
    disclosure.className = 'report-student-details';
    const summary = document.createElement('summary');
    summary.textContent = 'Lihat rincian belajar';
    disclosure.append(summary);

    const counts = document.createElement('div');
    counts.className = 'report-progress-grid';
    const categories = [
      ['material_opened', 'Materi dibuka'],
      ['video_opened', 'Video'],
      ['exploration_opened', 'Eksplorasi 3D'],
      ['practice_completed', 'Latihan selesai'],
      ['quiz_completed', 'Kuis selesai'],
      ['game_completed', 'Misi games'],
    ];
    categories.forEach(([key, label]) => {
      const item = document.createElement('div');
      item.className = 'report-progress-item';
      const value = document.createElement('strong');
      value.textContent = String(report.activitySummary?.[key] || 0);
      const caption = document.createElement('small');
      caption.textContent = label;
      item.append(value, caption);
      counts.append(item);
    });
    disclosure.append(counts);

    const timelineTitle = document.createElement('h4');
    timelineTitle.className = 'report-timeline-title';
    timelineTitle.textContent = 'Riwayat aktivitas';
    disclosure.append(timelineTitle);
    const timeline = document.createElement('ol');
    timeline.className = 'report-timeline';
    const activityDetails = [...(report.activityDetails || [])].sort((a, b) => {
      const aTime = a.at?.toMillis ? a.at.toMillis() : 0;
      const bTime = b.at?.toMillis ? b.at.toMillis() : 0;
      return bTime - aTime;
    });
    if (!activityDetails.length) {
      const empty = document.createElement('li');
      empty.className = 'report-timeline-empty';
      empty.textContent = 'Belum ada aktivitas materi, video, latihan, kuis, atau games yang tercatat pada sesi ini.';
      timeline.append(empty);
    } else {
      activityDetails.forEach((activity) => {
        const item = document.createElement('li');
        const heading = document.createElement('strong');
        heading.textContent = reportActivityName(activity.event, activity.payload || {});
        const time = document.createElement('small');
        time.textContent = formatReportTime(activity.at);
        item.append(heading, time);
        const payload = activity.payload || {};
        const scoreText = payload.score !== undefined
          ? `Nilai: ${payload.score}${payload.total !== undefined ? ` dari ${payload.total}` : ''}`
          : payload.points !== undefined ? `Poin: ${payload.points}` : '';
        const pageText = payload.page ? `Bagian: ${payload.page}` : '';
        const extra = [scoreText, pageText].filter(Boolean).join(' · ');
        if (extra) {
          const note = document.createElement('small');
          note.className = 'report-timeline-note';
          note.textContent = extra;
          item.append(note);
        }
        timeline.append(item);
      });
    }
    disclosure.append(timeline);
    details.append(disclosure);
    row.append(details, state);
    host.append(row);
  });
}

async function loadTeacherReports() {
  if (!db || !currentUser || currentRole !== "teacher") return;
  if (stopReportsWatch) stopReportsWatch();
  const host = $("reportList");
  host.innerHTML = '<p class="empty-state">Menyusun rekap aktivitas dari Firestore...</p>';
  try {
    const sessionsSnap = await getDocs(query(collection(db, "classSessions"), where("teacherUid", "==", currentUser.uid)));
    const reports = [];
    const sessionOptions = [];
    for (const sessionDoc of sessionsSnap.docs) {
      const session = sessionDoc.data();
      sessionOptions.push({ id: sessionDoc.id, label: `${session.className || "Kelas"} · ${session.lessonName || "Materi"} · ${session.code || "Tanpa kode"}` });
      const [participantsSnap, logsSnap] = await Promise.all([
        getDocs(collection(db, "classSessions", sessionDoc.id, "participants")),
        getDocs(collection(db, "classSessions", sessionDoc.id, "activityLogs"))
      ]);
      const byStudent = new Map();
      for (const participantDoc of participantsSnap.docs) {
        const participant = participantDoc.data();
        const studentSnap = await getDoc(doc(db, "students", participantDoc.id));
        const studentProfile = studentSnap.exists() ? studentSnap.data() : {};
        byStudent.set(participantDoc.id, {
          studentId: participantDoc.id,
          studentName: participant.name || studentProfile.name || "Siswa",
          studentClass: participant.studentClass || studentProfile.studentClass || session.className || "",
          school: studentProfile.school || "",
          sessionId: sessionDoc.id,
          sessionCode: session.code || "",
          lessonName: session.lessonName || "",
          status: participant.status || "belum bergabung",
          activitySummary: {},
          activityDetails: [],
          totalEvents: 0,
          totalPoints: 0
        });
      }
      for (const logDoc of logsSnap.docs) {
        const log = logDoc.data();
        const report = byStudent.get(log.studentId);
        if (!report) continue;
        const event = log.event || "activity";
        report.activitySummary[event] = (report.activitySummary[event] || 0) + 1;
        report.activityDetails.push({
          event,
          payload: log.payload || {},
          at: log.at || null,
        });
        report.totalEvents += 1;
        const points = Number(log.payload?.points ?? log.payload?.score ?? 0);
        if (Number.isFinite(points)) report.totalPoints += points;
      }
      for (const report of byStudent.values()) reports.push(report);
    }
    latestReports = reports.sort((a, b) => a.studentName.localeCompare(b.studentName, "id"));
    const select = $("reportSessionFilter");
    if (select) {
      const previous = select.value || "all";
      select.replaceChildren();
      const allOption = document.createElement("option");
      allOption.value = "all";
      allOption.textContent = "Semua sesi";
      select.append(allOption);
      sessionOptions.sort((a, b) => b.label.localeCompare(a.label, "id")).forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.label;
        select.append(option);
      });
      select.value = [...select.options].some((option) => option.value === previous) ? previous : "all";
    }
    renderTeacherReports();
  } catch (error) {
    latestReports = [];
    visibleReports = [];
    host.textContent = "Rekap tidak dapat dimuat: " + friendlyError(error);
  }
}

if (configured && auth && db) {
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (!user) {
      [stopSessionsWatch, stopReportsWatch, stopStudentsWatch].forEach((stop) => {
        if (stop) stop();
      });
      stopSessionsWatch = stopReportsWatch = stopStudentsWatch = null;
      stopMonitorDetailWatches();
      currentRole = null;
      $("teacherControls").hidden = true;
      $("teacherWelcome").hidden = true;
      $("teacherLogin").hidden = false;
      $("teacherLogout").hidden = true;
      return;
    }
    try {
      // Siswa pada paket Spark memakai Firebase Anonymous Authentication.
      if (user.isAnonymous) {
        currentRole = "student";
        $("teacherControls").hidden = true;
        $("teacherLogin").hidden = false;
        $("teacherLogout").hidden = true;
        $("teacherWelcome").hidden = false;
        $("teacherWelcome").textContent = "Sesi siswa sedang aktif. Masuk dengan akun guru untuk membuka Kendali Guru.";
        return;
      }
      // Kendali guru hanya dibuka setelah dokumen peran guru diverifikasi.
      const roleSnap = await getDoc(doc(db, "users", user.uid));
      const profile = roleSnap.exists() ? roleSnap.data() : null;
      if (profile?.role === "teacher" && profile.active === true) {
        currentRole = "teacher";
        $("teacherControls").hidden = false;
        $("teacherLogin").hidden = true;
        $("teacherLogout").hidden = false;
        $("teacherWelcome").hidden = false;
        $("teacherWelcome").textContent =
          `Berhasil masuk sebagai ${profile.name || user.displayName || user.email}.`;
        await loadStudents();
        loadTeacherMonitoring();
        loadTeacherReports();
      } else if (user.isAnonymous) {
        currentRole = "anonymous";
      } else {
        currentRole = profile?.role || "unassigned";
        $("teacherControls").hidden = true;
        $("teacherLogin").hidden = false;
        message(
          "Akun berhasil diautentikasi, tetapi belum diberi peran guru. Administrator perlu mengaktifkan peran guru di Firestore.",
          "warning",
        );
      }
    } catch (error) {
      currentRole = "unknown";
      $("teacherControls").hidden = true;
      message(
        "Tidak dapat memeriksa peran akun: " + friendlyError(error),
        "error",
      );
    }
  });
} else {
  message(
    "Firebase belum dikonfigurasi atau layanan Firebase belum siap. Periksa monitoring/public/js/firebase-client.js.",
    "error",
  );
}

$("teacherLogin").addEventListener("click", async () => {
  if (!configured)
    return message("Lengkapi konfigurasi Firebase terlebih dahulu.", "error");
  const email = $("teacherEmail").value.trim();
  const password = $("teacherPassword").value;
  if (!email || !password)
    return message("Isi email dan password guru.", "warning");
  const button = $("teacherLogin");
  setBusy(button, true, "Memeriksa akun...");
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const roleSnap = await getDoc(doc(db, "users", credential.user.uid));
    if (
      !roleSnap.exists() ||
      roleSnap.data().role !== "teacher" ||
      roleSnap.data().active !== true
    ) {
      await signOut(auth);
      return message(
        "Email/password benar, tetapi peran guru belum diaktifkan. Buat dokumen users/" +
          credential.user.uid +
          " melalui Admin SDK atau Firebase Console.",
        "warning",
      );
    }
    message("Login guru berhasil. Selamat datang!", "success");
  } catch (error) {
    message("Login gagal: " + friendlyError(error), "error");
  } finally {
    setBusy(button, false);
  }
});
$("teacherLogout").addEventListener("click", async () => {
  await signOut(auth);
  [stopSessionsWatch, stopReportsWatch, stopStudentsWatch].forEach((stop) => {
    if (stop) stop();
  });
  stopSessionsWatch = stopReportsWatch = stopStudentsWatch = null;
  stopMonitorDetailWatches();
  message("Kamu sudah keluar dari akun guru.");
});

async function createOneStudent() {
  throw new Error("Pada Firebase Spark, akun siswa dibuat otomatis ketika siswa masuk menggunakan Kode Sesi dan PIN Kelas. Gunakan fitur Buat Sesi Belajar; pembuatan akun satu per satu melalui Cloud Functions tidak digunakan.");
}
function showCredential(data) {
  latestCredential = data;
  $("credentialName").textContent = `${data.name} · ${data.studentClass}`;
  $("credentialCode").textContent = data.code;
  $("credentialPin").textContent = data.pin;
  $("createdCredential").hidden = false;
}
$("createStudent").addEventListener("click", async () => {
  message("Akun siswa sekarang dibuat otomatis saat siswa masuk menggunakan Kode Sesi dan PIN Kelas. Tidak perlu memasukkan nama satu per satu.", "info");
});

$("copyCredential").addEventListener("click", async () => {
  if (!latestCredential) return;
  const text = `Nama: ${latestCredential.name}\nKelas: ${latestCredential.studentClass}\nKode siswa: ${latestCredential.code}\nPIN awal: ${latestCredential.pin}`;
  try {
    await navigator.clipboard.writeText(text);
    message("Informasi akun berhasil disalin.", "success");
  } catch {
    message(
      "Browser tidak mengizinkan salin otomatis. Silakan salin kode dan PIN yang tampil.",
      "warning",
    );
  }
});

$("studentFile").addEventListener("change", () => {
  const file = $("studentFile").files?.[0];
  $("fileName").textContent = file ? file.name : "Belum ada file dipilih.";
});
$("downloadRosterTemplate")?.addEventListener("click", () => {
  if (!window.XLSX) return message("Library Excel belum termuat. Periksa koneksi internet.", "error");
  const headers = ["No", "Nama Lengkap", "Kelas", "Sekolah"];
  const ws = XLSX.utils.aoa_to_sheet([headers, [1, "", "", ""]]);
  ws['!cols'] = [{ wch: 8 }, { wch: 28 }, { wch: 16 }, { wch: 28 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Daftar Siswa");
  XLSX.writeFile(wb, "Template_Daftar_Siswa_BangunRuangAR.xlsx");
  message("Template daftar siswa berhasil diunduh. Template ini untuk data roster, bukan membuat akun atau PIN siswa.", "success");
});

$("downloadTemplate").addEventListener("click", () => {
  if (!window.XLSX) return message("Library Excel belum termuat. Periksa koneksi internet.", "error");
  const headers = ["No", "Nama Siswa", "Nama Panggilan", "Kelas", "Sekolah", "Kode Sesi", "Materi", "Jumlah Aktivitas", "Materi Dibuka", "Video Ditonton", "Eksplorasi 3D", "Latihan Selesai", "Kuis Selesai", "Misi Games", "Poin", "Catatan Guru"];
  const ws = XLSX.utils.aoa_to_sheet([headers, [1, "", "", "", "", "", "", 0, 0, 0, 0, 0, 0, 0, 0, ""]]);
  ws['!cols'] = headers.map((_, i) => ({ wch: i === 1 ? 24 : i === 15 ? 28 : 16 }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Rekap Belajar");
  XLSX.writeFile(wb, "Template_Rekap_Belajar_BangunRuangAR.xlsx");
  message("Template rekap belajar berhasil diunduh.", "success");
});
if ($("importStudents")) {
  $("importStudents").addEventListener("click", () => {
    message("Impor Excel untuk membuat akun individual tidak digunakan pada paket Spark. Daftar siswa akan terisi otomatis ketika siswa masuk menggunakan Kode Sesi dan PIN Kelas. Template Excel di bagian Laporan digunakan untuk rekap hasil belajar.", "info");
  });
}

function loadStudents() {
  if (!currentUser || currentRole !== "teacher") return;
  const list = $("studentList");
  list.innerHTML = '<p class="empty-state">Memuat daftar siswa...</p>';
  if (stopStudentsWatch) stopStudentsWatch();
  const q = query(collection(db, "students"), where("teacherUid", "==", currentUser.uid));
  stopStudentsWatch = onSnapshot(q, snap => {
    const students = snap.docs
      .map(studentDoc => ({ id: studentDoc.id, ...studentDoc.data() }))
      .filter(student => student.profileComplete === true)
      .sort((a, b) => (a.name || "").localeCompare(b.name || "", "id"));
    if (!students.length) {
      list.innerHTML = '<p class="empty-state">Belum ada siswa yang masuk. Nama siswa akan muncul otomatis setelah mereka menggunakan PIN kelas dan menyimpan profil.</p>';
      return;
    }
    list.replaceChildren();
    students.forEach(student => {
      const row = document.createElement("div"); row.className = "student-row";
      const info = document.createElement("div");
      const name = document.createElement("strong"); name.textContent = student.name || "Siswa";
      const meta = document.createElement("small");
      meta.textContent = `${student.nickname || "-"} · ${student.studentClass || "-"} · ${student.school || "Sekolah belum diisi"}`;
      info.append(name, meta); row.append(info); list.append(row);
    });
  }, error => {
    list.innerHTML = '<p class="empty-state">Daftar siswa tidak dapat dimuat: ' + friendlyError(error) + '</p>';
  });
}
$("refreshStudents").addEventListener("click", loadStudents);
$("refreshMonitoring")?.addEventListener("click", loadTeacherMonitoring);
$("refreshReports")?.addEventListener("click", loadTeacherReports);
$("reportSessionFilter")?.addEventListener("change", renderTeacherReports);
$("reportSearch")?.addEventListener("input", renderTeacherReports);
$("clearReportFilters")?.addEventListener("click", () => {
  if ($("reportSessionFilter")) $("reportSessionFilter").value = "all";
  if ($("reportSearch")) $("reportSearch").value = "";
  renderTeacherReports();
});
$("openSessionControls")?.addEventListener("click", () => {
  activateTab("sessionsPanel");
  document
    .querySelector(".session-preview")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("downloadCredentials").addEventListener("click", () => {
  if (!window.XLSX || !bulkCredentials.length)
    return message("Tidak ada daftar kredensial untuk diunduh.", "warning");
  const rows = [
    ["Nama", "Kelas", "Kode Siswa", "PIN Awal"],
    ...bulkCredentials.map((x) => [x.name, x.studentClass, x.code, x.pin]),
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Kredensial Siswa");
  XLSX.writeFile(wb, "Kredensial_Siswa_BangunRuangAR.xlsx");
  message(
    "Daftar kode dan PIN berhasil diunduh. Simpan dengan aman dan hapus salinan yang tidak diperlukan.",
    "success",
  );
});

$("createSession").addEventListener("click", async () => {
  if (currentRole !== "teacher") return message("Masuk sebagai guru terlebih dahulu.", "warning");
  const className = $("className").value.trim();
  const lessonName = $("lessonName").value.trim();
  const durationMinutes = Number($("duration").value);
  if (!className || !lessonName) return message("Isi kelas dan materi pembelajaran.", "warning");
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 240) return message("Durasi harus 5–240 menit.", "warning");
  const button = $("createSession");
  joinedSession = null;
  $("sessionCode").textContent = "—";
  if ($("sessionPin")) $("sessionPin").textContent = "—";
  $("sessionCreated").hidden = true;
  $("startSession").hidden = true;
  $("endSession").hidden = true;
  setBusy(button, true, "Membuat kode dan PIN kelas...");
  try {
    let created = null;
    for (let attempt = 0; attempt < 8 && !created; attempt += 1) {
      const code = randomCode();
      const pin = randomPin();
      const salt = randomSalt();
      const hash = await pinProof(salt, pin);
      const sessionRef = doc(collection(db, "classSessions"));
      const lookupRef = doc(db, "sessionCodes", code);
      const secretRef = doc(db, "sessionSecrets", sessionRef.id);
      try {
        await runTransaction(db, async transaction => {
          const existing = await transaction.get(lookupRef);
          if (existing.exists()) throw new Error("BR_CODE_COLLISION");
          transaction.set(sessionRef, {
            teacherUid: currentUser.uid,
            code,
            className,
            lessonName,
            durationMinutes,
            status: "created",
            createdAt: serverTimestamp()
          });
          transaction.set(lookupRef, {
            sessionId: sessionRef.id,
            teacherUid: currentUser.uid,
            salt,
            createdAt: serverTimestamp()
          });
          transaction.set(secretRef, {
            teacherUid: currentUser.uid,
            pinHash: hash,
            createdAt: serverTimestamp()
          });
        });
        created = { sessionId: sessionRef.id, code, pin };
      } catch (error) {
        if (error.message !== "BR_CODE_COLLISION") throw error;
      }
    }
    if (!created) throw new Error("Tidak berhasil memperoleh kode sesi unik. Silakan coba kembali.");
    joinedSession = created.sessionId;
    $("sessionCode").textContent = created.code;
    $("sessionPin").textContent = created.pin;
    $("sessionMeta").textContent = `${className} · ${lessonName} · ${durationMinutes} menit`;
    $("sessionCreated").hidden = false;
    $("startSession").hidden = false;
    $("endSession").hidden = true;
    selectedMonitorSession = created.sessionId;
    loadTeacherMonitoring();
    message("Kode Sesi dan PIN Kelas berhasil dibuat otomatis. Bagikan keduanya kepada seluruh siswa.", "success");
  } catch (error) {
    joinedSession = null;
    message("Gagal membuat sesi: " + friendlyError(error), "error");
  } finally { setBusy(button, false); }
});
$("copySessionCredentials")?.addEventListener("click", async () => {
  const code = $("sessionCode")?.textContent || "";
  const pin = $("sessionPin")?.textContent || "";
  if (!code || code === "—" || !pin || pin === "—") return message("Buat sesi terlebih dahulu.", "warning");
  try { await navigator.clipboard.writeText(`Kode sesi: ${code}\nPIN kelas: ${pin}`); message("Kode sesi dan PIN kelas berhasil disalin.", "success"); }
  catch { message("Salin kode sesi dan PIN kelas secara manual dari layar.", "warning"); }
});

$("startSession").addEventListener("click", async () => {
  if (currentRole !== "teacher") return;
  if (!joinedSession) {
    return message("Pilih sesi yang ingin dimulai pada daftar sesi pembelajaran.", "warning");
  }
  try {
    await updateDoc(doc(db, "classSessions", joinedSession), {
      status: "active",
      startedAt: serverTimestamp(),
    });
    $("startSession").hidden = true;
    $("endSession").hidden = false;
    message("Sesi pembelajaran dimulai.", "success");
  } catch (error) {
    message("Gagal memulai sesi: " + friendlyError(error), "error");
  }
});
$("endSession").addEventListener("click", async () => {
  if (!joinedSession || currentRole !== "teacher") return;
  try {
    await updateDoc(doc(db, "classSessions", joinedSession), {
      status: "ended",
      endedAt: serverTimestamp(),
    });
    $("endSession").hidden = true;
    $("startSession").hidden = true;
    await loadTeacherReports();
    message(
      "Sesi diakhiri. Data aktivitas tetap tersimpan di Firestore dan dapat direkap dari panel guru.",
      "success",
    );
  } catch (error) {
    message("Gagal mengakhiri sesi: " + friendlyError(error), "error");
  }
});

$('exportReports')?.addEventListener('click', () => {
  if (!visibleReports.length) return message('Tidak ada data laporan yang cocok untuk diunduh.', 'warning');
  if (!window.XLSX) return message('Library Excel belum termuat. Periksa koneksi internet.', 'error');
  const headers = ['Nama Siswa', 'Kelas', 'Sekolah', 'Kode Sesi', 'Materi', 'Status Aktivitas', 'Jumlah Aktivitas', 'Materi Dibuka', 'Video Ditonton', 'Eksplorasi 3D', 'Latihan Selesai', 'Kuis Selesai', 'Misi Games', 'Poin'];
  const rows = visibleReports.map(report => {
    const summary = report.activitySummary || {};
    return [report.studentName || '', report.studentClass || report.className || '', report.school || '', report.sessionCode || report.sessionId || '', report.lessonName || '', report.totalEvents ? 'Ada aktivitas' : 'Belum beraktivitas', report.totalEvents ?? 0,
      summary.material_opened || 0, summary.video_opened || 0, summary.exploration_opened || 0, summary.practice_completed || 0, summary.quiz_completed || 0, summary.game_completed || 0, report.totalPoints ?? 0];
  });
  const detailHeaders = ['Nama Siswa', 'Kelas', 'Kode Sesi', 'Materi', 'Waktu', 'Jenis Aktivitas', 'Judul/Bagian', 'Nilai', 'Total', 'Poin'];
  const detailRows = [];
  visibleReports.forEach(report => {
    (report.activityDetails || []).forEach(activity => {
      const payload = activity.payload || {};
      detailRows.push([
        report.studentName || '', report.studentClass || '', report.sessionCode || '', report.lessonName || '',
        formatReportTime(activity.at), reportActivityName(activity.event, payload),
        payload.title || payload.material || payload.activityName || payload.page || '',
        payload.score ?? '', payload.total ?? '', payload.points ?? ''
      ]);
    });
  });
  const wb = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  summarySheet['!cols'] = headers.map((_, i) => ({ wch: [0, 4].includes(i) ? 24 : 16 }));
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Ringkasan Siswa');
  const detailSheet = XLSX.utils.aoa_to_sheet([detailHeaders, ...detailRows]);
  detailSheet['!cols'] = detailHeaders.map((_, i) => ({ wch: [0, 5, 6].includes(i) ? 26 : 18 }));
  XLSX.utils.book_append_sheet(wb, detailSheet, 'Detail Aktivitas');
  XLSX.writeFile(wb, 'Laporan_Belajar_BangunRuangAR.xlsx');
  message('Laporan Excel berhasil diunduh: berisi ringkasan siswa dan detail aktivitas.', 'success');
});
