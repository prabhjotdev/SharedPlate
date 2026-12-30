import { useEffect, useRef, useState } from 'react'

export interface MenuAction {
  label: string
  /** Path of a 24px stroke icon. */
  icon: string
  onSelect: () => void
  destructive?: boolean
  disabled?: boolean
}

interface ActionMenuProps {
  label: string
  actions: MenuAction[]
}

/** A "⋮" button that opens a short list of labelled actions. */
export default function ActionMenu({ label, actions }: ActionMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        onClick={() => setOpen(!open)}
        aria-label={label}
        aria-expanded={open}
        className="w-11 h-11 flex items-center justify-center rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeWidth={3.5} d="M12 5v.01M12 12v.01M12 19v.01" />
        </svg>
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-30 w-60 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl">
          {actions.map(({ label: text, icon, onSelect, destructive, disabled }) => (
            <li key={text} className={destructive ? 'border-t border-gray-200 dark:border-gray-700' : ''}>
              <button
                onClick={() => {
                  setOpen(false)
                  onSelect()
                }}
                disabled={disabled}
                className={`w-full min-h-[48px] flex items-center gap-3 px-4 text-left hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 ${
                  destructive ? 'text-red-700 dark:text-red-300' : 'text-gray-900 dark:text-white'
                }`}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                </svg>
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
