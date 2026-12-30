import type { MealPlanItem, MealSlot } from '../types'

export const MEAL_SLOTS: { id: MealSlot; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
]

/** The calendar day where the user is, as YYYY-MM-DD. */
export function toLocalDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Midnight on that day, local time. */
export function fromLocalDay(day: string): Date {
  return new Date(`${day}T00:00:00`)
}

/** Monday to Sunday of the week that contains `today`, moved by whole weeks. */
export function getWeekDays(today: string, weekOffset = 0): string[] {
  const date = fromLocalDay(today)
  const sinceMonday = (date.getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) =>
    toLocalDay(new Date(date.getFullYear(), date.getMonth(), date.getDate() - sinceMonday + weekOffset * 7 + i))
  )
}

/** "Dec 28 – Jan 3", or "Jan 4 – 10" within one month. */
export function formatWeekRange(days: string[]): string {
  const start = fromLocalDay(days[0])
  const end = fromLocalDay(days[days.length - 1])
  const month = (date: Date) => date.toLocaleDateString('en-US', { month: 'short' })
  const endMonth = month(start) === month(end) ? '' : `${month(end)} `
  return `${month(start)} ${start.getDate()} – ${endMonth}${end.getDate()}`
}

/** Whose meal it is, or null when it is for everyone. */
export const mealOwner = (meal: Pick<MealPlanItem, 'addedBy' | 'forUserId'>): string | null =>
  meal.forUserId === undefined ? meal.addedBy : meal.forUserId

/** One person's plan: their own meals and the ones for everyone. */
export const getMealsFor = (items: MealPlanItem[], uid: string): MealPlanItem[] =>
  items.filter((item) => [uid, null].includes(mealOwner(item)))

/** A day's meals from breakfast to snack. */
export function getMealsForDay(items: MealPlanItem[], day: string): MealPlanItem[] {
  return MEAL_SLOTS.flatMap(({ id }) => items.filter((item) => item.date === day && item.mealSlot === id))
}
