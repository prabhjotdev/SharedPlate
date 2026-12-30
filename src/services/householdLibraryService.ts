import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, where, writeBatch } from 'firebase/firestore'
import { db } from './firebase'
import type { LibraryRecipe } from '../types'
import type { DraftRecipe } from '../utils/aiRecipes'

// Real-time subscription to the household's own part of the library. Returns an unsubscribe function.
export function subscribeToHouseholdLibrary(
  householdId: string,
  onRecipes: (recipes: LibraryRecipe[]) => void,
  onError: () => void
): () => void {
  let reachedServer = false
  return onSnapshot(
    query(collection(db, 'householdLibrary'), where('householdId', '==', householdId)),
    { includeMetadataChanges: true },
    (snapshot) => {
      reachedServer = reachedServer || !snapshot.metadata.fromCache
      // Offline before the first load: Firestore reports "empty", which would look like lost recipes.
      if (!reachedServer) return onError()
      onRecipes(
        snapshot.docs.map((docSnap) => {
          const recipe = { id: docSnap.id, ...docSnap.data() } as LibraryRecipe & { createdAt?: unknown }
          delete recipe.createdAt
          return recipe
        })
      )
    },
    (error) => {
      console.error('Error fetching household library:', error)
      onError()
    }
  )
}

// Saves all of them or, if anything fails, none.
export async function addAiRecipes(recipes: DraftRecipe[], householdId: string, userId: string): Promise<void> {
  const batch = writeBatch(db)
  for (const recipe of recipes) {
    batch.set(doc(collection(db, 'householdLibrary')), {
      title: recipe.title,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
      category: recipe.category,
      servings: recipe.servings ?? null,
      prepTime: recipe.prepTime ?? null,
      cookTime: recipe.cookTime ?? null,
      difficulty: recipe.difficulty ?? null,
      source: 'ai',
      householdId,
      addedBy: userId,
      createdAt: serverTimestamp(),
    })
  }
  await batch.commit()
}

export async function removeHouseholdRecipe(recipeId: string): Promise<void> {
  await deleteDoc(doc(db, 'householdLibrary', recipeId))
}
