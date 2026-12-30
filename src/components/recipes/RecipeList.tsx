import { useAppDispatch, useAppSelector } from '../../store'
import { showToast } from '../../store/uiSlice'
import { useDietaryFilters } from '../../hooks/useDietaryFilters'
import { setRecipeFavorite } from '../../services/recipeService'
import type { SharedRecipe } from '../../types'
import RecipeCard from './RecipeCard'

export default function RecipeList({ recipes }: { recipes: SharedRecipe[] }) {
  const dispatch = useAppDispatch()
  const members = useAppSelector((state) => state.household.household?.members)
  const { getBlockedIngredientsInRecipe } = useDietaryFilters()

  const getAuthor = (uid: string): string | null => {
    const member = members?.find((m) => m.uid === uid)
    return member?.displayName || member?.email?.split('@')[0] || null
  }

  const toggleFavorite = async (recipe: SharedRecipe) => {
    try {
      await setRecipeFavorite(recipe.id, !recipe.isFavorite)
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
      dispatch(showToast({ message: 'Failed to update favorite', type: 'error' }))
    }
  }

  return (
    <ul aria-label="Recipe list" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          author={getAuthor(recipe.createdBy)}
          blocked={getBlockedIngredientsInRecipe(recipe.ingredients)}
          onToggleFavorite={toggleFavorite}
        />
      ))}
    </ul>
  )
}
