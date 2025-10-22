import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyDyqz5w0RPKjCBK3hTEyS17V4JJO7knwsI",
  authDomain: "marcheducbd.firebaseapp.com",
  projectId: "marcheducbd",
  storageBucket: "marcheducbd.firebasestorage.app",
  messagingSenderId: "482808556643",
  appId: "1:482808556643:web:54d56702ba8115efffdc56",
  measurementId: "G-QCHR785L0M"
};

// Initialize Firebase (singleton pattern)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Initialize Analytics (only in browser)
export const analytics = typeof window !== 'undefined' && isSupported().then(yes => yes ? getAnalytics(app) : null);

export default app;
