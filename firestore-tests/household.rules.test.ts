import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import { deleteDoc, doc, getDoc, setDoc, setLogLevel, updateDoc } from 'firebase/firestore'

// Expected permission denials would otherwise flood the output.
setLogLevel('silent')

let env: RulesTestEnvironment

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-sharedplate',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  })
})
afterAll(async () => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'households/h1'), { name: 'Home', memberUids: ['alex', 'sam'] })
    for (const name of SHARED) await setDoc(doc(db, `${name}/x1`), { householdId: 'h1' })
    await setDoc(doc(db, 'libraryRecipes/l1'), { title: 'Soup' })
  })
})

const as = (uid: string) => env.authenticatedContext(uid).firestore()
const signedOut = () => env.unauthenticatedContext().firestore()

// Every collection scoped to a household by `householdId`.
const SHARED = [
  'sharedRecipes',
  'shoppingItems',
  'shoppingCategories',
  'dietaryFilters',
  'recipeCategories',
  'mealPlanItems',
]

describe.each(SHARED)('%s', (name) => {
  it('members read, create and delete', async () => {
    await assertSucceeds(getDoc(doc(as('sam'), `${name}/x1`)))
    await assertSucceeds(setDoc(doc(as('sam'), `${name}/x2`), { householdId: 'h1' }))
    await assertSucceeds(deleteDoc(doc(as('sam'), `${name}/x1`)))
  })

  it('strangers cannot read, create or delete', async () => {
    await assertFails(getDoc(doc(as('stranger'), `${name}/x1`)))
    await assertFails(setDoc(doc(as('stranger'), `${name}/x2`), { householdId: 'h1' }))
    await assertFails(deleteDoc(doc(as('stranger'), `${name}/x1`)))
  })

  it('signed-out visitors read nothing', async () => {
    await assertFails(getDoc(doc(signedOut(), `${name}/x1`)))
  })
})

describe('libraryRecipes', () => {
  it('is read-only for signed-in users', async () => {
    await assertSucceeds(getDoc(doc(as('sam'), 'libraryRecipes/l1')))
    await assertFails(updateDoc(doc(as('sam'), 'libraryRecipes/l1'), { title: 'Stew' }))
    await assertFails(getDoc(doc(signedOut(), 'libraryRecipes/l1')))
  })
})
