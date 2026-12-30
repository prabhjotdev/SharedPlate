import type { ShoppingItem } from '../types'

export interface ItemGroup {
  id: string
  name: string
  items: ShoppingItem[]
}

/**
 * What the "Ready to shop" view remembers while it is open.
 * - seen: items that were on the list at some point during this trip
 * - settled: checked items that have moved down to "In cart"
 */
export interface Trip {
  seen: ReadonlySet<string>
  settled: ReadonlySet<string>
}

export const EMPTY_TRIP: Trip = { seen: new Set(), settled: new Set() }

const FALLBACK_CATEGORY = 'other'

/** Groups items in category order, without empty groups. Unknown categories go to Other, so no item is ever hidden. */
export function groupByCategory(items: ShoppingItem[], categories: { id: string; name: string }[]): ItemGroup[] {
  const known = new Set(categories.map((c) => c.id))
  const groupOf = (item: ShoppingItem) => (known.has(item.category) ? item.category : FALLBACK_CATEGORY)
  return categories
    .map(({ id, name }) => ({ id, name, items: items.filter((item) => groupOf(item) === id) }))
    .filter((group) => group.items.length > 0)
}

/** Updates the trip after items change, by anyone. Returns the same object when nothing changed. */
export function syncTrip(trip: Trip, items: ShoppingItem[]): Trip {
  const unchecked = items.filter((item) => !item.isChecked).map((item) => item.id)
  const isNew = unchecked.some((id) => !trip.seen.has(id))
  const putBack = unchecked.some((id) => trip.settled.has(id))
  if (!isNew && !putBack) return trip
  const settled = new Set(trip.settled)
  unchecked.forEach((id) => settled.delete(id))
  return { seen: new Set([...trip.seen, ...unchecked]), settled }
}

/** Moves items to "In cart". */
export function settle(trip: Trip, ids: string[]): Trip {
  return { ...trip, settled: new Set([...trip.settled, ...ids]) }
}

export function viewTrip(trip: Trip, items: ShoppingItem[]) {
  const bought = items.filter((item) => item.isChecked && trip.seen.has(item.id))
  const justChecked = bought.filter((item) => !trip.settled.has(item.id))
  const left = items.filter((item) => !item.isChecked).length
  return {
    /** Rows in the main part: still to buy, plus just-checked ones that have not moved yet. */
    toBuy: items.filter((item) => !item.isChecked || justChecked.includes(item)),
    justCheckedIds: justChecked.map((item) => item.id),
    inCart: bought.filter((item) => trip.settled.has(item.id)),
    left,
    percent: left + bought.length === 0 ? 100 : Math.round((bought.length / (left + bought.length)) * 100),
  }
}
