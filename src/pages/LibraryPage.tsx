import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { setError, setLibraryRecipes, setLibraryTab, setLoading, setSelectedCategory } from '../store/librarySlice'
import { useRestrictions } from '../hooks/useRestrictions'
import { useRecipeCategories, DEFAULT_RECIPE_CATEGORIES } from '../hooks/useRecipeCategories'
import { fetchLibraryRecipes } from '../services/libraryService'
import { matchesSearch, totalMinutes, type TimeFilter } from '../utils/recipeSearch'
import type { Difficulty, LibraryRecipe } from '../types'
import { AI_URL } from '../config'
import AiPill from '../components/ai/AiPill'
import AskAiLink from '../components/ai/AskAiLink'
import CategoryTabs from '../components/library/CategoryTabs'
import LibraryFilters, { type LibrarySort } from '../components/library/LibraryFilters'
import DietaryWarning from '../components/recipes/DietaryWarning'
import FilterSummary from '../components/recipes/FilterSummary'
import NoRecipesFound from '../components/recipes/NoRecipesFound'
import RestrictionBanner from '../components/recipes/RestrictionBanner'
import SearchBar from '../components/recipes/SearchBar'
import LoadError from '../components/ui/LoadError'
import SegmentedControl from '../components/ui/SegmentedControl'
import { RecipeGridSkeletonList } from '../components/ui/Skeleton'

const SORT: Record<LibrarySort, (a: LibraryRecipe, b: LibraryRecipe) => number> = {
  'name-asc': (a, b) => a.title.localeCompare(b.title),
  'name-desc': (a, b) => b.title.localeCompare(a.title),
  'time-asc': (a, b) => totalMinutes(a) - totalMinutes(b),
  'time-desc': (a, b) => totalMinutes(b) - totalMinutes(a),
}

export default function LibraryPage() {
  const dispatch = useAppDispatch()
  const library = useAppSelector((state) => state.library)
  const { selectedCategory, householdItems } = library
  // Hidden until AI recipes are set up, unless the household already has some
  const hasTabs = AI_URL !== '' || householdItems.length > 0
  const isHousehold = hasTabs && library.tab === 'household'
  const items = isHousehold ? householdItems : library.items
  const loading = isHousehold ? library.householdStatus === 'loading' : library.loading
  const householdError = library.householdStatus === 'error' ? 'Couldn’t load your household’s recipes' : null
  const error = isHousehold ? householdError : library.error
  const { status, check } = useRestrictions()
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

  const isEmpty = library.items.length === 0
  useEffect(() => {
    if (isEmpty) loadLibrary()
  }, [isEmpty, loadLibrary])

  const categories = [
    { value: 'all', label: 'All' },
    ...DEFAULT_RECIPE_CATEGORIES.map((c) => ({ value: c.id, label: c.name })),
    ...customCategories.map((c) => ({ value: c.id, label: c.name, isCustom: true })),
  ]

  const recipes = items.map((recipe) => ({ recipe, flagged: check(recipe.ingredients).length > 0 }))
  const visible = recipes
    .filter(({ recipe }) => matchesSearch(recipe, { query: searchQuery, category: selectedCategory, difficulty, time }))
    .filter(({ flagged }) => !hideFlagged || !flagged)
    .sort((a, b) => SORT[sortBy](a.recipe, b.recipe))
  const hasFilters = difficulty !== 'all' || time !== 'all'

  const clearFilters = () => {
    setDifficulty('all')
    setTime('all')
  }

  const showAll = () => {
    clearFilters()
    setHideFlagged(false)
    setSearchQuery('')
    dispatch(setSelectedCategory('all'))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-6 pb-8">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Library</h1>
        {AI_URL && <AskAiLink label="Ask AI" />}
      </div>

      {hasTabs && (
        <SegmentedControl
          label="Which recipes"
          options={[{ value: 'everyone', label: 'For everyone' }, { value: 'household', label: 'Your household' }]}
          value={library.tab}
          onChange={(tab) => dispatch(setLibraryTab(tab))}
        />
      )}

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
          hasActiveFilters={hasFilters}
          clearFilters={clearFilters}
        />
      ) : (
        <FilterSummary difficulty={difficulty} time={time} onClear={clearFilters} />
      )}

      {!loading && !error && (
        <RestrictionBanner recipes={items} hiding={hideFlagged} onToggle={() => setHideFlagged(!hideFlagged)} />
      )}

      {loading || status === 'loading' ? (
        <RecipeGridSkeletonList count={8} />
      ) : error ? (
        <LoadError title={error} onRetry={isHousehold ? () => window.location.reload() : loadLibrary} />
      ) : isHousehold && items.length === 0 ? (
        <div className="py-12 text-center">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">No household recipes yet</h2>
          <p className="max-w-sm mx-auto mt-2 mb-4 text-gray-600 dark:text-gray-400">
            Ask ChatGPT for recipes that fit what you avoid, and keep the ones you like.
          </p>
          <AskAiLink label="Ask AI for recipes" />
        </div>
      ) : visible.length > 0 ? (
        <ul aria-label="Library recipes" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {visible.map(({ recipe, flagged }) => {
            const minutes = totalMinutes(recipe)
            return (
              <li key={recipe.id}>
                <Link
                  to={`/library/${recipe.id}`}
                  className={`h-full min-h-[112px] flex flex-col p-3.5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border hover:shadow-md transition-shadow ${
                    flagged ? 'border-orange-300 dark:border-orange-700' : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <span className="font-semibold leading-snug line-clamp-3 text-gray-900 dark:text-white">{recipe.title}</span>
                  <DietaryWarning ingredients={recipe.ingredients} className="mt-2" />
                  <span className="mt-auto pt-2 text-sm text-gray-600 dark:text-gray-400">
                    {minutes > 0 && <b className="text-gray-900 dark:text-white">{minutes} min</b>}
                    {minutes > 0 && ' · '}
                    {categories.find((c) => c.value === recipe.category)?.label ?? recipe.category}{' '}
                    {recipe.source === 'ai' && <AiPill />}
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
