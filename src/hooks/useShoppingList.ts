import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../store'
import { setCustomCategories, setError, setLoading, setShoppingItems, toggleItemChecked } from '../store/shoppingSlice'
import { showToast } from '../store/uiSlice'
import { DEFAULT_CATEGORIES, subscribeToShoppingList, toggleShoppingItemChecked } from '../services/shoppingService'
import type { ShoppingItem } from '../types'

/** Keeps the store in step with the household's shopping list. Returns a retry for the error screen. */
export function useShoppingSubscription(householdId: string | undefined) {
  const dispatch = useAppDispatch()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!householdId) {
      dispatch(setShoppingItems([]))
      dispatch(setCustomCategories([]))
      return
    }
    dispatch(setLoading(true))
    return subscribeToShoppingList(householdId, {
      onItems: (items) => dispatch(setShoppingItems(items)),
      onCategories: (categories) => dispatch(setCustomCategories(categories)),
      onError: () => dispatch(setError('Couldn’t load your list')),
    })
  }, [dispatch, householdId, attempt])

  return useCallback(() => setAttempt((n) => n + 1), [])
}

/** Default categories, then the household's own. */
export function useShoppingCategories() {
  const customCategories = useAppSelector((state) => state.shopping.customCategories)
  return useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories.map(({ id, name }) => ({ id, name }))],
    [customCategories]
  )
}

export function useToggleChecked() {
  const dispatch = useAppDispatch()
  return useCallback(
    async (item: ShoppingItem) => {
      try {
        dispatch(toggleItemChecked(item.id))
        await toggleShoppingItemChecked(item.id, !item.isChecked)
      } catch (error) {
        console.error('Failed to toggle item:', error)
        dispatch(showToast({ message: `Couldn’t update ${item.name}. Try again.`, type: 'error' }))
      }
    },
    [dispatch]
  )
}
