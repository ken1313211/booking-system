import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

export const firebaseConfig = {
  apiKey: "AIzaSyDNMD9QkYOSseWKBJSN8rVD7QX5eo5ilvk",
  authDomain: "booking-system-proto.firebaseapp.com",
  databaseURL:
    "https://booking-system-proto-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "booking-system-proto",
  storageBucket: "booking-system-proto.firebasestorage.app",
  messagingSenderId: "74869099397",
  appId: "1:74869099397:web:0c42cb5d9b1457af7192ec",
  measurementId: "G-C16FBWD17Q"
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export function initializeAnalytics() {
  if (typeof window === "undefined") return;
  isSupported().then((supported) => {
    if (supported) getAnalytics(app);
  });
}
