import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAPVVEr_o71EhnBrIhLGFSVkbzgG1iwtwQ",
  authDomain: "studio-8744097453-e9243.firebaseapp.com",
  projectId: "studio-8744097453-e9243",
  storageBucket: "studio-8744097453-e9243.firebasestorage.app",
  messagingSenderId: "1007480102752",
  appId: "1:1007480102752:web:3d6c00786f3491bfaf0805"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
