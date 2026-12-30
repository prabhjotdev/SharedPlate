import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppSelector } from '../../store'
import { useShoppingCategories, useToggleChecked } from '../../hooks/useShoppingList'
import { EMPTY_TRIP, groupByCategory, settle, syncTrip, viewTrip } from '../../utils/shoppingTrip'
import ShoppingTripRow from './ShoppingTripRow'

/** How long a checked item stays in place, so the list doesn't jump under the next tap. */
const SETTLE_DELAY_MS = 1000

const LIST_CLASS =
  'bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden'

/** Full-screen "Ready to shop" view: only what is left to buy. Shown by ShoppingListPage at /shopping/trip. */
export default function ShoppingTrip() {
  const navigate = useNavigate()
  const items = useAppSelector((state) => state.shopping.items)
  const categories = useShoppingCategories()
  const toggleChecked = useToggleChecked()
  const [cartOpen, setCartOpen] = useState(false)
  const [trip, setTrip] = useState(() => syncTrip(EMPTY_TRIP, items))

  const synced = syncTrip(trip, items)
  if (synced !== trip) setTrip(synced)

  const { toBuy, justCheckedIds, inCart, left, percent } = viewTrip(synced, items)

  // Restarts whenever another item is checked, so rows move only once tapping pauses.
  const pending = justCheckedIds.join(',')
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => setTrip((t) => settle(t, pending.split(','))), SETTLE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [pending])

  const finish = () => navigate('/shopping', { replace: true })

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-warm-50 dark:bg-gray-900">
      <header className="pt-safe bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-2xl mx-auto px-4 pt-2 pb-3.5">
          <div className="flex items-center gap-1">
            <button
              onClick={finish}
              aria-label="Back to shopping list"
              className="w-11 h-11 -ml-3 flex items-center justify-center rounded-full text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="flex-1 text-xl font-bold text-gray-900 dark:text-white">Shopping</h1>
            <span role="status" className="font-semibold text-primary-700 dark:text-primary-300">
              {left > 0 ? `${left} left` : 'All done'}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden" aria-hidden="true">
            <div className="h-full rounded-full bg-primary-500 transition-[width]" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="max-w-2xl mx-auto px-4 pt-4 pb-6">
          {toBuy.length === 0 && (
            <div className="flex flex-col items-center text-center py-10">
              <div className="w-22 h-22 mb-5 rounded-3xl flex items-center justify-center bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                <svg className="w-11 h-11" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">All done</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">You got everything on your list.</p>
            </div>
          )}

          <div className="space-y-5">
            {groupByCategory(toBuy, categories).map((group) => (
              <section key={group.id}>
                <h2 className="mb-2 text-sm font-semibold text-gray-600 dark:text-gray-300">{group.name}</h2>
                <div className={LIST_CLASS}>
                  {group.items.map((item) => (
                    <ShoppingTripRow key={item.id} item={item} onToggle={toggleChecked} />
                  ))}
                </div>
              </section>
            ))}
          </div>

          {inCart.length > 0 && (
            <section className="mt-5">
              <button
                onClick={() => setCartOpen(!cartOpen)}
                aria-expanded={cartOpen}
                className="w-full min-h-[48px] flex items-center justify-between font-semibold text-gray-600 dark:text-gray-300"
              >
                In cart ({inCart.length})
                <svg
                  className={`w-5 h-5 transition-transform ${cartOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {cartOpen && (
                <div className={LIST_CLASS}>
                  {inCart.map((item) => (
                    <ShoppingTripRow key={item.id} item={item} onToggle={toggleChecked} />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      <footer className="pb-safe bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <button
            onClick={finish}
            className={`w-full min-h-[52px] rounded-xl font-semibold transition-colors ${
              left > 0
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            {left > 0 ? 'Done shopping' : 'Back to list'}
          </button>
        </div>
      </footer>
    </div>
  )
}
