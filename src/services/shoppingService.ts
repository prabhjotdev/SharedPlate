import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  writeBatch,
  onSnapshot,
} from 'firebase/firestore'
import { db } from './firebase'
import { planRecipeLines } from '../utils/shoppingMerge'
import type { ShoppingItem, CustomCategory } from '../types'

// Default categories (used for display order and names)
export const DEFAULT_CATEGORIES = [
  { id: 'produce', name: 'Produce' },
  { id: 'fruits', name: 'Fruits' },
  { id: 'dairy', name: 'Dairy' },
  { id: 'meat', name: 'Meat & Seafood' },
  { id: 'bakery', name: 'Bakery' },
  { id: 'frozen', name: 'Frozen' },
  { id: 'pantry', name: 'Pantry' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'snacks', name: 'Snacks' },
  { id: 'household', name: 'Household' },
  { id: 'other', name: 'Other' },
]

// Add a shopping item
export async function addShoppingItemToFirestore(
  item: Omit<ShoppingItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  // Filter out undefined values as Firestore doesn't support them
  const cleanItem = Object.fromEntries(
    Object.entries(item).filter(([_, value]) => value !== undefined)
  )

  const itemRef = await addDoc(collection(db, 'shoppingItems'), {
    ...cleanItem,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return itemRef.id
}

// Update a shopping item
export async function updateShoppingItemInFirestore(
  itemId: string,
  updates: Partial<ShoppingItem>
): Promise<void> {
  // Filter out undefined values as Firestore doesn't support them
  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([_, value]) => value !== undefined)
  )

  const itemRef = doc(db, 'shoppingItems', itemId)
  await updateDoc(itemRef, {
    ...cleanUpdates,
    updatedAt: serverTimestamp(),
  })
}

// Delete a shopping item
export async function deleteShoppingItemFromFirestore(itemId: string): Promise<void> {
  const itemRef = doc(db, 'shoppingItems', itemId)
  await deleteDoc(itemRef)
}

// Toggle item checked status
export async function toggleShoppingItemChecked(itemId: string, isChecked: boolean): Promise<void> {
  const itemRef = doc(db, 'shoppingItems', itemId)
  await updateDoc(itemRef, {
    isChecked,
    updatedAt: serverTimestamp(),
  })
}

// Toggle item favorite status
export async function toggleShoppingItemFavorite(itemId: string, isFavorite: boolean): Promise<void> {
  const itemRef = doc(db, 'shoppingItems', itemId)
  await updateDoc(itemRef, {
    isFavorite,
    updatedAt: serverTimestamp(),
  })
}

// Clear all checked items for a household
export async function clearCheckedItemsFromFirestore(householdId: string, items: ShoppingItem[]): Promise<void> {
  const batch = writeBatch(db)
  const checkedItems = items.filter(item => item.isChecked && item.householdId === householdId)

  checkedItems.forEach(item => {
    const itemRef = doc(db, 'shoppingItems', item.id)
    batch.delete(itemRef)
  })

  await batch.commit()
}

// Uncheck all items for a household (reset list)
export async function uncheckAllItemsInFirestore(householdId: string, items: ShoppingItem[]): Promise<void> {
  const batch = writeBatch(db)
  const householdItems = items.filter(item => item.householdId === householdId)

  householdItems.forEach(item => {
    const itemRef = doc(db, 'shoppingItems', item.id)
    batch.update(itemRef, {
      isChecked: false,
      updatedAt: serverTimestamp(),
    })
  })

  await batch.commit()
}

// Add a custom category
export async function addCustomCategoryToFirestore(
  category: Omit<CustomCategory, 'id' | 'createdAt'>
): Promise<string> {
  const categoryRef = await addDoc(collection(db, 'shoppingCategories'), {
    ...category,
    createdAt: serverTimestamp(),
  })
  return categoryRef.id
}

// Delete a custom category
export async function deleteCustomCategoryFromFirestore(categoryId: string): Promise<void> {
  const categoryRef = doc(db, 'shoppingCategories', categoryId)
  await deleteDoc(categoryRef)
}

// Add items from a recipe's ingredients. Lines already on the list are counted up, not repeated.
export async function addRecipeIngredientsToShoppingList(
  ingredients: string[],
  householdId: string,
  addedBy: string,
  addedByName?: string
): Promise<void> {
  const existing = await getDocs(query(collection(db, 'shoppingItems'), where('householdId', '==', householdId)))
  const items = existing.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })) as ShoppingItem[]
  const { create, update } = planRecipeLines(items, ingredients)
  const batch = writeBatch(db)

  update.forEach(({ id, quantity }) => {
    batch.update(doc(db, 'shoppingItems', id), { quantity, isChecked: false, updatedAt: serverTimestamp() })
  })

  create.forEach(({ name, quantity }) => {
    const itemRef = doc(collection(db, 'shoppingItems'))
    batch.set(itemRef, {
      name,
      quantity,
      category: 'other',
      isChecked: false,
      isFavorite: false,
      addedBy,
      addedByName,
      householdId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  })

  await batch.commit()
}

// Real-time subscription to a household's items and custom categories. Returns an unsubscribe function.
export function subscribeToShoppingList(
  householdId: string,
  handlers: {
    onItems: (items: ShoppingItem[]) => void
    onCategories: (categories: CustomCategory[]) => void
    onError: () => void
  }
): () => void {
  const ownedByHousehold = where('householdId', '==', householdId)
  let reachedServer = false

  const unsubscribeItems = onSnapshot(
    query(collection(db, 'shoppingItems'), ownedByHousehold),
    // Needed to hear when the server confirms that an empty list really is empty.
    { includeMetadataChanges: true },
    (snapshot) => {
      reachedServer = reachedServer || !snapshot.metadata.fromCache
      // Offline before the first load: Firestore reports "empty", which would look like a lost list.
      if (!reachedServer && snapshot.empty) {
        handlers.onError()
        return
      }
      handlers.onItems(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
        })) as ShoppingItem[]
      )
    },
    (error) => {
      console.error('Failed to load shopping items:', error)
      handlers.onError()
    }
  )

  const unsubscribeCategories = onSnapshot(
    query(collection(db, 'shoppingCategories'), ownedByHousehold),
    (snapshot) => {
      handlers.onCategories(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        })) as CustomCategory[]
      )
    },
    (error) => console.error('Failed to load shopping categories:', error)
  )

  return () => {
    unsubscribeItems()
    unsubscribeCategories()
  }
}
