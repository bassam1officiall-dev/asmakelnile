import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

function requireEnv(name: string, value: string | undefined): string {
  const cleaned = value?.trim();
  if (!cleaned) {
    throw new Error(`إعدادات Firebase ناقصة: ${name}`);
  }
  return cleaned;
}

const REQUIRED_ENV_ENTRIES: Array<[string, string | undefined]> = [
  ['VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY as string | undefined],
  ['VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined],
  ['VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined],
  ['VITE_FIREBASE_STORAGE_BUCKET', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined],
  ['VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID as string | undefined],
];

export function getMissingFirebaseEnvVar(): string | null {
  for (const [key, val] of REQUIRED_ENV_ENTRIES) {
    if (!val || !val.trim()) return key;
  }
  return null;
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function ensureInitialized(): { app: FirebaseApp; auth: Auth; db: Firestore } {
  if (cachedApp && cachedAuth && cachedDb) {
    return { app: cachedApp, auth: cachedAuth, db: cachedDb };
  }

  const firebaseConfig = {
    apiKey: requireEnv('VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY as string | undefined),
    authDomain: requireEnv('VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined),
    projectId: requireEnv('VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined),
    storageBucket: requireEnv('VITE_FIREBASE_STORAGE_BUCKET', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined),
    messagingSenderId: requireEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined),
    appId: requireEnv('VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID as string | undefined),
  };

  cachedApp = initializeApp(firebaseConfig);
  cachedAuth = getAuth(cachedApp);
  void setPersistence(cachedAuth, browserLocalPersistence);
  cachedDb = getFirestore(cachedApp);

  return { app: cachedApp, auth: cachedAuth, db: cachedDb };
}

export function getFirebaseAuth(): Auth {
  return ensureInitialized().auth;
}

export function getFirebaseDb(): Firestore {
  return ensureInitialized().db;
}

// Validate eagerly when called from main app bootstrap
export function assertFirebaseConfigured(): void {
  const missing = getMissingFirebaseEnvVar();
  if (missing) {
    throw new Error(`إعدادات Firebase ناقصة: ${missing}`);
  }
  ensureInitialized();
}
