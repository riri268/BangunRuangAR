const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const nodemailer = require('nodemailer');

initializeApp();
const db = getFirestore();
const SMTP_HOST = defineSecret('SMTP_HOST');
const SMTP_PORT = defineSecret('SMTP_PORT');
const SMTP_USER = defineSecret('SMTP_USER');
const SMTP_PASS = defineSecret('SMTP_PASS');
const MAIL_FROM = defineSecret('MAIL_FROM');

exports.sendSessionReports = onDocumentUpdated({
  document: 'classSessions/{sessionId}',
  secrets: [SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM],
  region: 'asia-southeast2'
}, async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();
  if (before.status === 'ended' || after.status !== 'ended') return;
  if (!after.reportRequested) return;

  const sessionId = event.params.sessionId;
  const recipientsSnap = await db.doc('settings/reportRecipients').get();
  if (!recipientsSnap.exists) throw new Error('settings/reportRecipients belum diatur.');
  const recipients = recipientsSnap.data();
  const to = [recipients.teacherEmail, recipients.guardianEmail].filter(Boolean);
  if (!to.length) throw new Error('Email penerima belum didaftarkan.');

  const participantsSnap = await db.collection('classSessions').doc(sessionId).collection('participants').get();
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST.value(), port: Number(SMTP_PORT.value()), secure: Number(SMTP_PORT.value()) === 465,
    auth: { user: SMTP_USER.value(), pass: SMTP_PASS.value() }
  });

  for (const participant of participantsSnap.docs) {
    const p = participant.data();
    const reportId = `${sessionId}_${p.studentId}`;
    const reportRef = db.collection('sessionReports').doc(reportId);
    const existing = await reportRef.get();
    if (existing.exists && existing.data().status === 'sent') continue;
    await reportRef.set({
      sessionId, studentId:p.studentId, studentName:p.name || 'Siswa',
      teacherUid:after.teacherUid, className:after.className || '',
      lessonName:after.lessonName || '', status:'sending',
      createdAt:FieldValue.serverTimestamp()
    }, {merge:true});
    const logsSnap = await db.collection('classSessions').doc(sessionId).collection('activityLogs').where('studentId','==',p.studentId).get();
    const logs = logsSnap.docs.map(d=>d.data());
    const activitySummary = logs.reduce((acc,log)=>{acc[log.event]=(acc[log.event]||0)+1;return acc;},{});
    const subject = `Laporan sesi BangunRuangAR - ${p.name || 'Siswa'}`;
    const text = [
      'Laporan aktivitas sesi BangunRuangAR',
      `Nama siswa: ${p.name || '-'}`,
      `Kelas: ${p.studentClass || '-'}`,
      `Kelas pembelajaran: ${after.className || '-'}`,
      `Materi: ${after.lessonName || '-'}`,
      `Durasi sesi yang direncanakan: ${after.durationMinutes || '-'} menit`,
      `Jumlah catatan aktivitas: ${logs.length}`,
      `Ringkasan catatan: ${JSON.stringify(activitySummary)}`,
      '',
      'Catatan: status halaman tersembunyi bukan bukti bahwa siswa membuka aplikasi tertentu.'
    ].join('\n');
    try {
      await transporter.sendMail({from:MAIL_FROM.value(),to:to.join(','),subject,text});
      await reportRef.set({
        status:'sent', sentAt:FieldValue.serverTimestamp(), recipients:to,
        totalEvents:logs.length, activitySummary
      }, {merge:true});
    } catch (error) {
      await reportRef.set({status:'failed',error:String(error.message)}, {merge:true});
      throw error;
    }
  }
});


// Akun siswa: dibuat dan dikelola guru melalui callable functions.
Object.assign(exports, require('./student-auth'));
