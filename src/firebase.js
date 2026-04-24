import { initializeApp } from 'firebase/app'
import { initializeAuth, indexedDBLocalPersistence } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBV58O6P94N8EesxoAhE3k5LwHPB9BSJGw",
  authDomain: "buddhism-app-2d5ad.firebaseapp.com",
  projectId: "buddhism-app-2d5ad",
  storageBucket: "buddhism-app-2d5ad.firebasestorage.app",
  messagingSenderId: "469112798546",
  appId: "1:469112798546:web:d054fc7482b4ae04414e8b"
}

const app = initializeApp(firebaseConfig)
// iOS WKWebView에서는 indexedDBLocalPersistence가 필요 (localStorage 미지원)
export const auth = initializeAuth(app, {
  persistence: indexedDBLocalPersistence
})
export const db = getFirestore(app)
