import { useCallback, useEffect, useState } from 'react'
import { useAppSelector } from '../store'
import { addMealPlanItem, removeMealPlanItem, subscribeToMealPlan } from '../services/mealPlanService'
import type { MealPlanItem, MealSlot } from '../types'

interface Loaded {
  key: string
  items: MealPlanItem[]
  failed: boolean
}

export function useMealPlanner() {
  const householdId = useAppSelector((state) => state.household.household?.id)
  const uid = useAppSelector((state) => state.auth.user?.uid)
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const key = `${householdId}/${attempt}`

  useEffect(() => {
    if (!householdId) return
    return subscribeToMealPlan(
      householdId,
      (items) => setLoaded({ key, items, failed: false }),
      () => setLoaded({ key, items: [], failed: true })
    )
  }, [householdId, key])

  const current = loaded?.key === key ? loaded : null

  const addMeal = useCallback(
    async (recipeId: string, recipeTitle: string, date: string, mealSlot: MealSlot, forEveryone: boolean) => {
      if (!householdId || !uid) throw new Error('No household or user')
      await addMealPlanItem({ recipeId, recipeTitle, date, mealSlot, householdId, addedBy: uid, forUserId: forEveryone ? null : uid })
    },
    [householdId, uid]
  )

  return {
    items: current?.items ?? [],
    loading: !current,
    failed: current?.failed ?? false,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
    addMeal,
    removeMeal: removeMealPlanItem,
  }
}
