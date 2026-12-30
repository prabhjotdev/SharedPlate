import { afterEach, expect, it, vi } from 'vitest'
import { fetchMealsOn } from './mealPlanService'
import { sendLocalNotification } from './notificationService'
import { scheduleDailyMealReminder } from './notificationTriggers'

vi.mock('./firebase', () => ({ db: {} }))
vi.mock('./mealPlanService', () => ({ fetchMealsOn: vi.fn() }))
vi.mock('./notificationService', () => ({ sendLocalNotification: vi.fn() }))

afterEach(() => vi.useRealTimers())

it('reminds people of their own meals and shared ones, in meal order', async () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 30, 7, 0) })
  const meal = { date: '2026-12-30', addedBy: 'sam' }
  vi.mocked(fetchMealsOn).mockResolvedValue([
    { ...meal, recipeTitle: 'Soup', mealSlot: 'dinner', forUserId: null },
    { ...meal, recipeTitle: 'Muffins', mealSlot: 'breakfast', forUserId: 'alex' },
    { ...meal, recipeTitle: 'Noodles', mealSlot: 'lunch', forUserId: 'sam' },
  ] as Awaited<ReturnType<typeof fetchMealsOn>>)

  await scheduleDailyMealReminder('alex', 'h1', '08:00')
  await vi.advanceTimersByTimeAsync(60 * 60 * 1000)

  expect(fetchMealsOn).toHaveBeenCalledWith('h1', '2026-12-30')
  expect(sendLocalNotification).toHaveBeenCalledExactlyOnceWith("Today's Meals", 'Muffins, Soup', expect.anything())
})
