import type { Difficulty } from '../../types'
import type { TimeFilter } from '../../utils/recipeSearch'

export type LibrarySort = 'name-asc' | 'name-desc' | 'time-asc' | 'time-desc'

const DIFFICULTY_OPTIONS: { value: Difficulty | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
]

const TIME_OPTIONS: { value: TimeFilter; label: string }[] = [
  { value: 'all', label: 'Any time' },
  { value: 'quick', label: '<15 min' },
  { value: 'medium', label: '15-30 min' },
  { value: 'long', label: '>30 min' },
]

const SORT_OPTIONS: { value: LibrarySort; label: string }[] = [
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'name-desc', label: 'Name (Z-A)' },
  { value: 'time-asc', label: 'Quickest first' },
  { value: 'time-desc', label: 'Longest first' },
]

interface LibraryFiltersProps {
  sortBy: LibrarySort
  setSortBy: (sort: LibrarySort) => void
  difficultyFilter: Difficulty | 'all'
  setDifficultyFilter: (difficulty: Difficulty | 'all') => void
  timeFilter: TimeFilter
  setTimeFilter: (time: TimeFilter) => void
  /** Name of the dietary filter that is on, if any. */
  dietaryFilterName?: string
  hideBlockedRecipes: boolean
  setHideBlockedRecipes: (hide: boolean) => void
  hasActiveFilters: boolean
  clearFilters: () => void
}

export default function LibraryFilters({
  sortBy,
  setSortBy,
  difficultyFilter,
  setDifficultyFilter,
  timeFilter,
  setTimeFilter,
  dietaryFilterName,
  hideBlockedRecipes,
  setHideBlockedRecipes,
  hasActiveFilters,
  clearFilters,
}: LibraryFiltersProps) {
  return (
    <div className="mb-4 p-4 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filters & Sort</span>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="min-h-[44px] px-2 text-sm font-medium text-primary-700 dark:text-primary-300 hover:text-primary-800 dark:hover:text-primary-200"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="space-y-3">
        {/* Sort */}
        <div>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
            Sort by
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as LibrarySort)}
            className="w-full px-3 min-h-[44px] bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Filter */}
        <div>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
            Difficulty
          </label>
          <div className="flex flex-wrap gap-2">
            {DIFFICULTY_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setDifficultyFilter(option.value)}
                className={`px-4 min-h-[44px] rounded-full text-sm font-medium transition-colors ${
                  difficultyFilter === option.value
                    ? option.value === 'easy'
                      ? 'bg-green-500 text-white'
                      : option.value === 'medium'
                      ? 'bg-yellow-500 text-white'
                      : option.value === 'hard'
                      ? 'bg-red-500 text-white'
                      : 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time Filter */}
        <div>
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
            Total Time
          </label>
          <div className="flex flex-wrap gap-2">
            {TIME_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setTimeFilter(option.value)}
                className={`px-4 min-h-[44px] rounded-full text-sm font-medium transition-colors ${
                  timeFilter === option.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dietary Filter Toggle */}
        {dietaryFilterName && (
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
              Dietary Filter: {dietaryFilterName}
            </label>
            <button
              onClick={() => setHideBlockedRecipes(!hideBlockedRecipes)}
              className={`px-4 min-h-[44px] rounded-full text-sm font-medium transition-colors ${
                hideBlockedRecipes
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {hideBlockedRecipes ? 'Hiding flagged recipes' : 'Hide flagged recipes'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
