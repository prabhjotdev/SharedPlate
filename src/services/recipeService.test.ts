import { beforeEach, expect, it, vi } from 'vitest'
import { subscribeToRecipes } from './recipeService'

const { onSnapshot } = vi.hoisted(() => ({ onSnapshot: vi.fn() }))
vi.mock('./firebase', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  onSnapshot,
  orderBy: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
}))

const snapshot = (titles: string[], fromCache: boolean) => ({
  empty: titles.length === 0,
  metadata: { fromCache },
  docs: titles.map((title) => ({ id: title, data: () => ({ title }) })),
})

const onRecipes = vi.fn()
const onError = vi.fn()
const send = (titles: string[], fromCache: boolean) => onSnapshot.mock.calls[0][2](snapshot(titles, fromCache))

beforeEach(() => {
  vi.clearAllMocks()
  subscribeToRecipes('kitchen', onRecipes, onError)
})

it('reports a problem, not an empty cookbook, when offline before the first load', () => {
  send([], true)
  expect(onError).toHaveBeenCalledOnce()
  expect(onRecipes).not.toHaveBeenCalled()
  send(['Soup'], false)
  expect(onRecipes).toHaveBeenCalledWith([expect.objectContaining({ id: 'Soup', title: 'Soup' })])
})

it('accepts an empty cookbook once the server confirms it', () => {
  send([], false)
  expect(onRecipes).toHaveBeenCalledWith([])
  expect(onError).not.toHaveBeenCalled()
})
