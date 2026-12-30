import { useMemo, useState } from 'react'
import { useAppSelector } from '../../store'
import { MEAL_SLOTS } from '../../utils/mealWeek'
import { useRestrictions } from '../../hooks/useRestrictions'
import DietaryWarning, { WarningNote } from '../recipes/DietaryWarning'
import type { SharedRecipe } from '../../types'

const FILTERS = [{ id: 'all', label: 'All' }, ...MEAL_SLOTS]

interface RecipePickerProps {
  subtitle: string
  /** Also warn about what the other members avoid. */
  forEveryone?: boolean
  onPick: (recipe: SharedRecipe) => void
  onClose: () => void
}

export default function RecipePicker({ subtitle, forEveryone = false, onPick, onClose }: RecipePickerProps) {
  const recipes = useAppSelector((state) => state.recipes.items)
  const { checkOthers } = useRestrictions()
  const [selectedFilter, setSelectedFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Filter recipes based on category and search
  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      if (searchQuery && !recipe.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }

      if (selectedFilter !== 'all') {
        const recipeCategory = recipe.category?.toLowerCase() || ''
        if (selectedFilter === 'breakfast' && recipeCategory !== 'breakfast') return false
        if (selectedFilter === 'lunch' && recipeCategory !== 'lunch') return false
        if (selectedFilter === 'dinner' && recipeCategory !== 'dinner') return false
        if (selectedFilter === 'snack' && !['snacks', 'snack'].includes(recipeCategory)) return false
      }

      return true
    })
  }, [recipes, searchQuery, selectedFilter])

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[85vh] flex flex-col">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Add Recipe</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-xl text-base focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {FILTERS.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedFilter(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors min-h-[44px] ${
                  selectedFilter === cat.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Recipe List */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredRecipes.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <p>No recipes found</p>
              <p className="text-sm mt-1">Try a different search or filter</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredRecipes.map((recipe) => (
                <button
                  key={recipe.id}
                  onClick={() => onPick(recipe)}
                  className="w-full text-left p-4 bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors active:scale-[0.99] min-h-[60px]"
                >
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {recipe.title}
                  </p>
                  <DietaryWarning ingredients={recipe.ingredients} className="mt-1" />
                  {forEveryone &&
                    checkOthers(recipe.ingredients).map((other) => (
                      <WarningNote key={other.uid} className="mt-1">
                        {other.name} avoids {other.ingredients.join(', ')}
                      </WarningNote>
                    ))}
                  <div className="flex items-center gap-2 mt-1">
                    {recipe.category && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 capitalize">
                        {recipe.category}
                      </span>
                    )}
                    {(recipe.prepTime || recipe.cookTime) && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {(recipe.prepTime || 0) + (recipe.cookTime || 0)} min
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
