import { firebaseConfig, useFirebaseEmulators } from './firebase-config.js';
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const configured = Boolean(firebaseConfig?.apiKey && firebaseConfig?.projectId);
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
let app = null;
let auth = null;
let db = null;

if (configured) {
  app = getApps().find(item => item.name === '[DEFAULT]') || initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  if (useFirebaseEmulators) {
    if (!isLocalhost) {
      console.error('[BangunRuangAR] Emulator hanya dapat dihubungkan dari localhost.');
    } else {
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      console.info('[BangunRuangAR] Menggunakan Firebase Auth dan Firestore Emulator.');
    }
  } else {
    console.info('[BangunRuangAR] Mode Firebase Spark: Auth + Firestore, tanpa Cloud Functions.');
  }
} else {
  console.error('[BangunRuangAR] Konfigurasi Firebase belum tersedia.');
}

// functions sengaja tidak diinisialisasi. Alur PIN kelas menggunakan Firestore Rules.
export { app, auth, db, configured, isLocalhost };
