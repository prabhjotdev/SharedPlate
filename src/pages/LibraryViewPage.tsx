import { useParams, useNavigate, Link } from 'react-router-dom'
import { auth } from '../services/firebase'
import { useAppSelector, useAppDispatch } from '../store'
import { showToast } from '../store/uiSlice'
import { useState } from 'react'
import { removeHouseholdRecipe } from '../services/householdLibraryService'
import { addLibraryRecipe } from '../services/recipeService'
import { DEFAULT_RECIPE_CATEGORIES } from '../hooks/useRecipeCategories'
import AiPill from '../components/ai/AiPill'
import DietaryWarning from '../components/recipes/DietaryWarning'
import RecipeMeta from '../components/recipes/RecipeMeta'
import ConfirmSheet from '../components/ui/ConfirmSheet'

export default function LibraryViewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { items, householdItems } = useAppSelector((state) => state.library)
  const { items: myRecipes } = useAppSelector((state) => state.recipes)
  const { household } = useAppSelector((state) => state.household)
  const [adding, setAdding] = useState(false)

  const recipe = [...items, ...householdItems].find((r) => r.id === id)
  const [removing, setRemoving] = useState<'asking' | 'busy' | null>(null)

  // Check if this recipe has already been added to my recipes
  const alreadyAdded = myRecipes.some((r) => r.copiedFromLibrary === id)

  // The recipe leaves the live list just before this page does
  if (!recipe && removing) return null

  if (!recipe) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <p className="text-gray-500 mb-4">Recipe not found</p>
        <Link to="/library" className="text-primary-700 dark:text-primary-300 font-medium">
          Go back
        </Link>
      </div>
    )
  }

  const handleAddToMyRecipes = async () => {
    if (alreadyAdded) {
      dispatch(showToast({ message: 'Recipe already in your list!', type: 'error' }))
      return
    }

    if (!household?.id || !auth.currentUser) return

    setAdding(true)
    try {
      await addLibraryRecipe(recipe, household.id, auth.currentUser.uid)
      dispatch(showToast({ message: 'Recipe added to your list!', type: 'success' }))
      navigate('/')
    } catch {
      dispatch(showToast({ message: 'Failed to add recipe', type: 'error' }))
    } finally {
      setAdding(false)
    }
  }

  const handleRemove = async () => {
    setRemoving('busy')
    try {
      await removeHouseholdRecipe(recipe.id)
      dispatch(showToast({ message: 'Removed from Library', type: 'success' }))
      navigate('/library', { replace: true })
    } catch (error) {
      console.error('Failed to remove recipe:', error)
      dispatch(showToast({ message: 'Failed to remove recipe', type: 'error' }))
      setRemoving(null)
    }
  }

  const category = DEFAULT_RECIPE_CATEGORIES.find((c) => c.id === recipe.category)?.name ?? recipe.category

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 pb-28">
      {/* Header */}
      <div className="flex items-center px-1 h-14 border-b border-gray-200 dark:border-gray-700">
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-11 h-11 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="px-4 pt-5">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{recipe.title}</h1>
        {recipe.source === 'ai' && (
          <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
            <AiPill /> Not tested. Check amounts, times and meat temperatures.
          </p>
        )}

        <DietaryWarning ingredients={recipe.ingredients} className="mb-2" />

        <RecipeMeta
          prepTime={recipe.prepTime}
          cookTime={recipe.cookTime}
          difficulty={recipe.difficulty}
          category={category}
        />

        <section className="mb-6">
          <h2 className="text-[17px] font-bold text-gray-900 dark:text-white mb-3">
            Ingredients
          </h2>
          <div className="text-lg leading-relaxed whitespace-pre-line text-gray-900 dark:text-gray-100">{recipe.ingredients}</div>
        </section>

        <div className="border-t border-gray-200 dark:border-gray-700 my-6"></div>

        <section>
          <h2 className="text-[17px] font-bold text-gray-900 dark:text-white mb-3">
            Steps
          </h2>
          <div className="text-lg leading-relaxed whitespace-pre-line text-gray-900 dark:text-gray-100">{recipe.steps}</div>
        </section>

        {recipe.householdId && (
          <button
            onClick={() => setRemoving('asking')}
            className="w-full min-h-[48px] mt-6 font-semibold text-red-700 dark:text-red-300"
          >
            Remove from Library
          </button>
        )}
      </div>

      {removing === 'asking' && (
        <ConfirmSheet
          title={`Remove ${recipe.title}?`}
          description="It will be gone from the Library for everyone in your household. Copies in My Recipes stay."
          confirmLabel="Remove"
          destructive
          onConfirm={handleRemove}
          onCancel={() => setRemoving(null)}
        />
      )}

      {/* Sticky Add Button */}
      <div className="fixed bottom-16 left-0 right-0 bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-700 shadow-lg">
        {alreadyAdded ? (
          <div className="w-full bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 py-4 rounded-xl font-semibold text-lg text-center flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Already in My Recipes</span>
          </div>
        ) : (
          <button
            onClick={handleAddToMyRecipes}
            disabled={adding}
            className="w-full bg-primary-600 text-white py-4 rounded-xl font-semibold text-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>{adding ? 'Adding...' : '+ Add to My Recipes'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
