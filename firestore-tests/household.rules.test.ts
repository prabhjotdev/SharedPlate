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
  'householdLibrary',
]

describe.each(SHARED)('%s', (name) => {
  it('members read, create and delete', async () => {
    await assertSucceeds(getDoc(doc(as('sam'), `${name}/x1`)))
    await assertSucceeds(setDoc(doc(as('sam'), `${name}/x2`), { householdId: 'h1', addedBy: 'sam' }))
    await assertSucceeds(deleteDoc(doc(as('sam'), `${name}/x1`)))
  })

  it('strangers cannot read, create or delete', async () => {
    await assertFails(getDoc(doc(as('stranger'), `${name}/x1`)))
    await assertFails(setDoc(doc(as('stranger'), `${name}/x2`), { householdId: 'h1', addedBy: 'stranger' }))
    await assertFails(deleteDoc(doc(as('stranger'), `${name}/x1`)))
  })

  it('signed-out visitors read nothing', async () => {
    await assertFails(getDoc(doc(signedOut(), `${name}/x1`)))
  })
})

describe('mealPlanItems', () => {
  const add = (uid: string, id: string, meal: object) =>
    setDoc(doc(as(uid), `mealPlanItems/${id}`), { householdId: 'h1', addedBy: uid, ...meal })
  const remove = (uid: string, id: string) => deleteDoc(doc(as(uid), `mealPlanItems/${id}`))

  it('members plan for themselves or everyone, not for someone else', async () => {
    await assertSucceeds(add('sam', 'mine', { forUserId: 'sam' }))
    await assertSucceeds(add('sam', 'shared', { forUserId: null }))
    await assertFails(add('sam', 'theirs', { forUserId: 'alex' }))
    await assertFails(add('sam', 'posing', { addedBy: 'alex' }))
  })

  it('members remove their own and shared meals only', async () => {
    await add('alex', 'own', { forUserId: 'alex' })
    await add('alex', 'shared', { forUserId: null })
    await add('alex', 'older', {})
    await assertFails(remove('sam', 'own'))
    await assertFails(remove('sam', 'older'))
    await assertSucceeds(remove('sam', 'shared'))
    await assertSucceeds(remove('alex', 'own'))
    await assertSucceeds(remove('alex', 'older'))
  })

  it('nobody turns a meal into someone else’s', async () => {
    await add('alex', 'own', { forUserId: 'alex' })
    await assertFails(updateDoc(doc(as('sam'), 'mealPlanItems/own'), { forUserId: null }))
  })
})

describe('householdLibrary', () => {
  it('records who really added a recipe, and is not edited or moved', async () => {
    const add = (addedBy: string) => setDoc(doc(as('sam'), 'householdLibrary/new'), { householdId: 'h1', addedBy })
    await assertFails(add('alex'))
    await assertSucceeds(add('sam'))
    await assertFails(updateDoc(doc(as('sam'), 'householdLibrary/new'), { title: 'Other' }))
  })
})

describe('libraryRecipes', () => {
  it('is read-only for signed-in users', async () => {
    await assertSucceeds(getDoc(doc(as('sam'), 'libraryRecipes/l1')))
    await assertFails(updateDoc(doc(as('sam'), 'libraryRecipes/l1'), { title: 'Stew' }))
    await assertFails(getDoc(doc(signedOut(), 'libraryRecipes/l1')))
  })
})
