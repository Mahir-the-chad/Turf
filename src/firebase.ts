import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCPJ-udEGGP-0FwBk1lb_QpNrCfmHeD1F4",
  authDomain: "turf-beff6.firebaseapp.com",
  projectId: "turf-beff6",
  storageBucket: "turf-beff6.firebasestorage.app",
  messagingSenderId: "37991086698",
  appId: "1:37991086698:web:c6afd373c7fd18471be813",
  measurementId: "G-MX4K6PHGVQ",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
