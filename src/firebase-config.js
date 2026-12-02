/* ======================= FIREBASE SETTINGS =======================
   Paste your Firebase web app settings here
   (Firebase console → ⚙ Project settings → General → Your apps → SDK setup and configuration → Config).
   These values are NOT secret: every Firebase web app ships them to the browser. Student data is
   protected by the security rules in firestore.rules. Leave apiKey empty to turn accounts off. */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBZxniDSyAb4LBIXMDfPexSlaCsBJluRnc',
  authDomain: 'chem-study-lab.firebaseapp.com',
  projectId: 'chem-study-lab',
  storageBucket: 'chem-study-lab.firebasestorage.app',
  messagingSenderId: '392358110921',
  appId: '1:392358110921:web:80a441aa02b393cf8d0f18'
};
const ACCOUNT_OPTIONS = {
  // Only these email domains may sign in, e.g. ['myschool.org', 'students.myschool.org']. Empty = any email.
  allowedDomains: [],
  // Emails with numbers (graduation year / student ID) or a "student" domain are treated as student
  // accounts: no "Request teacher access" button, and requests from them are flagged for you.
  studentEmailHints: true
};
