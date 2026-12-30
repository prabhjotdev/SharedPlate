import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import RecipePicker from './RecipePicker'

const recipes = [
  { id: 'a', title: 'Peanut Noodles', ingredients: '2 tbsp peanut butter\nalmond\ncashew' },
  { id: 'b', title: 'Red Lentil Soup', ingredients: 'red lentils' },
]
const state = {
  recipes: { items: recipes },
  auth: { user: { uid: 'alex' } },
  household: { household: { members: [] } },
  restrictions: { status: 'ready', household: ['peanut'], personal: { alex: ['almond', 'cashew'] }, oldFilters: [], activeFilterId: null },
}
vi.mock('../../store', () => ({
  useAppDispatch: () => () => {},
  useAppSelector: (pick: (s: unknown) => unknown) => pick(state),
}))
vi.mock('../../services/restrictionService', () => ({}))

it('names every blocked ingredient, on the flagged recipe only', () => {
  render(<RecipePicker subtitle="Dinner" onPick={() => {}} onClose={() => {}} />)
  expect(screen.getByRole('button', { name: /Peanut Noodles/ }).textContent).toContain(
    'Contains: peanut (household), almond (you), cashew (you)'
  )
  expect(screen.getByRole('button', { name: /Red Lentil Soup/ }).textContent).not.toContain('Contains')
})
