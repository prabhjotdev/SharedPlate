/** Names every blocked ingredient found in a recipe. Shows nothing when there are none. */
export default function DietaryWarning({ ingredients, className = '' }: { ingredients: string[]; className?: string }) {
  if (ingredients.length === 0) return null
  return (
    <span
      className={`w-fit flex items-start gap-1.5 px-2.5 py-1 rounded-xl text-sm font-medium bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200 ${className}`}
    >
      <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4L2.5 20h19zM12 10v4M12 17v.01" />
      </svg>
      Contains: {ingredients.join(', ')}
    </span>
  )
}
