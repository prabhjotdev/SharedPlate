import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import RecipePicker from './RecipePicker'

const blocked = ['peanut', 'almond', 'cashew']
const recipes = [
  { id: 'a', title: 'Peanut Noodles', ingredients: '2 tbsp peanut butter\nalmond\ncashew' },
  { id: 'b', title: 'Red Lentil Soup', ingredients: 'red lentils' },
]
vi.mock('../../store', () => ({
  useAppSelector: (pick: (state: unknown) => unknown) => pick({ recipes: { items: recipes } }),
}))
vi.mock('../../hooks/useDietaryFilters', () => ({
  useDietaryFilters: () => ({
    getBlockedIngredientsInRecipe: (text: string) => blocked.filter((name) => text.includes(name)),
  }),
}))

it('names every blocked ingredient, on the flagged recipe only', () => {
  render(<RecipePicker subtitle="Dinner" onPick={() => {}} onClose={() => {}} />)
  expect(screen.getByRole('button', { name: /Peanut Noodles/ }).textContent).toContain('Contains: peanut, almond, cashew')
  expect(screen.getByRole('button', { name: /Red Lentil Soup/ }).textContent).not.toContain('Contains')
})
