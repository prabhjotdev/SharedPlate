import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { setRecipes, setSearchQuery } from '../store/recipesSlice'
import { showToast } from '../store/uiSlice'
import { useRestrictions } from '../hooks/useRestrictions'
import { useRecipeCategories, DEFAULT_RECIPE_CATEGORIES } from '../hooks/useRecipeCategories'
import { fetchRecipes } from '../services/recipeService'
import { FAVORITES, matchesSearch, type TimeFilter } from '../utils/recipeSearch'
import type { Difficulty, SharedRecipe } from '../types'
import CategoryTabs from '../components/library/CategoryTabs'
import EmptyCookbook from '../components/recipes/EmptyCookbook'
import FilterSummary from '../components/recipes/FilterSummary'
import NoRecipesFound from '../components/recipes/NoRecipesFound'
import RecipeFilters, { type SortOption } from '../components/recipes/RecipeFilters'
import RecipeList from '../components/recipes/RecipeList'
import RestrictionBanner from '../components/recipes/RestrictionBanner'
import SearchBar from '../components/recipes/SearchBar'
import LoadError from '../components/ui/LoadError'
import PullToRefresh from '../components/ui/PullToRefresh'
import { RecipeListSkeleton } from '../components/ui/Skeleton'

// A recipe saved a moment ago has no server time yet, so it counts as the newest
const updated = (recipe: SharedRecipe) => recipe.updatedAt?.getTime() ?? Infinity
const byNewest = (a: SharedRecipe, b: SharedRecipe) => (updated(a) === updated(b) ? 0 : updated(b) - updated(a))

const SORT: Record<SortOption, (a: SharedRecipe, b: SharedRecipe) => number> = {
  newest: byNewest,
  oldest: (a, b) => byNewest(b, a),
  'name-asc': (a, b) => a.title.localeCompare(b.title),
  'name-desc': (a, b) => b.title.localeCompare(a.title),
}

export default function MyRecipesPage() {
  const dispatch = useAppDispatch()
  const { items, loading, error, searchQuery } = useAppSelector((state) => state.recipes)
  const householdId = useAppSelector((state) => state.household.household?.id)
  const { status, check } = useRestrictions()
  const { customCategories, addCategory, deleteCategory } = useRecipeCategories()
  const [showFilters, setShowFilters] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all')
  const [time, setTime] = useState<TimeFilter>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [category, setCategory] = useState('all')
  const [hideFlagged, setHideFlagged] = useState(false)

  const categories = [
    { value: 'all', label: 'All' },
    { value: FAVORITES, label: 'Favorites' },
    ...DEFAULT_RECIPE_CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
    ...customCategories.map((c) => ({ value: c.id, label: c.name, isCustom: true })),
  ]

  const visible = items
    .filter((recipe) => matchesSearch(recipe, { query: searchQuery, category, difficulty, time }))
    .filter((recipe) => !hideFlagged || check(recipe.ingredients).length === 0)
    .sort(SORT[sortBy])
  const hasFilters = difficulty !== 'all' || time !== 'all'

  const clearFilters = () => {
    setDifficulty('all')
    setTime('all')
  }

  const showAll = () => {
    clearFilters()
    setHideFlagged(false)
    setCategory('all')
    dispatch(setSearchQuery(''))
  }

  const refresh = async () => {
    if (!householdId) return
    try {
      dispatch(setRecipes(await fetchRecipes(householdId)))
    } catch (err) {
      console.error('Failed to refresh recipes:', err)
      dispatch(showToast({ message: 'Couldn’t refresh. Check your connection.', type: 'error' }))
    }
  }

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="max-w-7xl mx-auto px-4 pt-4 pb-24">
        <div className="lg:flex lg:items-start lg:gap-4">
          <div className="mb-4 lg:w-[420px] lg:flex-shrink-0">
            <SearchBar
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(value) => dispatch(setSearchQuery(value))}
              filtersOpen={showFilters}
              hasFilters={hasFilters}
              onToggleFilters={() => setShowFilters(!showFilters)}
            />
          </div>
          <CategoryTabs
            categories={categories}
            selected={category}
            onChange={setCategory}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            showAddButton
          />
        </div>

        {showFilters ? (
          <div className="mb-4 p-4 bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl">
            <div className="flex items-center justify-between min-h-[44px]">
              <h2 className="font-medium text-gray-900 dark:text-white">Filters</h2>
              {hasFilters && (
                <button onClick={clearFilters} className="min-h-[44px] px-2 text-sm font-medium text-primary-700 dark:text-primary-300">
                  Clear
                </button>
              )}
            </div>
            <RecipeFilters
              difficulty={difficulty}
              timeFilter={time}
              sortBy={sortBy}
              onDifficultyChange={setDifficulty}
              onTimeFilterChange={setTime}
              onSortChange={setSortBy}
            />
          </div>
        ) : (
          <FilterSummary difficulty={difficulty} time={time} onClear={clearFilters} />
        )}

        {!loading && !error && items.length > 0 && (
          <RestrictionBanner recipes={items} hiding={hideFlagged} onToggle={() => setHideFlagged(!hideFlagged)} />
        )}

        {loading || status === 'loading' ? (
          <RecipeListSkeleton count={6} />
        ) : error ? (
          <LoadError title={error} onRetry={refresh} />
        ) : items.length === 0 ? (
          <EmptyCookbook />
        ) : visible.length > 0 ? (
          <RecipeList recipes={visible} />
        ) : category === FAVORITES && !items.some((recipe) => recipe.isFavorite) ? (
          <p className="py-16 text-center text-gray-600 dark:text-gray-400">
            No favorites yet. Tap the heart on a recipe to add it here.
          </p>
        ) : (
          <NoRecipesFound query={searchQuery} onClear={showAll} />
        )}

        <Link
          to="/new"
          aria-label="Add recipe"
          className="fixed bottom-24 right-4 lg:right-8 w-14 h-14 bg-primary-600 rounded-2xl shadow-lg flex items-center justify-center text-white hover:bg-primary-700 transition-colors"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </Link>
      </div>
    </PullToRefresh>
  )
}
