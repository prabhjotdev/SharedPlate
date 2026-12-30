import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import authReducer, { setUser } from '../../store/authSlice'
import householdReducer, { setHousehold } from '../../store/householdSlice'
import restrictionsReducer, { restrictionsFailed, setRestrictions } from '../../store/restrictionsSlice'
import type { Household, RestrictionData } from '../../types'
import DietaryWarning from './DietaryWarning'
import OthersAvoid from './OthersAvoid'
import RestrictionBanner from './RestrictionBanner'

vi.mock('../../services/restrictionService', () => ({}))

const makeStore = () =>
  configureStore({ reducer: { auth: authReducer, household: householdReducer, restrictions: restrictionsReducer } })
let store: ReturnType<typeof makeStore>

const MUFFINS = '2 bananas\n1 cup sugar\npeanut butter'
const nutFree = { id: 'nf', name: 'Nut-free', blockedIngredients: ['peanut'], handledBy: [] as string[] }
const data: RestrictionData = { household: ['sugar'], personal: { alex: ['banana'], sam: ['peanut', 'sugar'] }, oldFilters: [], activeFilterId: null }

const signIn = (uid: string) => store.dispatch(setUser({ uid, email: `${uid}@example.com`, displayName: null }))
const show = (ui: React.ReactElement) => render(<Provider store={store}>{ui}</Provider>).container.textContent

beforeEach(() => {
  store = makeStore()
  const members = ['alex', 'sam'].map((uid) => ({ uid, email: `${uid}@example.com`, displayName: uid }))
  store.dispatch(setHousehold({ id: 'h', members } as unknown as Household))
  signIn('alex')
})

it('never looks clear while loading or after a failed load', () => {
  expect(show(<DietaryWarning ingredients="oats" />)).toContain('Checking')
  store.dispatch(setRestrictions(data))
  store.dispatch(restrictionsFailed())
  expect(show(<DietaryWarning ingredients="oats" />)).toContain('Not checked')
  expect(show(<RestrictionBanner recipes={[]} hiding={false} onToggle={() => {}} />)).toContain('can’t check')
})

it('warns each person about the household list and their own', () => {
  store.dispatch(setRestrictions(data))
  expect(show(<DietaryWarning ingredients={MUFFINS} />)).toBe('Contains: sugar (household), banana (you)')
  expect(show(<OthersAvoid ingredients={MUFFINS} />)).toBe('sam avoids peanut')
  signIn('sam')
  expect(show(<DietaryWarning ingredients={MUFFINS} />)).toBe('Contains: sugar (household), peanut (you)')
  expect(show(<DietaryWarning ingredients="oats" />)).toBe('')
})

it('keeps the old filter that was on until this person settles it, whatever others chose', () => {
  store.dispatch(setRestrictions({ ...data, oldFilters: [{ ...nutFree, handledBy: ['sam'] }], activeFilterId: 'nf' }))
  expect(show(<DietaryWarning ingredients="peanut butter" />)).toBe('Contains: peanut (Nut-free)')
  store.dispatch(setRestrictions({ ...data, oldFilters: [{ ...nutFree, handledBy: ['alex'] }], activeFilterId: 'nf' }))
  expect(show(<DietaryWarning ingredients="peanut butter" />)).toBe('')
})

it('counts flagged recipes', () => {
  store.dispatch(setRestrictions(data))
  show(<RestrictionBanner recipes={[{ ingredients: MUFFINS }, { ingredients: 'oats' }]} hiding={false} onToggle={() => {}} />)
  screen.getByText('1 recipe has something you avoid')
  screen.getByRole('button', { name: 'Hide' })
})
