import { expect, it } from 'vitest'
import { FAVORITES, matchesSearch, type RecipeSearch } from './recipeSearch'

const soup = { title: 'Red Lentil Soup', category: 'dinner', difficulty: 'easy' as const, prepTime: 10, cookTime: 20, isFavorite: true }
const everything: RecipeSearch = { query: '', category: 'all', difficulty: 'all', time: 'all' }
const matches = (search: Partial<RecipeSearch>, recipe = soup) => matchesSearch(recipe, { ...everything, ...search })

it('finds part of a title in any case, ignoring stray spaces', () => {
  expect(matches({ query: ' lentil ' })).toBe(true)
  expect(matches({ query: 'noodles' })).toBe(false)
})

it('filters by category, or by favorites', () => {
  expect(matches({ category: 'dinner' })).toBe(true)
  expect(matches({ category: 'lunch' })).toBe(false)
  expect(matches({ category: FAVORITES })).toBe(true)
  expect(matches({ category: FAVORITES }, { ...soup, isFavorite: false })).toBe(false)
})

it('puts exactly 15 and 30 minutes in the middle time range', () => {
  const minutes = (cookTime: number) => ({ ...soup, prepTime: 0, cookTime })
  expect([14, 15, 30, 31].map((m) => matches({ time: 'medium' }, minutes(m)))).toEqual([false, true, true, false])
  expect(matches({ time: 'quick' }, minutes(14))).toBe(true)
  expect(matches({ time: 'long' }, minutes(31))).toBe(true)
})

it('needs every filter to match', () => {
  expect(matches({ category: 'dinner', difficulty: 'easy' })).toBe(true)
  expect(matches({ category: 'dinner', difficulty: 'hard' })).toBe(false)
})
