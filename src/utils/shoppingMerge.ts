import type { ShoppingItem } from '../types'

type Entry = Pick<ShoppingItem, 'name' | 'quantity' | 'category' | 'note'>
type Changes = Partial<Pick<ShoppingItem, 'quantity' | 'category' | 'note' | 'isChecked'>>

const keyOf = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase()

/** The item already on the list under this name. One still to buy wins over one already checked. */
function findSame(items: ShoppingItem[], name: string): ShoppingItem | undefined {
  const same = items.filter((item) => keyOf(item.name) === keyOf(name))
  return same.find((item) => !item.isChecked) ?? same[0]
}

/** Keeps both texts, unless one is missing or they say the same. */
function join(current: string | undefined, added: string | undefined, separator: string): string {
  const parts = (current ?? '').split(separator).filter(Boolean)
  if (!added || parts.some((part) => keyOf(part) === keyOf(added))) return current ?? ''
  return [...parts, added].join(separator)
}

/**
 * What adding an entry should change on an item that is already on the list.
 * Returns null when there is no such item, so a new one is needed.
 */
export function mergeIntoList(items: ShoppingItem[], entry: Entry): { item: ShoppingItem; changes: Changes } | null {
  const item = findSame(items, entry.name)
  if (!item) return null

  const changes: Changes = {}
  if (item.isChecked) {
    // Bought before and needed again: the old amount only stands if no new one was given
    changes.isChecked = false
    if (entry.quantity && entry.quantity !== item.quantity) changes.quantity = entry.quantity
    if (entry.note && entry.note !== item.note) changes.note = entry.note
  } else {
    const quantity = join(item.quantity, entry.quantity, ' + ')
    const note = join(item.note, entry.note, '; ')
    if (quantity !== item.quantity) changes.quantity = quantity
    if (note !== (item.note ?? '')) changes.note = note
  }
  // "Other" is what the form starts with, so it does not count as a choice
  if (entry.category !== 'other' && entry.category !== item.category) changes.category = entry.category
  return { item, changes }
}

export interface RecipePlan {
  create: { name: string; quantity: string }[]
  update: { id: string; quantity: string }[]
}

const timesText = (count: number) => (count > 1 ? `× ${count}` : '')

/** How often a recipe line is needed so far, or null when someone typed their own amount. */
function countOf(item: ShoppingItem): number | null {
  if (item.isChecked) return 0
  if (!item.quantity) return 1
  const match = /^× (\d+)$/.exec(item.quantity)
  return match ? Number(match[1]) : null
}

/**
 * Recipe lines carry their amount in the name ("2 cups stock"), so needing one again
 * counts up ("× 2") instead of adding a second row or silently buying too little.
 */
export function planRecipeLines(items: ShoppingItem[], lines: string[]): RecipePlan {
  const needed = new Map<string, { name: string; count: number }>()
  for (const line of lines) {
    const name = line.trim()
    if (!name) continue
    const seen = needed.get(keyOf(name))
    needed.set(keyOf(name), { name: seen?.name ?? name, count: (seen?.count ?? 0) + 1 })
  }

  const plan: RecipePlan = { create: [], update: [] }
  for (const { name, count } of needed.values()) {
    const item = findSame(items, name)
    const before = item ? countOf(item) : null
    if (item && before !== null) plan.update.push({ id: item.id, quantity: timesText(before + count) })
    else plan.create.push({ name, quantity: timesText(count) })
  }
  return plan
}
