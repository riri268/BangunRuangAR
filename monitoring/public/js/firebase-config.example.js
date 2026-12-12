// Salin file ini menjadi firebase-config.js dan isi dari Firebase Console.
// Konfigurasi web Firebase bukan password; jangan masukkan service-account/private key.
// Ubah menjadi true hanya jika Firebase Emulator Suite sedang dijalankan.
export const useFirebaseEmulators = false;

export const firebaseConfig = {
  apiKey: "ISI_API_KEY_WEB",
  authDomain: "NAMA-PROYEK.firebaseapp.com",
  projectId: "NAMA-PROYEK",
  storageBucket: "NAMA-PROYEK.firebasestorage.app",
  messagingSenderId: "ISI_MESSAGING_SENDER_ID",
  appId: "ISI_APP_ID"
};
