import type { Difficulty } from '../types'

export type TimeFilter = 'all' | 'quick' | 'medium' | 'long'

/** Sits in the category row, but matches on the favorite flag instead of the category. */
export const FAVORITES = 'favorites'

interface Searchable {
  title: string
  category?: string
  difficulty?: Difficulty | null
  prepTime?: number | null
  cookTime?: number | null
  isFavorite?: boolean
}

export interface RecipeSearch {
  query: string
  category: string
  difficulty: Difficulty | 'all'
  time: TimeFilter
}

export const totalMinutes = (recipe: Pick<Searchable, 'prepTime' | 'cookTime'>): number =>
  (recipe.prepTime || 0) + (recipe.cookTime || 0)

export function matchesSearch(recipe: Searchable, { query, category, difficulty, time }: RecipeSearch): boolean {
  if (!recipe.title.toLowerCase().includes(query.trim().toLowerCase())) return false
  if (category === FAVORITES && !recipe.isFavorite) return false
  if (category !== FAVORITES && category !== 'all' && recipe.category !== category) return false
  if (difficulty !== 'all' && recipe.difficulty !== difficulty) return false

  const minutes = totalMinutes(recipe)
  if (time === 'quick') return minutes < 15
  if (time === 'medium') return minutes >= 15 && minutes <= 30
  if (time === 'long') return minutes > 30
  return true
}
