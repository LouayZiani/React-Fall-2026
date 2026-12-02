import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
} from 'firebase/auth'
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore'

const settings = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
const app = Object.values(settings).every(Boolean) ? initializeApp(settings) : null
const auth = app && getAuth(app)
const db = app && getFirestore(app)

export const ready = Boolean(app)
export const watchUser = callback => auth ? onAuthStateChanged(auth, callback) : () => {}
export const login = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const register = (email, password) => createUserWithEmailAndPassword(auth, email, password)
export const resetPassword = email => sendPasswordResetEmail(auth, email)
export const logout = () => signOut(auth)
export const saveCard = (uid, card) => setDoc(doc(db, 'fanCards', uid), card)
export async function getCard(uid) {
  const snapshot = await getDoc(doc(db, 'fanCards', uid))
  return snapshot.exists() ? snapshot.data() : null
}
