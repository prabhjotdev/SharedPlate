import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  setLogLevel,
  where,
} from 'firebase/firestore'

setLogLevel('silent')

let env: RulesTestEnvironment
const as = (uid: string) => env.authenticatedContext(uid, { email: `${uid}@example.com` }).firestore()

// The write restrictionService makes, with optional tampering.
const save = (uid: string, listId: string, userId: string | null, changes: object = {}) =>
  setDoc(
    doc(as(uid), `restrictions/${listId}`),
    { householdId: 'h1', userId, ingredients: arrayUnion('sugar'), updatedAt: serverTimestamp(), ...changes },
    { merge: true },
  )

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-sharedplate',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'households/h1'), { memberUids: ['alex', 'sam'] })
    await setDoc(doc(db, 'households/h2'), { memberUids: ['alex', 'other'] })
    await setDoc(doc(db, 'restrictions/h1_sam'), { householdId: 'h1', userId: 'sam', ingredients: ['peanut'] })
  })
})

it('any member creates and edits the household list; outsiders cannot', async () => {
  await assertSucceeds(save('alex', 'h1_household', null))
  await assertSucceeds(save('sam', 'h1_household', null, { ingredients: arrayRemove('sugar') }))
  await assertFails(save('other', 'h1_household', null))
})

it('people create and edit only their own personal list', async () => {
  await assertSucceeds(save('alex', 'h1_alex', 'alex'))
  await assertSucceeds(save('sam', 'h1_sam', 'sam'))
  await assertFails(save('alex', 'h1_sam', 'sam'))
  await assertFails(save('alex', 'h1_sam', 'alex'))
  await assertFails(save('alex', 'h1_sam', null))
  await assertFails(save('other', 'h1_other', 'other'))
})

it('members read every list in their household only', async () => {
  const read = (uid: string) => getDocs(query(collection(as(uid), 'restrictions'), where('householdId', '==', 'h1')))
  expect((await assertSucceeds(read('alex'))).size).toBe(1)
  await assertFails(read('other'))
  await assertFails(getDocs(collection(as('alex'), 'restrictions')))
  await assertFails(getDocs(query(collection(env.unauthenticatedContext().firestore(), 'restrictions'), where('householdId', '==', 'h1'))))
})

it('a list keeps its shape, id and household, and is never deleted', async () => {
  await assertFails(save('alex', 'anything', null))
  await assertFails(save('alex', 'h1_household', 'alex'))
  await assertFails(save('alex', 'h1_household', null, { ingredients: 'sugar' }))
  await assertFails(save('alex', 'h1_household', null, { extra: true }))
  await assertSucceeds(save('alex', 'h1_alex', 'alex'))
  await assertFails(save('alex', 'h1_alex', 'alex', { householdId: 'h2' }))
  await assertFails(deleteDoc(doc(as('sam'), 'restrictions/h1_sam')))
})
