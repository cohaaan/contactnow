import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCGz_Bd8Y5ptEmzI7IcVeWNmF1m_hMSXgA",
  authDomain: "contact-now-real-estate.firebaseapp.com",
  projectId: "contact-now-real-estate",
  storageBucket: "contact-now-real-estate.appspot.com",
  messagingSenderId: "847788716636",
  appId: "1:847788716636:web:58924164e8815dd179ac99",
  measurementId: "G-MLZY7NCBTF"
};

// Initialize Firebase
let app;
let analytics;
let db;
let auth;
let googleProvider;

try {
  app = initializeApp(firebaseConfig);
  analytics = getAnalytics(app);
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase:', error);
}

export { app, analytics, db, auth, googleProvider };
