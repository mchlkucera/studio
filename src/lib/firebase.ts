"use client"
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "woof-randomizer",
  "appId": "1:111018184654:web:0a6cbd07bf4539955d659f",
  "storageBucket": "woof-randomizer.firebasestorage.app",
  "apiKey": "AIzaSyB8GOOE-AuUr8GUccYzrF0m6UpqjhprdYg",
  "authDomain": "woof-randomizer.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "111018184654"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
