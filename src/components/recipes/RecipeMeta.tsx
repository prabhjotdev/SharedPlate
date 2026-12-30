import type { Difficulty } from '../../types'
import DifficultyPill from './DifficultyPill'

interface RecipeMetaProps {
  prepTime?: number
  cookTime?: number
  difficulty?: Difficulty
  author?: string | null
  category?: string
}

/** One line under a recipe's title: total time first, then the details. */
export default function RecipeMeta({ prepTime, cookTime, difficulty, author, category }: RecipeMetaProps) {
  const total = (prepTime || 0) + (cookTime || 0)
  if (!total && !difficulty && !author && !category) return null
  const parts = [prepTime && `${prepTime} prep`, cookTime && `${cookTime} cook`].filter(Boolean)

  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 mb-4 text-sm text-gray-600 dark:text-gray-400">
      {total > 0 && <span className="font-bold text-gray-900 dark:text-white">{total} min</span>}
      {parts.length > 0 && <span>{parts.join(', ')}</span>}
      {difficulty && <DifficultyPill difficulty={difficulty} />}
      {category && <span>{category}</span>}
      {author && <span>By {author}</span>}
    </div>
  )
}
