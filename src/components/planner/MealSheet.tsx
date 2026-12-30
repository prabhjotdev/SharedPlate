import type { ReactNode } from 'react'
import Sheet from '../ui/Sheet'

const ROW = 'w-full min-h-[52px] flex items-center text-left border-t border-gray-200 dark:border-gray-700'
const COLOR = {
  default: 'text-gray-900 dark:text-white',
  danger: 'text-red-700 dark:text-red-300',
}

interface MealSheetProps {
  title: string
  description?: string
  actions: { label: string; onClick: () => void; danger?: boolean }[]
  onClose: () => void
  children?: ReactNode
}

/** A sheet with a list of things to tap, and Cancel. */
export default function MealSheet({ title, description, actions, onClose, children }: MealSheetProps) {
  return (
    <Sheet title={title} description={description} onClose={onClose}>
      {children}
      {actions.map(({ label, onClick, danger }) => (
        <button key={label} onClick={onClick} className={`${ROW} ${COLOR[danger ? 'danger' : 'default']}`}>
          {label}
        </button>
      ))}
      <button onClick={onClose} className={`${ROW} text-gray-600 dark:text-gray-400`}>
        Cancel
      </button>
    </Sheet>
  )
}
