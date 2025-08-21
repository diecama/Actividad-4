import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC3f3MqF0wmK4v_bel1Dn2N_eis33upCl8",
  authDomain: "sexshop-f0fa4.firebaseapp.com",
  projectId: "sexshop-f0fa4",
  storageBucket: "sexshop-f0fa4.firebasestorage.app",
  messagingSenderId: "761437371389",
  appId: "1:761437371389:web:cd865cbcdc3703b333b794",
  measurementId: "G-C9M171SS92"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };