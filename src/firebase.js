import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCRr1jbINgmNAuOQsoE-z2uaDcfVAvHpfA",
  authDomain: "mothermarywebsite.firebaseapp.com",
  projectId: "mothermarywebsite",
  storageBucket: "mothermarywebsite.firebasestorage.app",
  messagingSenderId: "997607727501",
  appId: "1:997607727501:web:b20fba27d178f3f0e91dc4"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);