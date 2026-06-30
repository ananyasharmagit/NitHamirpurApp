import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDhWdOWEhuLJ49ilcH7T9qOMCHb-2M68qI",
  authDomain: "nithamirpurapp.firebaseapp.com",
  projectId: "nithamirpurapp",
  storageBucket: "nithamirpurapp.firebasestorage.app",
  messagingSenderId: "900905895925",
  appId: "1:900905895925:web:0d6f4b6d75d7191aa002bc",
  measurementId: "G-0739WRW1CZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
