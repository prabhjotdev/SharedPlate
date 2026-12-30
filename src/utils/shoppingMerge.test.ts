import { describe, expect, it } from 'vitest'
import type { ShoppingItem } from '../types'
import { mergeIntoList, planRecipeLines } from './shoppingMerge'

const item = (over: Partial<ShoppingItem>) =>
  ({ id: 'milk', name: 'Milk', quantity: '2 L', category: 'dairy', isChecked: false, isFavorite: false, ...over }) as ShoppingItem
const entry = (over = {}) => ({ name: 'Milk', quantity: '', category: 'other', note: undefined, ...over })
const changes = (existing: ShoppingItem, added = {}) => mergeIntoList([existing], entry(added))?.changes

describe('adding an item', () => {
  it('needs a new item when the name is not on the list', () => {
    expect(mergeIntoList([item({})], entry({ name: 'Oat milk' }))).toBeNull()
  })

  it('finds the item despite capitals and spaces, and changes nothing without a new amount', () => {
    expect(changes(item({}), { name: ' milk ' })).toEqual({})
    expect(changes(item({}), { quantity: '2 l' })).toEqual({})
  })

  it('keeps both amounts and notes when they differ', () => {
    expect(changes(item({ note: 'Organic' }), { quantity: '1 L', note: 'For cake' })).toEqual({
      quantity: '2 L + 1 L',
      note: 'Organic; For cake',
    })
  })

  it('puts a checked item back, with the new amount if there is one', () => {
    expect(changes(item({ isChecked: true }))).toEqual({ isChecked: false })
    expect(changes(item({ isChecked: true }), { quantity: '1 L' })).toEqual({ isChecked: false, quantity: '1 L' })
  })

  it('prefers the copy that is still to buy', () => {
    const items = [item({ id: 'old', isChecked: true }), item({ id: 'current' })]
    expect(mergeIntoList(items, entry())?.item.id).toBe('current')
  })

  it('moves the item only when a category was picked', () => {
    expect(changes(item({}), { category: 'frozen' })).toEqual({ category: 'frozen' })
  })
})

describe('adding a recipe', () => {
  const stock = (over: Partial<ShoppingItem>) => item({ id: 'stock', name: '2 cups stock', quantity: '', ...over })

  it('counts up instead of adding a second row', () => {
    expect(planRecipeLines([stock({})], ['2 cups stock', '1 onion'])).toEqual({
      create: [{ name: '1 onion', quantity: '' }],
      update: [{ id: 'stock', quantity: '× 2' }],
    })
    expect(planRecipeLines([stock({ quantity: '× 2' })], ['2 cups stock']).update[0].quantity).toBe('× 3')
  })

  it('starts over when the item was already bought', () => {
    expect(planRecipeLines([stock({ isChecked: true, quantity: '× 2' })], ['2 cups stock']).update).toEqual([
      { id: 'stock', quantity: '' },
    ])
  })

  it('leaves an amount someone typed alone and adds a separate item', () => {
    expect(planRecipeLines([stock({ quantity: 'big carton' })], ['2 cups stock'])).toEqual({
      create: [{ name: '2 cups stock', quantity: '' }],
      update: [],
    })
  })

  it('counts a line the recipe itself repeats', () => {
    expect(planRecipeLines([], ['Salt', ' ', 'salt']).create).toEqual([{ name: 'Salt', quantity: '× 2' }])
  })
})
