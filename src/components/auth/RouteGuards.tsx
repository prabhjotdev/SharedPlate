import { useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store'
import { retryAuth } from '../../store/authSlice'
import { retryHousehold } from '../../store/householdSlice'
import StartupError from './StartupError'

type GuardProps = { children: React.ReactNode }

function FullPageSpinner() {
  return (
    <div role="status" className="flex items-center justify-center min-h-screen bg-warm-50 dark:bg-gray-900">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      <span className="sr-only">Loading</span>
    </div>
  )
}

/** Requires a signed-in user. */
export function ProtectedRoute({ children }: GuardProps) {
  const dispatch = useAppDispatch()
  const { isAuthenticated, isAllowed, loading, error } = useAppSelector((state) => state.auth)
  const retry = useCallback(() => dispatch(retryAuth()), [dispatch])

  if (loading) return <FullPageSpinner />
  if (isAuthenticated && error) return <StartupError title={error} onRetry={retry} />
  if (!isAuthenticated || !isAllowed) return <Navigate to="/login" replace />
  return <>{children}</>
}

/** Waits until it is certain whether the user has a household. A failed load is not "no household". */
export function HouseholdLoaded({ children }: GuardProps) {
  const dispatch = useAppDispatch()
  const { loading, error } = useAppSelector((state) => state.household)
  const retry = useCallback(() => dispatch(retryHousehold()), [dispatch])

  if (loading) return <FullPageSpinner />
  if (error) return <StartupError title={error} onRetry={retry} />
  return <>{children}</>
}

function RequireHousehold({ children }: GuardProps) {
  const household = useAppSelector((state) => state.household.household)
  return household ? <>{children}</> : <Navigate to="/household-setup" replace />
}

/** Requires household membership. */
export function HouseholdRoute({ children }: GuardProps) {
  return (
    <HouseholdLoaded>
      <RequireHousehold>{children}</RequireHousehold>
    </HouseholdLoaded>
  )
}
