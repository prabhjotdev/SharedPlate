import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatWeekRange, getMealsFor, getMealsForDay, getWeekDays, toLocalDay } from './mealWeek'
import type { MealPlanItem } from '../types'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('toLocalDay', () => {
  it.each(['America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Auckland'])('is the local day all day long in %s', (tz) => {
    vi.stubEnv('TZ', tz)
    expect(toLocalDay(new Date(2026, 11, 30, 0, 5))).toBe('2026-12-30')
    expect(toLocalDay(new Date(2026, 11, 30, 23, 55))).toBe('2026-12-30')
  })
})

describe('getWeekDays', () => {
  it('runs Monday to Sunday across a year end', () => {
    const week = getWeekDays('2026-12-30')
    expect(week).toHaveLength(7)
    expect([week[0], week[2], week[6]]).toEqual(['2026-12-28', '2026-12-30', '2027-01-03'])
  })

  it('keeps Sunday in the week that is ending', () => {
    expect(getWeekDays('2027-01-03')[0]).toBe('2026-12-28')
  })

  it('moves by whole weeks, also when the clocks change', () => {
    vi.stubEnv('TZ', 'America/New_York')
    expect(getWeekDays('2026-12-30', 1)[0]).toBe('2027-01-04')
    expect(getWeekDays('2026-10-28')).toEqual([
      '2026-10-26', '2026-10-27', '2026-10-28', '2026-10-29', '2026-10-30', '2026-10-31', '2026-11-01',
    ])
    expect(getWeekDays('2026-10-28', 1)[0]).toBe('2026-11-02')
  })
})

it('formats a week range', () => {
  expect(formatWeekRange(getWeekDays('2026-12-30'))).toBe('Dec 28 – Jan 3')
  expect(formatWeekRange(getWeekDays('2026-12-30', 1))).toBe('Jan 4 – 10')
})

it('lists a day’s meals in meal order', () => {
  const meal = (id: string, date: string, mealSlot: string) => ({ id, date, mealSlot }) as MealPlanItem
  const items = [
    meal('soup', '2026-12-30', 'dinner'), meal('eggs', '2026-12-30', 'breakfast'),
    meal('salad', '2026-12-30', 'dinner'), meal('other day', '2026-12-31', 'lunch'),
  ]
  expect(getMealsForDay(items, '2026-12-30').map((m) => m.id)).toEqual(['eggs', 'soup', 'salad'])
})

it('gives each person their own meals, the shared ones, and older ones they added', () => {
  const items = [
    { id: 'alex only', addedBy: 'alex', forUserId: 'alex' }, { id: 'everyone', addedBy: 'sam', forUserId: null },
    { id: 'older', addedBy: 'sam' }, { id: 'sam only', addedBy: 'sam', forUserId: 'sam' },
  ] as MealPlanItem[]
  expect(getMealsFor(items, 'alex').map((m) => m.id)).toEqual(['alex only', 'everyone'])
  expect(getMealsFor(items, 'sam').map((m) => m.id)).toEqual(['everyone', 'older', 'sam only'])
})
