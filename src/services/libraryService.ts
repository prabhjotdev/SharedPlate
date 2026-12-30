import { collection, getDocsFromServer } from 'firebase/firestore'
import { db } from './firebase'
import type { LibraryRecipe } from '../types'

// Reads from the server only: offline, the local cache would report an empty library.
export async function fetchLibraryRecipes(): Promise<LibraryRecipe[]> {
  const snapshot = await getDocsFromServer(collection(db, 'libraryRecipes'))
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })) as LibraryRecipe[]
}
