import Sheet from './Sheet'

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
  return (
    <Sheet role="alertdialog" title={title} description={description} onClose={onCancel}>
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
        className="w-full min-h-[52px] mt-2 rounded-xl font-medium bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
      >
        Cancel
      </button>
    </Sheet>
  )
}
