import { useRestrictions } from '../../hooks/useRestrictions'

interface RestrictionBannerProps {
  recipes: { ingredients: string }[]
  hiding: boolean
  onToggle: () => void
}

const BOX = 'mb-4 rounded-xl text-sm font-medium bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200'

/** Counts the recipes with something this person avoids, and can hide them. */
export default function RestrictionBanner({ recipes, hiding, onToggle }: RestrictionBannerProps) {
  const { status, check } = useRestrictions()
  if (status === 'error') {
    return (
      <p role="alert" className={`${BOX} px-4 py-3`}>
        We can’t check your restrictions right now. Read the ingredients yourself.
      </p>
    )
  }
  const flagged = recipes.filter((recipe) => check(recipe.ingredients).length > 0).length
  if (flagged === 0) return null
  return (
    <div className={`${BOX} flex items-center pl-4 pr-1`}>
      <p className="flex-1 py-2">{flagged === 1 ? '1 recipe has' : `${flagged} recipes have`} something you avoid</p>
      <button onClick={onToggle} className="min-h-[44px] px-3 underline">
        {hiding ? 'Show' : 'Hide'}
      </button>
    </div>
  )
}
