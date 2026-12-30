interface RestrictionCardProps {
  title: string
  description: string
  ingredients: string[]
  onAdd: () => void
  onRemove: (ingredient: string) => void
}

/** One editable list of ingredients to avoid. */
export default function RestrictionCard({ title, description, ingredients, onAdd, onRemove }: RestrictionCardProps) {
  return (
    <section aria-label={title} className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400">{description}</p>
      {ingredients.length === 0 ? (
        <p className="my-3 text-gray-600 dark:text-gray-400">Nothing added yet</p>
      ) : (
        <ul className="flex flex-wrap gap-2 my-3">
          {ingredients.map((name) => (
            <li key={name} className="flex items-center min-w-0 pl-3.5 rounded-full bg-gray-100 dark:bg-gray-700 font-medium text-gray-900 dark:text-white">
              <span className="min-w-0 break-words first-letter:uppercase">{name}</span>
              <button
                onClick={() => onRemove(name)}
                aria-label={`Remove ${name}`}
                className="w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full text-gray-600 dark:text-gray-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        onClick={onAdd}
        aria-label={`Add to ${title}`}
        className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl font-semibold bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14M5 12h14" />
        </svg>
        Add
      </button>
    </section>
  )
}
