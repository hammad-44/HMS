import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// Firebase configuration with fallback values for development
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo-project.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo-project.appspot.com",
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef123456",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

// For development, we'll use Firebase emulators
// This allows the app to work without real Firebase credentials
const isEmulatorMode =
  import.meta.env.DEV || import.meta.env.VITE_USE_FIREBASE_EMULATOR === "true";

if (isEmulatorMode) {
  console.log("🔧 Running in Firebase Emulator mode");

  try {
    // Connect to Auth emulator
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
  } catch (error) {
    console.log("Auth emulator already connected or not available");
  }

  try {
    // Connect to Firestore emulator
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  } catch (error) {
    console.log("Firestore emulator already connected or not available");
  }

  try {
    // Connect to Functions emulator
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
  } catch (error) {
    console.log("Functions emulator already connected or not available");
  }
}

export default app;
