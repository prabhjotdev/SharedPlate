import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type QuerySnapshot,
} from 'firebase/firestore'
import { db } from './firebase'
import { DEFAULT_SERVINGS } from '../utils/servingScaler'
import type { Difficulty, LibraryRecipe, SharedRecipe } from '../types'

const householdRecipes = (householdId: string) =>
  query(collection(db, 'sharedRecipes'), where('householdId', '==', householdId), orderBy('updatedAt', 'desc'))

const toRecipes = (snapshot: QuerySnapshot): SharedRecipe[] =>
  snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: docSnap.data().createdAt?.toDate(),
    updatedAt: docSnap.data().updatedAt?.toDate(),
  })) as SharedRecipe[]

// Real-time subscription to a household's recipes. Returns an unsubscribe function.
export function subscribeToRecipes(
  householdId: string,
  onRecipes: (recipes: SharedRecipe[]) => void,
  onError: () => void
): () => void {
  let reachedServer = false
  return onSnapshot(
    householdRecipes(householdId),
    // Needed to hear when the server confirms that an empty cookbook really is empty.
    { includeMetadataChanges: true },
    (snapshot) => {
      reachedServer = reachedServer || !snapshot.metadata.fromCache
      // Offline before the first load: Firestore reports "empty", which would look like lost recipes.
      if (!reachedServer && snapshot.empty) onError()
      else onRecipes(toRecipes(snapshot))
    },
    (error) => {
      console.error('Error fetching recipes:', error)
      onError()
    }
  )
}

// Fails when offline instead of returning whatever is cached.
export async function fetchRecipes(householdId: string): Promise<SharedRecipe[]> {
  return toRecipes(await getDocsFromServer(householdRecipes(householdId)))
}

// Saves a library recipe to the household's own recipes.
export async function addLibraryRecipe(recipe: LibraryRecipe, householdId: string, userId: string): Promise<void> {
  await addDoc(collection(db, 'sharedRecipes'), {
    title: recipe.title,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    notes: '',
    servings: recipe.servings || DEFAULT_SERVINGS,
    prepTime: recipe.prepTime || null,
    cookTime: recipe.cookTime || null,
    difficulty: recipe.difficulty || null,
    category: recipe.category || null,
    createdBy: userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    copiedFromLibrary: recipe.id,
    householdId,
  })
}

export interface RecipeFormData {
  title: string
  ingredients: string
  steps: string
  notes: string
  servings: number
  prepTime: number | null
  cookTime: number | null
  difficulty: Difficulty | null
  category: string | null
}

// Saves an edited recipe. Returns the changes so they can be shown right away.
export async function saveRecipeChanges(recipeId: string, data: RecipeFormData): Promise<Partial<SharedRecipe>> {
  await updateDoc(doc(db, 'sharedRecipes', recipeId), { ...data, updatedAt: serverTimestamp() })
  return { ...data, updatedAt: new Date() } as Partial<SharedRecipe>
}

// Copies a recipe within the household. Returns the copy so it can be shown right away.
export async function duplicateRecipe(recipe: SharedRecipe, householdId: string, userId: string): Promise<SharedRecipe> {
  const copy = {
    title: `${recipe.title} (Copy)`,
    ingredients: recipe.ingredients,
    steps: recipe.steps,
    notes: recipe.notes || '',
    servings: recipe.servings || DEFAULT_SERVINGS,
    prepTime: recipe.prepTime || null,
    cookTime: recipe.cookTime || null,
    difficulty: recipe.difficulty || null,
    category: recipe.category || null,
    createdBy: userId,
    copiedFromLibrary: null,
    householdId,
  }
  const docRef = await addDoc(collection(db, 'sharedRecipes'), {
    ...copy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  const now = new Date()
  return { ...copy, id: docRef.id, createdAt: now, updatedAt: now } as SharedRecipe
}

export async function deleteRecipe(recipeId: string): Promise<void> {
  await deleteDoc(doc(db, 'sharedRecipes', recipeId))
}

export async function setRecipeFavorite(recipeId: string, isFavorite: boolean): Promise<void> {
  await updateDoc(doc(db, 'sharedRecipes', recipeId), { isFavorite })
}
