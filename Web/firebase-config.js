import { initializeApp } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.19.1/firebase-auth.js";

// Firebase configuration
// const firebaseConfig = {
//   apiKey: "AIzaSyAQXC2OITW0yo0u3b86qe5zMZX1A1yAgO4",
//   authDomain: "agriai-74d05.firebaseapp.com",
//   databaseURL: "https://agriai-74d05-default-rtdb.firebaseio.com",
//   projectId: "agriai-74d05",
//   storageBucket: "agriai-74d05.appspot.com",
//   messagingSenderId: "1070209626857",
//   appId: "1:1070209626857:web:301d03d8627578b860f678",
//   measurementId: "G-CMJKHJ7WC0"
// };
const firebaseConfig = {
  apiKey: "AIzaSyBk9yJ7FpHAWZxU8lGU46nb6sXOnMWsyZc",
  authDomain: "agriai-2b9ab.firebaseapp.com",
  databaseURL: "https://agriai-2b9ab-default-rtdb.firebaseio.com",
  projectId: "agriai-2b9ab",
  storageBucket: "agriai-2b9ab.firebasestorage.app",
  messagingSenderId: "480210820132",
  appId: "1:480210820132:web:9ebc605d0ee88222684cb1"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Firebase Auth and Database services
const auth = getAuth(app);
const database = getDatabase(app);

// Export services
export { auth, database };
