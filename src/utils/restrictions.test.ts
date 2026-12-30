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
    ['4 slices fresh Mozzarella', 'cheese'],
    ['50 g Gruyère, grated', 'cheeses'],
    ['1/4 cup grated parmesan', 'cheese'],
    ['1 can chickpeas\n1 cup peas', 'peas'],
    ['1 cup chickpeas', 'chickpea'],
    ['1 head butter lettuce\n1 tbsp butter', 'butter'],
    ['2 tbsp butter\nlettuce, shredded', 'butter'],
    ['1 tbsp butter, lettuce leaves', 'butter'],
    ['1 lemon, juiced\n1 cup orange juice', 'juice'],
    ['1 butternut squash', 'butternut squash'],
    ['4 salmon fillets', 'fish'],
    ['3 anchovies', 'fish'],
    ['1 tsp Worcestershire sauce', 'fish'],
    ['1 lb shrimp', 'seafood'],
    ['2 tins sardines', 'seafood'],
    ['1 dozen oysters', 'shellfish'],
    ['1 cup milk', 'dairy'],
    ['1/2 cup crème fraîche', 'dairy'],
    ['1 cup paneer', 'dairy'],
    ['1 can coconut milk\n1 tbsp butter', 'dairy'],
    ['1 cup oat\nmilk', 'dairy'],
    ['1/2 cup almonds', 'nuts'],
    ['1/4 cup cashews', 'tree nuts'],
    ['2 tbsp soy sauce', 'gluten'],
    ['1 cup rice flour\n1 cup flour', 'gluten'],
    ['200 g penne', 'pasta'],
    ['4 slices bacon', 'pork'],
    ['1 lb ground turkey', 'meat'],
    ['1 block tofu', 'soy'],
    ['2 tbsp mayo', 'eggs'],
    ['2 tbsp pesto', 'nuts'],
    ['1/2 cup tzatziki', 'dairy'],
    ['1 slice toast', 'gluten'],
  ])('finds %j when avoiding %j', (text, avoid) => expect(mentions(text, avoid)).toBe(true))

  it.each([
    ['3 tbsp peanut butter', 'peas'],
    ['1 eggplant', 'eggs'],
    ['1 cup oats', 'milk'],
    ['1 cup oats', ' '],
    ['1 cup edamame', 'cheese'],
    ['2 cans chickpeas, drained', 'peas'],
    ['1/2 cup chick pea flour', 'pea'],
    ['1 head butter lettuce', 'butter'],
    ['1 butternut squash', 'butter'],
    ['2 lemons, juiced and zested', 'juice'],
    ['1 can coconut milk\n2 tbsp peanut butter', 'dairy'],
    ['1/2 tsp nutmeg\n2 tbsp nutritional yeast', 'nuts'],
    ['1/2 cup almond flour\n6 corn tortillas', 'gluten'],
    ['1 cup oyster mushrooms', 'shellfish'],
    ['50 g goat cheese', 'meat'],
    ['4 chicken sausages', 'pork'],
    ['1 graham slice', 'pork'],
    ['1 cup steel-cut oats', 'fish'],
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
  expect(relatedIngredients('sugars')).toContain('honey')
  // Already covered by the word itself
  expect(relatedIngredients('eggs')).toEqual([])
  expect(relatedIngredients('dairy')).toEqual([])
  expect(relatedIngredients('constructor')).toEqual([])
})
