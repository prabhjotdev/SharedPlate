import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  setLogLevel,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

setLogLevel('silent')

let env: RulesTestEnvironment

const member = (uid: string, role = 'member') => ({
  uid,
  email: `${uid}@example.com`,
  displayName: null,
  role,
  permission: 'full',
  joinedAt: Timestamp.fromMillis(0),
})
const as = (uid: string) => env.authenticatedContext(uid, { email: `${uid}@example.com` }).firestore()
const signedOut = () => env.unauthenticatedContext().firestore()

// The write joinHouseholdWithCode makes, with optional tampering.
const join = (uid: string, code: string, changes: object = {}, householdId = 'h1') =>
  updateDoc(doc(as(uid), `households/${householdId}`), {
    members: arrayUnion(member(uid)),
    memberUids: arrayUnion(uid),
    joinedWith: { uid, code },
    ...changes,
  })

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
    await setDoc(doc(db, 'households/h1'), { name: 'Home', members: [member('alex', 'owner')], memberUids: ['alex'] })
    await setDoc(doc(db, 'households/h2'), { name: 'Other', members: [member('kim', 'owner')], memberUids: ['kim', 'both'] })
    await setDoc(doc(db, 'inviteCodes/GOOD22'), { code: 'GOOD22', householdId: 'h1', used: false })
    await setDoc(doc(db, 'inviteCodes/USED22'), { code: 'USED22', householdId: 'h1', used: true })
    await setDoc(doc(db, 'userDietaryPreferences/h1_alex'), { userId: 'alex' })
  })
})

describe('sign-up', () => {
  it('a new user looks up and registers their own email', async () => {
    await assertSucceeds(getDoc(doc(as('new'), 'allowedUsers/new@example.com')))
    await assertSucceeds(setDoc(doc(as('new'), 'allowedUsers/new@example.com'), { uid: 'new' }))
  })

  it('nobody registers or looks up someone else', async () => {
    await assertFails(setDoc(doc(as('new'), 'allowedUsers/alex@example.com'), { uid: 'new' }))
    await assertFails(setDoc(doc(as('new'), 'allowedUsers/new@example.com'), { uid: 'alex' }))
    await assertFails(getDoc(doc(as('new'), 'allowedUsers/alex@example.com')))
    await assertFails(getDocs(collection(as('new'), 'allowedUsers')))
    await assertFails(getDoc(doc(signedOut(), 'allowedUsers/new@example.com')))
  })

  it('a preference that does not exist yet can be read; another user’s cannot', async () => {
    await assertSucceeds(getDoc(doc(as('new'), 'userDietaryPreferences/h1_new')))
    await assertFails(getDoc(doc(as('new'), 'userDietaryPreferences/h1_alex')))
    await assertFails(getDoc(doc(signedOut(), 'userDietaryPreferences/h1_new')))
  })
})

describe('households', () => {
  it('members find their household; others see nothing', async () => {
    const mine = (uid: string) =>
      getDocs(query(collection(as(uid), 'households'), where('memberUids', 'array-contains', uid)))
    expect((await assertSucceeds(mine('alex'))).size).toBe(1)
    expect((await assertSucceeds(mine('new'))).size).toBe(0)
    await assertFails(getDocs(collection(as('new'), 'households')))
    await assertFails(getDoc(doc(as('new'), 'households/h1')))
    await assertFails(getDoc(doc(signedOut(), 'households/h1')))
  })

  it('a new household starts with only its creator', async () => {
    await assertSucceeds(setDoc(doc(as('new'), 'households/h3'), { memberUids: ['new'], members: [member('new', 'owner')] }))
    await assertFails(setDoc(doc(as('new'), 'households/h4'), { memberUids: ['new', 'alex'], members: [] }))
  })
})

describe('joining', () => {
  it('works with a valid code', async () => {
    await assertSucceeds(getDoc(doc(as('new'), 'inviteCodes/GOOD22')))
    await assertSucceeds(join('new', 'GOOD22'))
    await assertSucceeds(getDoc(doc(as('new'), 'households/h1')))
  })

  it('fails with an unknown, used or other household’s code', async () => {
    await assertFails(join('new', 'NOPE22'))
    await assertFails(join('new', 'USED22'))
    await assertFails(join('new', 'GOOD22', {}, 'h2'))
  })

  it('cannot reuse the code an earlier member joined with', async () => {
    await assertSucceeds(join('new', 'GOOD22'))
    const target = doc(as('stranger'), 'households/h1')
    const membership = { members: arrayUnion(member('stranger')), memberUids: arrayUnion('stranger') }
    await assertFails(updateDoc(target, membership))
    await assertFails(updateDoc(target, { ...membership, 'joinedWith.uid': 'stranger', 'joinedWith.code': 'NOPE22' }))
  })

  it('cannot change anything else on the way in', async () => {
    await assertFails(join('new', 'GOOD22', { name: 'Mine now' }))
    await assertFails(join('new', 'GOOD22', { members: arrayUnion(member('new', 'owner')) }))
    await assertFails(join('new', 'GOOD22', { members: [member('new')] }))
    await assertFails(join('new', 'GOOD22', { memberUids: ['new'] }))
  })
})

describe('invite codes', () => {
  it('members list theirs; others cannot search', async () => {
    const list = (uid: string) => getDocs(query(collection(as(uid), 'inviteCodes'), where('householdId', '==', 'h1')))
    await assertSucceeds(list('alex'))
    await assertFails(list('new'))
    await assertFails(getDoc(doc(signedOut(), 'inviteCodes/GOOD22')))
  })

  it('cannot be created for, or pointed at, another household', async () => {
    await assertFails(setDoc(doc(as('alex'), 'inviteCodes/MINE22'), { householdId: 'h2', used: false }))
    await assertFails(updateDoc(doc(as('alex'), 'inviteCodes/GOOD22'), { householdId: 'h2' }))
  })
})

it.each(['sharedRecipes', 'shoppingItems', 'shoppingCategories', 'dietaryFilters'])(
  '%s can be edited but not moved to another household',
  async (name) => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), `${name}/x`), { householdId: 'h2' })
      await updateDoc(doc(ctx.firestore(), 'households/h1'), { memberUids: ['alex', 'both'] })
    })
    await assertSucceeds(updateDoc(doc(as('both'), `${name}/x`), { title: 'New' }))
    await assertFails(updateDoc(doc(as('both'), `${name}/x`), { householdId: 'h1' }))
  },
)
