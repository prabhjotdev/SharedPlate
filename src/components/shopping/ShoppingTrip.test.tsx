import { act, fireEvent, render, screen } from '@testing-library/react'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import shopping, { setShoppingItems } from '../../store/shoppingSlice'
import ui from '../../store/uiSlice'
import { toggleShoppingItemChecked } from '../../services/shoppingService'
import type { ShoppingItem } from '../../types'
import ShoppingTrip from './ShoppingTrip'

vi.mock('../../services/shoppingService', () => ({
  DEFAULT_CATEGORIES: [{ id: 'produce', name: 'Produce' }, { id: 'dairy', name: 'Dairy' }],
  toggleShoppingItemChecked: vi.fn(() => Promise.resolve()),
}))

const item = (id: string, name: string, category: string, isChecked: boolean) =>
  ({ id, name, category, isChecked, quantity: '' }) as ShoppingItem

const open = () => {
  const store = configureStore({ reducer: { shopping, ui } })
  store.dispatch(
    setShoppingItems([
      item('1', 'Spinach', 'produce', false),
      item('2', 'Milk', 'dairy', false),
      item('3', 'Butter', 'dairy', true),
    ])
  )
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ShoppingTrip />
      </MemoryRouter>
    </Provider>
  )
  return store
}
const row = (name: string) => screen.queryByRole('checkbox', { name })
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

it('shows only unchecked items', () => {
  open()
  expect(row('Spinach')).toBeTruthy()
  expect(row('Butter')).toBeNull()
  expect(screen.getByRole('status').textContent).toBe('2 left')
})

it('checks the real item, then moves it to the cart, where it can be put back', async () => {
  const store = open()
  fireEvent.click(row('Spinach')!)
  expect(toggleShoppingItemChecked).toHaveBeenCalledWith('1', true)
  expect(store.getState().shopping.items[0].isChecked).toBe(true)
  await wait(900)
  expect(row('Spinach')).toBeTruthy()
  await wait(200)
  expect(row('Spinach')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'In cart (1)' }))
  fireEvent.click(row('Spinach')!)
  expect(toggleShoppingItemChecked).toHaveBeenLastCalledWith('1', false)
  expect(screen.getByRole('status').textContent).toBe('2 left')
})

it('does not move rows while more items are being tapped', async () => {
  open()
  fireEvent.click(row('Spinach')!)
  await wait(800)
  fireEvent.click(row('Milk')!)
  await wait(800)
  expect(row('Spinach')).toBeTruthy()
  await wait(300)
  expect(screen.getByRole('heading', { name: 'All done' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'In cart (2)' })).toBeTruthy()
})

it('says so when a change could not be saved', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.mocked(toggleShoppingItemChecked).mockRejectedValueOnce(new Error('denied'))
  const store = open()
  fireEvent.click(row('Milk')!)
  await wait(0)
  expect(store.getState().ui).toMatchObject({ toastType: 'error', toastMessage: 'Couldn’t update Milk. Try again.' })
})
