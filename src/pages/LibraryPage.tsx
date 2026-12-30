import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { setError, setLibraryRecipes, setLoading, setSelectedCategory } from '../store/librarySlice'
import { useDietaryFilters } from '../hooks/useDietaryFilters'
import { useRecipeCategories, DEFAULT_RECIPE_CATEGORIES } from '../hooks/useRecipeCategories'
import { fetchLibraryRecipes } from '../services/libraryService'
import { matchesSearch, totalMinutes, type TimeFilter } from '../utils/recipeSearch'
import type { Difficulty, LibraryRecipe } from '../types'
import CategoryTabs from '../components/library/CategoryTabs'
import LibraryFilters, { type LibrarySort } from '../components/library/LibraryFilters'
import DietaryBanner from '../components/recipes/DietaryBanner'
import DietaryWarning from '../components/recipes/DietaryWarning'
import FilterSummary from '../components/recipes/FilterSummary'
import NoRecipesFound from '../components/recipes/NoRecipesFound'
import SearchBar from '../components/recipes/SearchBar'
import LoadError from '../components/ui/LoadError'
import { RecipeGridSkeletonList } from '../components/ui/Skeleton'

const SORT: Record<LibrarySort, (a: LibraryRecipe, b: LibraryRecipe) => number> = {
  'name-asc': (a, b) => a.title.localeCompare(b.title),
  'name-desc': (a, b) => b.title.localeCompare(a.title),
  'time-asc': (a, b) => totalMinutes(a) - totalMinutes(b),
  'time-desc': (a, b) => totalMinutes(b) - totalMinutes(a),
}

export default function LibraryPage() {
  const dispatch = useAppDispatch()
  const { items, loading, error, selectedCategory } = useAppSelector((state) => state.library)
  const { activeFilter, getBlockedIngredientsInRecipe } = useDietaryFilters()
  const { customCategories, addCategory, deleteCategory } = useRecipeCategories()
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all')
  const [time, setTime] = useState<TimeFilter>('all')
  const [sortBy, setSortBy] = useState<LibrarySort>('name-asc')
  const [hideFlagged, setHideFlagged] = useState(false)

  const loadLibrary = useCallback(async () => {
    dispatch(setLoading(true))
    try {
      dispatch(setLibraryRecipes(await fetchLibraryRecipes()))
    } catch (err) {
      console.error('Error fetching library:', err)
      dispatch(setError('Couldn’t load the library'))
    }
  }, [dispatch])

  const isEmpty = items.length === 0
  useEffect(() => {
    if (isEmpty) loadLibrary()
  }, [isEmpty, loadLibrary])

  const categories = [
    { value: 'all', label: 'All' },
    ...DEFAULT_RECIPE_CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
    ...customCategories.map((c) => ({ value: c.id, label: c.name, isCustom: true })),
  ]

  const recipes = items.map((recipe) => ({ recipe, blocked: getBlockedIngredientsInRecipe(recipe.ingredients) }))
  const visible = recipes
    .filter(({ recipe }) => matchesSearch(recipe, { query: searchQuery, category: selectedCategory, difficulty, time }))
    .filter(({ blocked }) => !hideFlagged || blocked.length === 0)
    .sort((a, b) => SORT[sortBy](a.recipe, b.recipe))
  // With no dietary filter on, nothing is flagged, so there is nothing to hide
  const isHidingFlagged = hideFlagged && !!activeFilter
  const hasFilters = difficulty !== 'all' || time !== 'all' || isHidingFlagged

  const clearFilters = () => {
    setDifficulty('all')
    setTime('all')
    setHideFlagged(false)
  }

  const showAll = () => {
    clearFilters()
    setSearchQuery('')
    dispatch(setSelectedCategory('all'))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-6 pb-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Recipe Library</h1>

      <div className="lg:flex lg:items-start lg:gap-4">
        <div className="mb-4 lg:w-[420px] lg:flex-shrink-0">
          <SearchBar
            placeholder="Search library..."
            value={searchQuery}
            onChange={setSearchQuery}
            filtersOpen={showFilters}
            hasFilters={hasFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
          />
        </div>
        <CategoryTabs
          categories={categories}
          selected={selectedCategory}
          onChange={(category) => dispatch(setSelectedCategory(category))}
          onAddCategory={addCategory}
          onDeleteCategory={deleteCategory}
          showAddButton
        />
      </div>

      {showFilters ? (
        <LibraryFilters
          sortBy={sortBy}
          setSortBy={setSortBy}
          difficultyFilter={difficulty}
          setDifficultyFilter={setDifficulty}
          timeFilter={time}
          setTimeFilter={setTime}
          dietaryFilterName={activeFilter?.name}
          hideBlockedRecipes={hideFlagged}
          setHideBlockedRecipes={setHideFlagged}
          hasActiveFilters={hasFilters}
          clearFilters={clearFilters}
        />
      ) : (
        <FilterSummary difficulty={difficulty} time={time} hidingFlagged={isHidingFlagged} onClear={clearFilters} />
      )}

      {activeFilter && !loading && !error && (
        <DietaryBanner name={activeFilter.name} flagged={recipes.filter(({ blocked }) => blocked.length > 0).length} />
      )}

      {loading ? (
        <RecipeGridSkeletonList count={8} />
      ) : error ? (
        <LoadError title={error} onRetry={loadLibrary} />
      ) : visible.length > 0 ? (
        <ul aria-label="Library recipes" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {visible.map(({ recipe, blocked }) => {
            const minutes = totalMinutes(recipe)
            return (
              <li key={recipe.id}>
                <Link
                  to={`/library/${recipe.id}`}
                  className={`h-full min-h-[112px] flex flex-col p-3.5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border hover:shadow-md transition-shadow ${
                    blocked.length > 0 ? 'border-orange-300 dark:border-orange-700' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <span className="font-semibold leading-snug line-clamp-3 text-gray-900 dark:text-white">{recipe.title}</span>
                  <DietaryWarning ingredients={blocked} className="mt-2" />
                  <span className="mt-auto pt-2 text-sm text-gray-600 dark:text-gray-400">
                    {minutes > 0 && <b className="text-gray-900 dark:text-white">{minutes} min</b>}
                    {minutes > 0 && ' · '}
                    {categories.find((c) => c.value === recipe.category)?.label ?? recipe.category}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <NoRecipesFound query={searchQuery} onClear={showAll} />
      )}
    </div>
  )
}
