import type { ShoppingItem } from '../../types'

interface ShoppingTripRowProps {
  item: ShoppingItem
  onToggle: (item: ShoppingItem) => void
}

/** One large row: tapping anywhere on it checks or unchecks the item. */
export default function ShoppingTripRow({ item, onToggle }: ShoppingTripRowProps) {
  const { name, quantity, note, isChecked } = item
  return (
    <button
      role="checkbox"
      aria-checked={isChecked}
      onClick={() => onToggle(item)}
      className="w-full min-h-[60px] flex items-center gap-3 px-4 py-2 text-left text-lg border-b last:border-b-0 border-gray-200 dark:border-gray-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-500"
    >
      <span
        className={`w-[30px] h-[30px] rounded-full border-2 flex items-center justify-center flex-shrink-0 text-white transition-colors ${
          isChecked ? 'bg-green-600 border-green-600' : 'border-gray-400 dark:border-gray-500'
        }`}
      >
        {isChecked && (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
      <span className="flex-1 min-w-0 break-words">
        <span
          className={`font-medium ${
            isChecked ? 'line-through text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'
          }`}
        >
          {name}
        </span>
        {quantity && <span className="ml-2 text-base text-gray-600 dark:text-gray-400">{quantity}</span>}
        {note && <span className="block text-sm text-gray-600 dark:text-gray-400">{note}</span>}
      </span>
    </button>
  )
}
