import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from './firebase'
import { DEFAULT_SERVINGS } from '../utils/servingScaler'
import type { Difficulty, SharedRecipe } from '../types'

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
