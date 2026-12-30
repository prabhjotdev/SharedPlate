import { expect, it } from 'vitest'
import { readAiRecipes, sameTitle } from './aiRecipes'

const soup = {
  title: ' Red  Lentil Soup ', servings: 4, prepMinutes: 10, cookMinutes: 25, difficulty: 'easy', category: 'lunch',
  ingredients: ['1 cup lentils', ' ', '1 onion\nchopped'], steps: ['Simmer'],
}

it('turns an answer into a recipe the app can save', () => {
  expect(readAiRecipes([soup])).toEqual([{
    title: 'Red Lentil Soup', ingredients: '1 cup lentils\n1 onion chopped', steps: 'Simmer',
    servings: 4, prepTime: 10, cookTime: 25, difficulty: 'easy', category: 'lunch',
  }])
})

it('leaves out incomplete recipes', () => {
  expect(readAiRecipes([null, {}, { ...soup, title: '' }, { ...soup, ingredients: [] }, { ...soup, steps: 'Simmer' }])).toEqual([])
  expect(readAiRecipes('Sure!')).toEqual([])
})

it('drops details that make no sense', () => {
  const [recipe] = readAiRecipes([{ ...soup, servings: -1, cookMinutes: 1e9, difficulty: 'wild', category: 'brunch' }])
  expect(recipe).toMatchObject({ servings: undefined, cookTime: undefined, difficulty: undefined, category: 'dinner' })
})

it('compares titles ignoring case and spacing', () => {
  expect(sameTitle('Red lentil soup', soup.title)).toBe(true)
})
