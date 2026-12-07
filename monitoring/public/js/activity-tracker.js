// Pencatat aktivitas siswa untuk sesi pembelajaran aktif.
// Modul ini dimuat dari portal siswa dan mengekspos API ke halaman utama
// (parent) agar modul materi/latihan/kuis/games dapat memanggil track().
import { firebaseConfig } from './firebase-config.js';
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const ready = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);
let auth = null;
let db = null;
if (ready) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

window.BRActivityTracker = {
  async track(payload = {}) {
    if (!ready || !auth || !db) return false;
    const user = auth.currentUser;
    if (!user || user.isAnonymous) {
      console.warn('[BangunRuangAR] Aktivitas tidak dikirim: siswa belum login.');
      return false;
    }
    const token = await user.getIdTokenResult();
    if (token.claims.role !== 'student') return false;
    const sessionId = sessionStorage.getItem('br_active_session_id');
    if (!sessionId) return false;

    const allowedEvents = new Set([
      'material_opened', 'video_opened', 'exploration_opened',
      'quiz_completed', 'practice_completed', 'game_completed',
      'reflection_saved', 'activity'
    ]);
    const eventName = String(payload.type || 'activity');
    if (!allowedEvents.has(eventName)) {
      console.warn('[BangunRuangAR] Jenis aktivitas tidak diizinkan:', eventName);
      return false;
    }

    // Hanya kirim metadata pembelajaran yang relevan, bukan data pribadi.
    const safePayload = {};
    ['title', 'material', 'score', 'total', 'points', 'activityName', 'page']
      .forEach(key => {
        const value = payload[key];
        if (['string', 'number', 'boolean'].includes(typeof value)) {
          safePayload[key] = typeof value === 'string' ? value.slice(0, 100) : value;
        }
      });
    await addDoc(collection(db, 'classSessions', sessionId, 'activityLogs'), {
      studentId: user.uid,
      event: eventName,
      payload: safePayload,
      at: serverTimestamp()
    });
    return true;
  }
};


// Berbagi API ke halaman utama jika portal dibuka melalui iframe satu-origin.
try {
  if (window.parent && window.parent !== window &&
      window.parent.location.origin === window.location.origin) {
    window.parent.BRActivityTracker = window.BRActivityTracker;
  }
} catch (error) {
  // Jika portal dibuka lintas-origin, tracker tetap dapat dipakai di halaman ini.
}
