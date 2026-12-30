/** One reason a recipe is flagged: the ingredient, and whose list it is on. */
export interface Restriction {
  ingredient: string
  source: string
}

export interface RestrictionLists {
  household: string[]
  mine: string[]
  /** The filter still turned on from before there were lists. */
  oldFilter?: { name: string; blockedIngredients: string[] } | null
}

const RELATED: Record<string, string[]> = {
  sugar: ['honey', 'syrup', 'molasses'],
  milk: ['butter', 'cream', 'cheese', 'yogurt'],
  dairy: ['milk', 'butter', 'cream', 'cheese', 'yogurt'],
  gluten: ['wheat', 'flour', 'pasta', 'bread', 'barley', 'rye'],
  egg: ['mayonnaise'],
  nut: ['peanut', 'almond', 'walnut', 'cashew', 'pecan', 'pistachio', 'hazelnut'],
  peanut: ['groundnut'],
  soy: ['tofu', 'miso', 'tempeh', 'edamame'],
  shellfish: ['shrimp', 'prawn', 'crab', 'lobster', 'mussel', 'clam'],
  fish: ['salmon', 'tuna', 'cod', 'anchovy'],
  pork: ['bacon', 'ham', 'prosciutto'],
  banana: ['plantain'],
}

/** Names that count as the ingredient without saying so. Matched as whole words: "edam" is not "edamame". */
const KINDS: Record<string, string[]> = {
  cheese: [
    'asiago', 'bocconcini', 'boursin', 'brie', 'burrata', 'camembert', 'cheddar', 'colby', 'cotija', 'edam', 'emmental',
    'emmentaler', 'feta', 'fontina', 'gorgonzola', 'gouda', 'grana padano', 'gruyere', 'halloumi', 'havarti', 'manchego',
    'mascarpone', 'monterey jack', 'mozzarella', 'neufchatel', 'paneer', 'parm', 'parmesan', 'parmigiano', 'pecorino',
    'pepper jack', 'provolone', 'queso', 'ricotta', 'roquefort', 'stilton', 'taleggio',
  ],
}

/** Words that contain the ingredient's name but are something else. They must be on one line to count. */
const LOOKALIKES: Record<string, RegExp> = {
  pea: /chick[ -]?peas?(?![a-z])/g,
  butter: /butter(head)?[ -]lettuce|butternut/g,
  juice: /juiced(?![a-z])/g,
}

const tidy = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim()
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function singulars(word: string): string[] {
  if (word.length < 4 || !word.endsWith('s') || word.endsWith('ss')) return []
  if (word.endsWith('ies')) return [`${word.slice(0, -3)}y`, word.slice(0, -1)]
  if (word.endsWith('es')) return [word.slice(0, -2), word.slice(0, -1)]
  return [word.slice(0, -1)]
}

/** Finds the entry for a word, typed as singular or plural. */
function lookUp<T>(table: Record<string, T>, word: string): T | undefined {
  const name = [word, ...singulars(word)].find((key) => Object.hasOwn(table, key))
  return name === undefined ? undefined : table[name]
}

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/**
 * Whether a recipe's ingredients mention something to avoid. Matches parts of words, so
 * "milk" finds "buttermilk", and finds the singular or plural of what was typed.
 * "Cheese" also finds cheeses by name.
 */
export function mentions(ingredients: string, avoid: string): boolean {
  const word = tidy(plain(avoid))
  if (!word) return false
  // Taken out before lines are joined: butter on one line and lettuce on the next is still butter
  const lookalikes = lookUp(LOOKALIKES, word)
  const lines = plain(ingredients).toLowerCase()
  const text = tidy(lookalikes ? lines.replace(lookalikes, ' ') : lines)
  if (text.includes(word)) return true
  if (/[^aeiou]y$/.test(word) && text.includes(`${word.slice(0, -1)}ies`)) return true
  if (lookUp(KINDS, word)?.some((kind) => new RegExp(`(?<![a-z])${kind}(?![a-z])`).test(text))) return true
  // A shortened word must end where it does in the text, so "peas" does not find "peanut"
  return singulars(word).some((singular) => new RegExp(`${escapeRegExp(singular)}(?![a-z])`).test(text))
}

/** Everything in a recipe that this person avoids. An ingredient on several lists is named once. */
export function findRestricted(ingredients: string, { household, mine, oldFilter }: RestrictionLists): Restriction[] {
  const all: Restriction[] = [
    ...household.map((ingredient) => ({ ingredient, source: 'household' })),
    ...mine.map((ingredient) => ({ ingredient, source: 'you' })),
    ...(oldFilter?.blockedIngredients ?? []).map((ingredient) => ({ ingredient, source: oldFilter!.name })),
  ]
  const seen = new Set<string>()
  return all.filter(({ ingredient }) => {
    const key = tidy(ingredient)
    if (seen.has(key) || !mentions(ingredients, ingredient)) return false
    seen.add(key)
    return true
  })
}

/** Splits what was typed into ingredients: "Milk, brown  sugar" gives milk and brown sugar. */
export const parseIngredients = (typed: string): string[] => [...new Set(typed.split(/[,\n]/).map(tidy).filter(Boolean))]

/** Ingredients people often forget to add along with this one. */
export function relatedIngredients(typed: string): string[] {
  return lookUp(RELATED, tidy(typed)) ?? []
}
