// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-app.js";
import { getDatabase, ref, get, set, update, remove} from "https://www.gstatic.com/firebasejs/11.2.0/firebase-database.js";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut,onAuthStateChanged, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.2.0/firebase-auth.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBZaHHrXojig-VY4ovcl4g_kjtLjji41lM",
  authDomain: "santa-hawks.firebaseapp.com",
  databaseURL: "https://santa-hawks-default-rtdb.firebaseio.com",
  projectId: "santa-hawks",
  storageBucket: "santa-hawks.firebasestorage.app",
  messagingSenderId: "1057046630515",
  appId: "1:1057046630515:web:632901bd2541b126b29a06",
  measurementId: "G-8Z47ES5KYN"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const database = getDatabase(app);


export { database , ref, get, set, update, remove,auth,provider,signInWithPopup,signOut,onAuthStateChanged,signInWithEmailAndPassword };