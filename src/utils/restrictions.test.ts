import { describe, expect, it } from 'vitest'
import { findRestricted, mentions, parseIngredients, relatedIngredients } from './restrictions'

const MUFFINS = '2 ripe bananas\n1 cup oats\n2 eggs\n1/2 cup Brown  Sugar\n1 cup milk'

describe('mentions', () => {
  it.each([
    [MUFFINS, 'banana'],
    [MUFFINS, 'BANANA '],
    [MUFFINS, 'brown sugar'],
    ['1 cup buttermilk', 'milk'],
    ['3 tbsp peanut butter', 'peanuts'],
    ['1 egg', 'eggs'],
    ['1 tomato, diced', 'tomatoes'],
    ['1 strawberry', 'strawberries'],
    ['200 g strawberries', 'strawberry'],
    ['1 cookie', 'cookies'],
    ['1 egg (large)', 'egg ('],
  ])('finds %j when avoiding %j', (text, avoid) => expect(mentions(text, avoid)).toBe(true))

  it.each([
    ['3 tbsp peanut butter', 'peas'],
    ['1 eggplant', 'eggs'],
    ['1 cup oats', 'milk'],
    ['1 cup oats', ' '],
  ])('does not find %j when avoiding %j', (text, avoid) => expect(mentions(text, avoid)).toBe(false))
})

describe('findRestricted', () => {
  it('checks the household and personal lists together and says which', () => {
    expect(findRestricted(MUFFINS, { household: ['sugar'], mine: ['banana', 'peanut'] })).toEqual([
      { ingredient: 'sugar', source: 'household' },
      { ingredient: 'banana', source: 'you' },
    ])
  })

  it('names an ingredient once, as the household’s, when it is on both lists', () => {
    expect(findRestricted(MUFFINS, { household: ['milk'], mine: ['Milk'] })).toEqual([{ ingredient: 'milk', source: 'household' }])
  })

  it('keeps warning about a filter that has not been moved to a list', () => {
    const oldFilter = { name: 'Nut-free', blockedIngredients: ['peanut', 'almond'] }
    expect(findRestricted('almond\npeanut butter', { household: [], mine: [], oldFilter })).toEqual([
      { ingredient: 'peanut', source: 'Nut-free' },
      { ingredient: 'almond', source: 'Nut-free' },
    ])
  })

  it('flags nothing when the lists are empty', () => {
    expect(findRestricted(MUFFINS, { household: [], mine: [], oldFilter: null })).toEqual([])
  })
})

it('splits typed ingredients on commas', () => {
  expect(parseIngredients(' Milk, brown   sugar,, milk ')).toEqual(['milk', 'brown sugar'])
})

it('suggests related ingredients for singular and plural words', () => {
  expect(relatedIngredients('Milk')).toContain('cheese')
  expect(relatedIngredients('eggs')).toEqual(['mayonnaise'])
  expect(relatedIngredients('constructor')).toEqual([])
})
