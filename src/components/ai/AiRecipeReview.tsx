import { useState } from 'react'
import type { DraftRecipe } from '../../utils/aiRecipes'
import { totalMinutes } from '../../utils/recipeSearch'
import DietaryWarning, { WarningNote } from '../recipes/DietaryWarning'
import DifficultyPill from '../recipes/DifficultyPill'
import Sheet from '../ui/Sheet'

export interface ReviewItem {
  recipe: DraftRecipe
  /** Warnings about what the other people who will eat it avoid. */
  othersWarnings: string[]
  isDuplicate: boolean
}

interface AiRecipeReviewProps {
  items: ReviewItem[]
  kept: number[]
  onToggle: (index: number) => void
}

const HEADING = 'mt-4 mb-1 font-bold text-gray-900 dark:text-white'
const BODY = 'whitespace-pre-line leading-relaxed text-gray-900 dark:text-gray-100'

function Warnings({ item }: { item: ReviewItem }) {
  return (
    <>
      <DietaryWarning ingredients={item.recipe.ingredients} className="mt-1.5" />
      {item.othersWarnings.map((warning) => (
        <WarningNote key={warning} className="mt-1.5">
          {warning}
        </WarningNote>
      ))}
    </>
  )
}

/** The recipes AI wrote, with a box to tick for each one to keep. */
export default function AiRecipeReview({ items, kept, onToggle }: AiRecipeReviewProps) {
  const [reading, setReading] = useState<ReviewItem | null>(null)

  return (
    <>
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
        Written by AI and not tested. Check amounts, times and meat temperatures.
      </p>
      <ul className="space-y-3">
        {items.map((item, i) => {
          const { recipe } = item
          const minutes = totalMinutes(recipe)
          return (
            <li key={i} className="flex gap-1 p-3 pl-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <label className="w-11 h-11 -mt-1.5 flex-shrink-0 flex items-center justify-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={kept.includes(i)}
                  onChange={() => onToggle(i)}
                  aria-label={`Keep ${recipe.title}`}
                  className="w-6 h-6 accent-primary-600"
                />
              </label>
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold leading-snug break-words text-gray-900 dark:text-white">{recipe.title}</h2>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {minutes > 0 && <span>{minutes} min</span>}
                  {recipe.difficulty && <DifficultyPill difficulty={recipe.difficulty} />}
                  {recipe.servings && <span>Serves {recipe.servings}</span>}
                </p>
                <Warnings item={item} />
                {item.isDuplicate && (
                  <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">You already have a recipe with this name</p>
                )}
                <button
                  onClick={() => setReading(item)}
                  aria-label={`Read ${recipe.title}`}
                  className="min-h-[44px] font-semibold underline text-primary-700 dark:text-primary-300"
                >
                  Read recipe
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {reading && (
        <Sheet title={reading.recipe.title} onClose={() => setReading(null)}>
          <Warnings item={reading} />
          <h3 className={HEADING}>Ingredients</h3>
          <p className={BODY}>{reading.recipe.ingredients}</p>
          <h3 className={HEADING}>Steps</h3>
          <p className={BODY}>{reading.recipe.steps}</p>
          <button
            onClick={() => setReading(null)}
            className="w-full min-h-[52px] mt-5 rounded-xl font-medium bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            Close
          </button>
        </Sheet>
      )}
    </>
  )
}
