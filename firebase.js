
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyCWa7lJLgOEWiN5vLWAAkB24yLNTKzHEJs",
  authDomain: "alostora-5d44a.firebaseapp.com",
  projectId: "alostora-5d44a",
  storageBucket: "alostora-5d44a.firebasestorage.app",
  messagingSenderId: "732260725229",
  appId: "1:732260725229:web:2e14f6637ed232286b77e4",
  measurementId: "G-6KKY3PMCTH"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
