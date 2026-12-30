import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../store'
import { setHousehold, setLoading, setError } from '../../store/householdSlice'
import { useRestrictionsSubscription } from '../../hooks/useRestrictions'
import { findUserHousehold } from '../../services/householdService'

interface HouseholdProviderProps {
  children: React.ReactNode
}

export default function HouseholdProvider({ children }: HouseholdProviderProps) {
  const dispatch = useAppDispatch()
  const { user, isAllowed } = useAppSelector((state) => state.auth)
  const attempt = useAppSelector((state) => state.household.attempt)
  useRestrictionsSubscription()

  useEffect(() => {
    if (!user || !isAllowed) {
      // Unknown until someone is signed in, which is not the same as "no household"
      dispatch(setHousehold(null))
      dispatch(setLoading(true))
      return
    }

    let current = true
    dispatch(setLoading(true))
    findUserHousehold(user.uid)
      .then((household) => {
        if (current) dispatch(setHousehold(household))
      })
      .catch((error) => {
        console.error('Error loading household:', error)
        if (current) dispatch(setError('Couldn’t load your household'))
      })
    return () => {
      current = false
    }
  }, [user, isAllowed, attempt, dispatch])

  return <>{children}</>
}
