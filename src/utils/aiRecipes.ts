import type { Category, Difficulty, LibraryRecipe } from '../types'

export type DraftRecipe = Omit<LibraryRecipe, 'id'>

const DIFFICULTIES = ['easy', 'medium', 'hard']
const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'snacks', 'vegetarian', 'quick-meals']

const text = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '')
const lines = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean).join('\n') : '')
const whole = (value: unknown, max: number) =>
  typeof value === 'number' && value > 0 && value <= max ? Math.round(value) : undefined

/** Turns the AI's answer into recipes, leaving out any without a title, ingredients or steps. */
export function readAiRecipes(answer: unknown): DraftRecipe[] {
  if (!Array.isArray(answer)) return []
  return answer.flatMap((item) => {
    const raw = (item ?? {}) as Record<string, unknown>
    const recipe = { title: text(raw.title).slice(0, 120), ingredients: lines(raw.ingredients), steps: lines(raw.steps) }
    if (!recipe.title || !recipe.ingredients || !recipe.steps) return []
    return [{
      ...recipe,
      category: (CATEGORIES.includes(String(raw.category)) ? raw.category : 'dinner') as Category,
      servings: whole(raw.servings, 50),
      prepTime: whole(raw.prepMinutes, 1440),
      cookTime: whole(raw.cookMinutes, 1440),
      difficulty: DIFFICULTIES.includes(String(raw.difficulty)) ? (raw.difficulty as Difficulty) : undefined,
    }]
  })
}

export const sameTitle = (a: string, b: string) => text(a).toLowerCase() === text(b).toLowerCase()
