interface NoRecipesFoundProps {
  query: string
  onClear: () => void
}

export default function NoRecipesFound({ query, onClear }: NoRecipesFoundProps) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No recipes found</h2>
      <p className="text-gray-600 dark:text-gray-400 max-w-xs mb-4">
        {query.trim() ? `Nothing here matches “${query.trim()}”.` : 'Nothing matches your filters.'}
      </p>
      <button
        onClick={onClear}
        className="min-h-[44px] px-4 font-medium text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 rounded-lg transition-colors"
      >
        Show all recipes
      </button>
    </div>
  )
}
