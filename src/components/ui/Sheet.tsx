import { useEffect, useId } from 'react'
import type { ReactNode } from 'react'

interface SheetProps {
  title: string
  description?: string
  role?: 'dialog' | 'alertdialog'
  onClose: () => void
  children: ReactNode
}

/** Slides over the page: at the bottom on phones, centred on larger screens. Escape or a tap outside closes it. */
export default function Sheet({ title, description, role = 'dialog', onClose, children }: SheetProps) {
  const id = useId()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-text` : undefined}
        className="bg-white dark:bg-gray-800 w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl pb-safe"
      >
        <div className="px-5 py-6">
          <h2 id={`${id}-title`} className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
          {description && (
            <p id={`${id}-text`} className="mt-1 text-gray-600 dark:text-gray-300">
              {description}
            </p>
          )}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  )
}
