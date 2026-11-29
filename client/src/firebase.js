import { initializeApp } from 'firebase/app';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;

if (!apiKey) {
  throw new Error('Firebase API key is missing from client/.env');
}

const firebaseConfig = {
  apiKey,
  authDomain: 'ikrash-estate.firebaseapp.com',
  projectId: 'ikrash-estate',
  storageBucket: 'ikrash-estate.firebasestorage.app',
  messagingSenderId: '828300666341',
  appId: '1:828300666341:web:b67c36c42789361476bb0c',
};

export const app = initializeApp(firebaseConfig);
