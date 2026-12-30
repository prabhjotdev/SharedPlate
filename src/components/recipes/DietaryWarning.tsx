import type { ReactNode } from 'react'
import { useRestrictions } from '../../hooks/useRestrictions'

export function WarningNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`w-fit flex items-start gap-1.5 px-2.5 py-1 rounded-xl text-sm font-medium bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 ${className}`}
    >
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4L2.5 20h19zM12 10v4M12 17v.01" />
      </svg>
      <span className="min-w-0 break-words">{children}</span>
    </span>
  )
}

/**
 * Names everything in a recipe that this person avoids, and whose list it is on. Says so when
 * the recipe could not be checked, and shows nothing only when it was checked and is clear.
 */
export default function DietaryWarning({ ingredients, className = '' }: { ingredients: string; className?: string }) {
  const { status, check } = useRestrictions()
  if (status !== 'ready') {
    return (
      <span className={`block text-sm text-gray-600 dark:text-gray-400 ${className}`}>
        {status === 'loading' ? 'Checking your restrictions…' : 'Not checked for your restrictions'}
      </span>
    )
  }
  const found = check(ingredients)
  if (found.length === 0) return null
  return (
    <WarningNote className={className}>
      Contains: {found.map(({ ingredient, source }) => `${ingredient} (${source})`).join(', ')}
    </WarningNote>
  )
}
