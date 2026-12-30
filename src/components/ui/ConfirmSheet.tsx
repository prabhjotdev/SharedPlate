import { useEffect, useId } from 'react'

interface ConfirmSheetProps {
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmSheet({
  title,
  description,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmSheetProps) {
  const id = useId()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text`}
        className="bg-white dark:bg-gray-800 w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl px-5 pt-6 pb-safe"
      >
        <h2 id={`${id}-title`} className="text-lg font-semibold text-gray-900 dark:text-white">
          {title}
        </h2>
        <p id={`${id}-text`} className="mt-2 mb-5 text-gray-600 dark:text-gray-300">
          {description}
        </p>
        <button
          onClick={onConfirm}
          className={`w-full min-h-[52px] rounded-xl font-semibold text-white transition-colors ${
            destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-primary-600 hover:bg-primary-700'
          }`}
        >
          {confirmLabel}
        </button>
        <button
          autoFocus
          onClick={onCancel}
          className="w-full min-h-[52px] mt-2 mb-6 rounded-xl font-medium bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
