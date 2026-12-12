const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

initializeApp();
const db = getFirestore();

exports.sendSessionReports = onDocumentUpdated({
  document: 'classSessions/{sessionId}',
  region: 'asia-southeast2'
}, async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();
  if (before.status === 'ended' || after.status !== 'ended' || !after.reportRequested) return;

  const sessionId = event.params.sessionId;


  const participantsSnap = await db.collection('classSessions').doc(sessionId).collection('participants').get();
  for (const participant of participantsSnap.docs) {
    const p = participant.data();
    const reportId = `${sessionId}_${p.studentId}`;
    const reportRef = db.collection('sessionReports').doc(reportId);
    const existing = await reportRef.get();
    if (existing.exists && existing.data().status === 'sent') continue;

    const logsSnap = await db.collection('classSessions').doc(sessionId).collection('activityLogs')
      .where('studentId', '==', p.studentId).get();
    const logs = logsSnap.docs.map(d => d.data());
    const activitySummary = logs.reduce((acc, log) => {
      acc[log.event] = (acc[log.event] || 0) + 1;
      return acc;
    }, {});
    const totalPoints = logs.reduce((sum, log) => sum + Number(log.payload?.points || log.payload?.score || 0), 0);
    const baseReport = {
      sessionId, studentId: p.studentId, studentName: p.name || 'Siswa',
      studentClass: p.studentClass || after.className || '', school: p.school || '',
      teacherUid: after.teacherUid, className: after.className || '',
      lessonName: after.lessonName || '', durationMinutes: after.durationMinutes || 0,
      totalEvents: logs.length, activitySummary, totalPoints,
      status: 'ready',
      updatedAt: FieldValue.serverTimestamp()
    };
    await reportRef.set({ ...baseReport, createdAt: existing.exists ? existing.data().createdAt : FieldValue.serverTimestamp() }, { merge: true });

    // Rekap aktivitas disimpan untuk ditampilkan dan diunduh guru.
    // Pengiriman email dapat diaktifkan sebagai tahap terpisah setelah SMTP disiapkan.
  }
});

// Akun siswa: dibuat dan dikelola guru melalui callable functions.
Object.assign(exports, require('./student-auth'));
