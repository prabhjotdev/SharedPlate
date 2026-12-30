import { Link } from 'react-router-dom'
import type { SharedRecipe } from '../../types'
import { totalMinutes } from '../../utils/recipeSearch'
import DietaryWarning from './DietaryWarning'
import DifficultyPill from './DifficultyPill'

const BOOK =
  'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253'
const ICONS: Record<string, string> = {
  breakfast:
    'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
}

interface RecipeCardProps {
  recipe: SharedRecipe
  author: string | null
  blocked: string[]
  onToggleFavorite: (recipe: SharedRecipe) => void
}

export default function RecipeCard({ recipe, author, blocked, onToggleFavorite }: RecipeCardProps) {
  const minutes = totalMinutes(recipe)
  return (
    <li
      className={`relative flex bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow ${
        blocked.length > 0 ? 'border-orange-300 dark:border-orange-700' : 'border-gray-200 dark:border-gray-700'
      }`}
    >
      <Link to={`/recipe/${recipe.id}`} className="flex flex-1 min-w-0">
        <span className="w-16 flex-shrink-0 flex items-center justify-center bg-primary-50 dark:bg-primary-900/30 text-primary-500 dark:text-primary-400">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={ICONS[recipe.category ?? ''] ?? BOOK} />
          </svg>
        </span>
        <span className="flex-1 min-w-0 py-3.5 pl-4 pr-12">
          <span className="block font-semibold leading-snug line-clamp-2 text-gray-900 dark:text-white">{recipe.title}</span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-sm text-gray-600 dark:text-gray-400">
            {minutes > 0 && <span>{minutes} min</span>}
            {recipe.difficulty && <DifficultyPill difficulty={recipe.difficulty} />}
            {author && <span>{author}</span>}
          </span>
          <DietaryWarning ingredients={blocked} className="mt-2" />
        </span>
      </Link>
      <button
        onClick={() => onToggleFavorite(recipe)}
        aria-label={`${recipe.isFavorite ? 'Remove from favorites' : 'Add to favorites'}: ${recipe.title}`}
        className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <svg
          className={`w-5 h-5 ${recipe.isFavorite ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}
          fill={recipe.isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    </li>
  )
}
