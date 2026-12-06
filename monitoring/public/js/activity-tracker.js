// API pencatatan aktivitas yang dapat dipanggil modul lama setelah integrasi Firebase.
// Contoh: window.BRActivityTracker?.track({type:'quiz_completed', score:85, material:'Kubus'});
import { firebaseConfig } from './firebase-config.js';
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const ready = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('ISI_');
let auth, db;
if (ready) { const app=getApps()[0]||initializeApp(firebaseConfig); auth=getAuth(app); db=getFirestore(app); }
window.BRActivityTracker = {
  async track(payload={}) {
    if(!ready) { console.warn('[BangunRuangAR] Firebase belum dikonfigurasi; aktivitas tidak dikirim.'); return false; }
    if(!auth.currentUser) await signInAnonymously(auth);
    const sessionId=sessionStorage.getItem('br_active_session_id');
    if(!sessionId) return false;
    await addDoc(collection(db,'classSessions',sessionId,'activityLogs'),{
      studentId:auth.currentUser.uid, event:payload.type||'activity', payload,
      at:serverTimestamp()
    });
    return true;
  }
};
