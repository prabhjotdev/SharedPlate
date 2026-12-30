import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store'
import { setHouseholdLibrary, setHouseholdLibraryStatus } from '../store/librarySlice'
import { subscribeToHouseholdLibrary } from '../services/householdLibraryService'

/** Keeps the household's part of the library live. */
export function useHouseholdLibrarySubscription() {
  const dispatch = useAppDispatch()
  const householdId = useAppSelector((state) => state.household.household?.id)

  useEffect(() => {
    dispatch(setHouseholdLibraryStatus('loading'))
    if (!householdId) return
    return subscribeToHouseholdLibrary(
      householdId,
      (recipes) => dispatch(setHouseholdLibrary(recipes)),
      () => dispatch(setHouseholdLibraryStatus('error'))
    )
  }, [dispatch, householdId])
}
