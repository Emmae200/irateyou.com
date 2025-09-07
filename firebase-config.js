// Firebase Configuration - CDN v12 SDK
// Your web app's Firebase configuration
// Note: API keys in Firebase web apps are safe to expose as they are restricted by domain
const firebaseConfig = {
  apiKey: "AIzaSyANaVPlaCEm_c8viZVFfagOaPp6NNMkadY",
  authDomain: "irateyou-44a1b.firebaseapp.com",
  projectId: "irateyou-44a1b",
  storageBucket: "irateyou-44a1b.firebasestorage.app",
  messagingSenderId: "163419414247",
  appId: "1:163419414247:web:d80134061fced221140c42",
  measurementId: "G-C0NS5FSLNF"
};

// Initialize Firebase (will be called after CDN loads)
function initializeFirebase() {
  const app = firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  const analytics = firebase.analytics();
  
  // Make available globally
  window.firebaseApp = app;
  window.firebaseDb = db;
  window.firebaseAnalytics = analytics;
  
  console.log('Firebase initialized successfully');
}
