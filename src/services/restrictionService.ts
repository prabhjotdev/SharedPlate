import {
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'
import type { OldDietaryFilter, RestrictionData, RestrictionOwner } from '../types'

// A household has one list for everyone and one per member. The rules check these ids.
const listRef = (householdId: string, owner: RestrictionOwner) =>
  doc(db, 'restrictions', `${householdId}_${owner ?? 'household'}`)

const listChange = (householdId: string, owner: RestrictionOwner, ingredients: unknown) => ({
  householdId,
  userId: owner,
  ingredients,
  updatedAt: serverTimestamp(),
})

/**
 * Real-time subscription to everything recipes are checked against. Calls onData only once the
 * server has confirmed all of it, because a missing list would make a recipe look safe.
 */
export function subscribeToRestrictions(
  householdId: string,
  userId: string,
  onData: (data: RestrictionData) => void,
  onError: () => void
): () => void {
  let lists: Pick<RestrictionData, 'household' | 'personal'> | undefined
  let oldFilters: OldDietaryFilter[] | undefined
  let activeFilterId: string | null | undefined

  const emit = () => {
    if (lists && oldFilters && activeFilterId !== undefined) onData({ ...lists, oldFilters, activeFilterId })
  }
  const failed = (error: unknown) => {
    console.error('Error loading restrictions:', error)
    onError()
  }
  const metadata = { includeMetadataChanges: true }
  const inHousehold = (name: string) => query(collection(db, name), where('householdId', '==', householdId))

  const stops = [
    onSnapshot(inHousehold('restrictions'), metadata, (snapshot) => {
      if (!lists && snapshot.metadata.fromCache) return onError()
      const next: typeof lists = { household: [], personal: {} }
      for (const { userId: owner, ingredients } of snapshot.docs.map((d) => d.data())) {
        if (owner) next.personal[owner] = ingredients
        else next.household = ingredients
      }
      lists = next
      emit()
    }, failed),
    onSnapshot(inHousehold('dietaryFilters'), metadata, (snapshot) => {
      if (!oldFilters && snapshot.metadata.fromCache) return onError()
      oldFilters = snapshot.docs.map((d) => ({
        id: d.id,
        name: d.data().name,
        blockedIngredients: d.data().blockedIngredients ?? [],
        handledBy: d.data().handledBy ?? [],
      }))
      emit()
    }, failed),
    onSnapshot(doc(db, 'userDietaryPreferences', `${householdId}_${userId}`), metadata, (snapshot) => {
      if (activeFilterId === undefined && snapshot.metadata.fromCache) return onError()
      activeFilterId = snapshot.data()?.activeDietaryFilterId ?? null
      emit()
    }, failed),
  ]
  return () => stops.forEach((stop) => stop())
}

export async function addRestrictions(householdId: string, owner: RestrictionOwner, ingredients: string[]): Promise<void> {
  await setDoc(listRef(householdId, owner), listChange(householdId, owner, arrayUnion(...ingredients)), { merge: true })
}

export async function removeRestriction(householdId: string, owner: RestrictionOwner, ingredient: string): Promise<void> {
  await setDoc(listRef(householdId, owner), listChange(householdId, owner, arrayRemove(ingredient)), { merge: true })
}

/**
 * Settles one of the filters used before there were lists. Moved to the household list it covers
 * everyone, so it can go. Otherwise it only counts as settled for this person: someone else may
 * still rely on it.
 */
export async function settleOldFilter(
  householdId: string,
  userId: string,
  filter: OldDietaryFilter,
  choice: 'household' | 'me' | 'none'
): Promise<void> {
  const batch = writeBatch(db)
  const filterRef = doc(db, 'dietaryFilters', filter.id)
  if (choice !== 'none' && filter.blockedIngredients.length > 0) {
    const owner = choice === 'household' ? null : userId
    const ingredients = filter.blockedIngredients.map((name) => name.trim().toLowerCase())
    batch.set(listRef(householdId, owner), listChange(householdId, owner, arrayUnion(...ingredients)), { merge: true })
  }
  if (choice === 'household') batch.delete(filterRef)
  else batch.update(filterRef, { handledBy: arrayUnion(userId) })
  await batch.commit()
}
