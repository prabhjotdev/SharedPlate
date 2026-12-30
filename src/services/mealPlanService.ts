import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from './firebase'
import type { MealPlanItem } from '../types'

// Real-time subscription to a household's planned meals. Returns an unsubscribe function.
// Dates are filtered by the caller, which avoids needing a composite index.
export function subscribeToMealPlan(
  householdId: string,
  onItems: (items: MealPlanItem[]) => void,
  onError: () => void
): () => void {
  let reachedServer = false
  return onSnapshot(
    query(collection(db, 'mealPlanItems'), where('householdId', '==', householdId)),
    // Needed to hear when the server confirms that an empty plan really is empty.
    { includeMetadataChanges: true },
    (snapshot) => {
      reachedServer = reachedServer || !snapshot.metadata.fromCache
      // Offline before the first load: Firestore reports "empty", which would look like a lost plan.
      if (!reachedServer && snapshot.empty) {
        onError()
        return
      }
      onItems(
        snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
          createdAt: docSnap.data().createdAt?.toDate(),
        })) as MealPlanItem[]
      )
    },
    (error) => {
      console.error('Error fetching meal plan:', error)
      onError()
    }
  )
}

export async function fetchMealsOn(householdId: string, date: string): Promise<MealPlanItem[]> {
  const snapshot = await getDocs(
    query(collection(db, 'mealPlanItems'), where('householdId', '==', householdId), where('date', '==', date))
  )
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })) as MealPlanItem[]
}

export async function addMealPlanItem(item: Omit<MealPlanItem, 'id' | 'createdAt'>): Promise<void> {
  await addDoc(collection(db, 'mealPlanItems'), { ...item, createdAt: serverTimestamp() })
}

export async function removeMealPlanItem(itemId: string): Promise<void> {
  await deleteDoc(doc(db, 'mealPlanItems', itemId))
}
