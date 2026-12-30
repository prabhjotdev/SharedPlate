import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { requestAiRecipes } from '../services/aiRecipeService'
import AskAiPage from './AskAiPage'

vi.mock('../config', () => ({ AI_URL: 'https://ai.test' }))
vi.mock('../services/firebase', () => ({ auth: {}, db: {} }))
vi.mock('../services/aiRecipeService', async (original) => ({ ...(await original<object>()), requestAiRecipes: vi.fn() }))
vi.mock('../hooks/useRecipesSubscription', () => ({ useRecipesSubscription: () => {} }))
vi.mock('../hooks/useHouseholdLibrarySubscription', () => ({ useHouseholdLibrarySubscription: () => {} }))

const recipe = (title: string, ingredients: string) => ({ title, ingredients, steps: 'Cook', category: 'dinner' as const })
const keep = (title: string) => (screen.getByLabelText(`Keep ${title}`) as HTMLInputElement).checked

function show(status: 'ready' | 'loading' | 'error') {
  const state = {
    auth: { user: { uid: 'alex' } },
    household: { household: { id: 'h1', members: [{ uid: 'alex', displayName: 'Alex' }, { uid: 'sam', displayName: 'Sam' }] } },
    recipes: { items: [{ title: 'Red Lentil Soup' }] },
    library: { items: [], householdItems: [] },
    restrictions: {
      status, household: ['sugar'], personal: { alex: ['banana'], sam: ['milk'] }, activeFilterId: null,
      oldFilters: [
        { id: 'nf', name: 'Nut-free', blockedIngredients: ['peanut'], handledBy: ['alex'] },
        { id: 'done', name: 'Done', blockedIngredients: ['egg'], handledBy: ['alex', 'sam'] },
      ],
    },
  }
  render(
    <Provider store={configureStore({ reducer: () => state })}>
      <MemoryRouter><AskAiPage /></MemoryRouter>
    </Provider>
  )
}

it('asks for what everyone avoids and leaves unsafe recipes unticked', async () => {
  vi.mocked(requestAiRecipes).mockResolvedValue([
    recipe('Bean Stew', '1 can beans'), recipe('Fudge', '1 cup sugar'), recipe('Bread', '2 bananas'),
    recipe('Pudding', '1 cup milk'), recipe('Noodles', '2 tbsp peanut butter'), recipe('red lentil soup', '1 cup lentils'),
  ])
  show('ready')
  await userEvent.click(screen.getByRole('button', { name: 'Get recipes' }))
  await screen.findByText('Choose what to keep')

  expect(vi.mocked(requestAiRecipes).mock.calls[0][0].avoid).toEqual(['sugar', 'banana', 'milk', 'peanut'])
  expect(keep('Bean Stew')).toBe(true)
  for (const title of ['Fudge', 'Bread', 'Pudding', 'Noodles', 'red lentil soup']) expect(keep(title)).toBe(false)
  expect(screen.getByText(/Sam avoids milk/)).toBeTruthy()
  expect(screen.getByText(/Contains peanut, blocked by the old “Nut-free” filter/)).toBeTruthy()
})

it.each(['loading', 'error'] as const)('does not ask while restrictions are %s', (status) => {
  show(status)
  expect((screen.getByRole('button', { name: 'Get recipes' }) as HTMLButtonElement).disabled).toBe(true)
})
