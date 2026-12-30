import type { Difficulty } from '../../types'

interface RecipeMetaProps {
  prepTime?: number
  cookTime?: number
  difficulty?: Difficulty
  author?: string | null
}

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  easy: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
}

/** One line under a recipe's title: total time first, then the details. */
export default function RecipeMeta({ prepTime, cookTime, difficulty, author }: RecipeMetaProps) {
  const total = (prepTime || 0) + (cookTime || 0)
  if (!total && !difficulty && !author) return null
  const parts = [prepTime && `${prepTime} prep`, cookTime && `${cookTime} cook`].filter(Boolean)

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 mb-4 text-sm text-gray-600 dark:text-gray-400">
      {total > 0 && <span className="font-bold text-gray-900 dark:text-white">{total} min</span>}
      {parts.length > 0 && <span>{parts.join(', ')}</span>}
      {difficulty && (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${DIFFICULTY_STYLE[difficulty]}`}>
          {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
        </span>
      )}
      {author && <span>By {author}</span>}
    </div>
  )
}
