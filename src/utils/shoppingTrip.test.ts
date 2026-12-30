import { describe, expect, it } from 'vitest'
import { EMPTY_TRIP, groupByCategory, settle, syncTrip, viewTrip } from './shoppingTrip'
import type { ShoppingItem } from '../types'

const item = (id: string, isChecked = false, category = 'produce') => ({ id, name: id, isChecked, category }) as ShoppingItem
const ids = (items: ShoppingItem[]) => items.map((i) => i.id)
const categories = [{ id: 'produce', name: 'Produce' }, { id: 'dairy', name: 'Dairy' }, { id: 'other', name: 'Other' }]

describe('groupByCategory', () => {
  it('keeps category order and drops empty groups', () => {
    const groups = groupByCategory([item('milk', false, 'dairy'), item('kale')], categories)
    expect(groups.map((g) => [g.name, ids(g.items)])).toEqual([['Produce', ['kale']], ['Dairy', ['milk']]])
  })

  it('shows items of an unknown category under Other instead of hiding them', () => {
    expect(groupByCategory([item('soap', false, 'deleted')], categories)).toMatchObject([{ id: 'other', items: [{ id: 'soap' }] }])
  })
})

describe('trip', () => {
  const start = [item('kale'), item('milk'), item('old', true)]
  const trip = syncTrip(EMPTY_TRIP, start)

  it('starts with unchecked items only', () => {
    const view = viewTrip(trip, start)
    expect(ids(view.toBuy)).toEqual(['kale', 'milk'])
    expect(view).toMatchObject({ inCart: [], left: 2, percent: 0 })
  })

  it('keeps a checked item in place until it settles, then moves it to the cart', () => {
    const items = [item('kale', true), item('milk'), item('old', true)]
    const before = viewTrip(syncTrip(trip, items), items)
    expect(ids(before.toBuy)).toEqual(['kale', 'milk'])
    expect(before).toMatchObject({ justCheckedIds: ['kale'], inCart: [], left: 1, percent: 50 })

    const after = viewTrip(settle(trip, before.justCheckedIds), items)
    expect(ids(after.toBuy)).toEqual(['milk'])
    expect(ids(after.inCart)).toEqual(['kale'])
  })

  it('puts an item back, and pauses again when it is checked a second time', () => {
    const putBack = syncTrip(settle(trip, ['kale']), start)
    expect(ids(viewTrip(putBack, start).toBuy)).toEqual(['kale', 'milk'])
    const again = [item('kale', true), item('milk')]
    expect(viewTrip(syncTrip(putBack, again), again).justCheckedIds).toEqual(['kale'])
  })

  it('picks up items someone else adds or unchecks during the trip', () => {
    const items = [...start.slice(0, 2), item('old'), item('new')]
    const next = syncTrip(trip, items)
    expect(ids(viewTrip(next, items).toBuy)).toEqual(['kale', 'milk', 'old', 'new'])
    const bought = items.map((i) => ({ ...i, isChecked: true }))
    expect(viewTrip(next, bought)).toMatchObject({ left: 0, percent: 100 })
  })

  it('returns the same trip when nothing changed', () => {
    expect(syncTrip(trip, start)).toBe(trip)
  })
})
