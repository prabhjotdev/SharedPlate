import { beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { configureStore } from '@reduxjs/toolkit'
import authReducer, { setAllowed, setError as setAuthError, setUser } from '../../store/authSlice'
import householdReducer, { setError, setHousehold } from '../../store/householdSlice'
import type { Household } from '../../types'
import { HouseholdRoute, ProtectedRoute } from './RouteGuards'

vi.mock('../../services/firebase', () => ({ auth: {} }))
vi.mock('firebase/auth', () => ({ signOut: vi.fn() }))

const user = { uid: 'alex', email: 'alex@example.com', displayName: 'Alex' }
const makeStore = () => configureStore({ reducer: { auth: authReducer, household: householdReducer } })
let store: ReturnType<typeof makeStore>

const open = () =>
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/shopping']}>
        <Routes>
          <Route path="/login" element="login page" />
          <Route path="/household-setup" element="setup page" />
          <Route path="/shopping" element={<ProtectedRoute><HouseholdRoute>shopping page</HouseholdRoute></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  )

beforeEach(() => {
  store = makeStore()
})

it('waits on the same page while the user and household are being checked', () => {
  store.dispatch(setUser(user))
  open()
  screen.getByRole('status')
})

it('waits while the household of a verified user is still loading', () => {
  store.dispatch(setUser(user))
  store.dispatch(setAllowed(true))
  open()
  screen.getByRole('status')
})

it('offers to try again, not setup, when the household cannot load', async () => {
  store.dispatch(setUser(user))
  store.dispatch(setAllowed(true))
  store.dispatch(setError('Couldn’t load your household'))
  open()
  screen.getByText('Couldn’t load your household')
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  screen.getByRole('status')
  expect(store.getState().household.attempt).toBe(1)
})

it('offers to try again, not login, when a signed-in user cannot be checked', () => {
  store.dispatch(setUser(user))
  store.dispatch(setAuthError('Couldn’t open SharedPlate'))
  open()
  screen.getByText('Couldn’t open SharedPlate')
})

it('shows setup only once it is certain there is no household', () => {
  store.dispatch(setUser(user))
  store.dispatch(setAllowed(true))
  store.dispatch(setHousehold(null))
  open()
  screen.getByText('setup page')
})

it('sends signed-out people to login and members to their page', () => {
  store.dispatch(setUser(null))
  const { unmount } = open()
  screen.getByText('login page')
  unmount()
  store.dispatch(setUser(user))
  store.dispatch(setAllowed(true))
  store.dispatch(setHousehold({ id: 'kitchen' } as Household))
  open()
  screen.getByText('shopping page')
})
