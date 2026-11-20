// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getMessaging } from 'firebase/messaging';

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCQGHcheAZPVGGibOUAog9GPZq_FmC_u9E",
  authDomain: "push-center-d5ef5.firebaseapp.com",
  projectId: "push-center-d5ef5",
  storageBucket: "push-center-d5ef5.firebasestorage.app",
  messagingSenderId: "432420731307",
  appId: "1:432420731307:web:0269e15cc8c27d6fe17aee",
  measurementId: "G-DX8VZ4VYKS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// EZT A SORT ADD HOZZÁ A FÁJL VÉGÉRE:

export const VAPID_KEY = "BFy90jehS5AiKXVNzzLL13Cl6aZpGoUxXrr0B64c64oiCq4UFHxy_7dByWgMw6JFcLXGzIT27YAZpjzINlHjU2k";

let messagingInstance = null;
if(typeof window !== 'undefined' && 'serviceWorker' in navigator && window.isSecureContext) {
  try {
    messagingInstance = getMessaging(app);
  } catch (err) {
    console.warn("Firebase Messaging nem érhető el:", err);
  }
  }

  export const messaging = messagingInstance;