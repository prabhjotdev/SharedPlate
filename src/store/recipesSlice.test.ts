import { expect, it } from 'vitest'
import reducer, { addRecipe, setRecipes } from './recipesSlice'
import type { SharedRecipe } from '../types'

const recipe = (id: string, title = id) => ({ id, title }) as SharedRecipe

it('adds a recipe first, and never twice', () => {
  let state = reducer(undefined, setRecipes([recipe('a'), recipe('b')]))
  state = reducer(state, addRecipe(recipe('c')))
  state = reducer(state, addRecipe(recipe('c', 'C again')))
  expect(state.items.map((item) => item.title)).toEqual(['C again', 'a', 'b'])
})
