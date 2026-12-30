/** Names every blocked ingredient found in a recipe. Shows nothing when there are none. */
export default function DietaryWarning({ ingredients, className = '' }: { ingredients: string[]; className?: string }) {
  if (ingredients.length === 0) return null
  return (
    <p className={`flex items-start gap-1.5 text-sm font-medium text-red-700 dark:text-red-300 ${className}`}>
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4L2.5 20h19zM12 10v4M12 17v.01" />
      </svg>
      Contains: {ingredients.join(', ')}
    </p>
  )
}
