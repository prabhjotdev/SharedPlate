import { describe, expect, it } from 'vitest'
import { scaleIngredients } from './servingScaler'

describe('scaleIngredients', () => {
  it.each([
    ['whole number', '2 cups flour', 2, 4, '4 cups flour'],
    ['unicode fraction', '½ cup milk', 2, 4, '1 cup milk'],
    ['mixed number', '1 1/2 cups rice', 2, 4, '3 cups rice'],
    ['scaling down', '1 cup sugar', 4, 2, '½ cup sugar'],
    ['no quantity', 'Salt and pepper', 2, 6, 'Salt and pepper'],
  ])('%s', (_name, line, from, to, expected) => {
    expect(scaleIngredients(line, from, to)).toBe(expected)
  })

  it('scales each line and keeps blank lines', () => {
    expect(scaleIngredients('2 eggs\n\n1/4 tsp salt', 2, 4)).toBe('4 eggs\n\n½ tsp salt')
  })

  it('leaves the text alone when the servings match or are invalid', () => {
    expect(scaleIngredients('2 eggs', 2, 2)).toBe('2 eggs')
    expect(scaleIngredients('2 eggs', 0, 4)).toBe('2 eggs')
  })
})
