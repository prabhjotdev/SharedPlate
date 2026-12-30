import type { ShoppingItem } from '../../types'

interface ShoppingItemRowProps {
  item: ShoppingItem
  onToggle: (item: ShoppingItem) => void
  onEdit: (item: ShoppingItem) => void
}

/** The circle checks the item; the rest of the row opens it. */
export default function ShoppingItemRow({ item, onToggle, onEdit }: ShoppingItemRowProps) {
  const { name, quantity, note, isChecked, isFavorite } = item
  return (
    <div className="flex items-stretch pl-1.5 pr-4 border-b last:border-b-0 border-gray-200 dark:border-gray-700">
      <button
        role="checkbox"
        aria-checked={isChecked}
        aria-label={name}
        onClick={() => onToggle(item)}
        className="w-11 min-h-[50px] flex-shrink-0 flex items-center justify-center"
      >
        <span
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-white transition-colors ${
            isChecked ? 'bg-green-600 border-green-600' : 'border-gray-400 dark:border-gray-500'
          }`}
        >
          {isChecked && (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </button>
      <button onClick={() => onEdit(item)} aria-label={`Edit ${name}`} className="flex-1 min-w-0 py-2 pl-1 text-left">
        <span
          className={`font-medium break-words ${
            isChecked ? 'line-through text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-white'
          }`}
        >
          {name}
        </span>
        {quantity && <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">{quantity}</span>}
        {isFavorite && (
          <svg className="inline w-4 h-4 ml-2 -mt-1 text-yellow-500" fill="currentColor" viewBox="0 0 24 24" role="img" aria-label="Favorite">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        )}
        {note && <span className="block text-sm truncate text-gray-600 dark:text-gray-400">{note}</span>}
      </button>
    </div>
  )
}
