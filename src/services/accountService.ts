import { doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import type { User } from '../types'

// Records a user the first time they sign in. Fails when offline.
export async function registerUser(user: User): Promise<void> {
  const userRef = doc(db, 'allowedUsers', user.email)
  const existing = await getDocFromServer(userRef)
  if (existing.exists()) return
  await setDoc(userRef, {
    email: user.email,
    displayName: user.displayName,
    uid: user.uid,
    createdAt: serverTimestamp(),
  })
}
