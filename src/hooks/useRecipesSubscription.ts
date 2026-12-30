import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store'
import { setError, setLoading, setRecipes } from '../store/recipesSlice'
import { subscribeToRecipes } from '../services/recipeService'

/**
 * Keeps the household's recipes live on every page inside the layout, so an edit by
 * someone else, and any dietary warning it causes, shows wherever the recipe does.
 */
export function useRecipesSubscription() {
  const dispatch = useAppDispatch()
  const householdId = useAppSelector((state) => state.household.household?.id)

  useEffect(() => {
    if (!householdId) {
      dispatch(setRecipes([]))
      return
    }
    dispatch(setLoading(true))
    return subscribeToRecipes(
      householdId,
      (recipes) => dispatch(setRecipes(recipes)),
      () => dispatch(setError('Couldn’t load your recipes'))
    )
  }, [dispatch, householdId])
}
