import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../store'
import { showToast } from '../store/uiSlice'
import { useMealPlanner } from '../hooks/useMealPlanner'
import { MEAL_SLOTS, formatWeekRange, fromLocalDay, getMealsForDay, getWeekDays, toLocalDay } from '../utils/mealWeek'
import PlannerDay from '../components/planner/PlannerDay'
import RecipePicker from '../components/planner/RecipePicker'
import Sheet from '../components/ui/Sheet'
import { MealPlannerSkeleton } from '../components/ui/Skeleton'
import type { MealPlanItem, MealSlot, SharedRecipe } from '../types'

const SHEET_ROW =
  'w-full min-h-[52px] flex items-center text-left border-t border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white'

const slotLabel = (slot: MealSlot) => MEAL_SLOTS.find((s) => s.id === slot)?.label ?? ''
const dayLabel = (day: string) =>
  fromLocalDay(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

export default function MealPlannerPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { items, loading, failed, retry, addMeal, removeMeal } = useMealPlanner()
  const [weekOffset, setWeekOffset] = useState<0 | 1>(0)
  // Adding goes in two steps: pick the meal of the day, then the recipe
  const [adding, setAdding] = useState<{ day: string; slot?: MealSlot } | null>(null)
  const [openMeal, setOpenMeal] = useState<MealPlanItem | null>(null)

  const today = toLocalDay(new Date())
  const days = getWeekDays(today, weekOffset)

  const handleAdd = async (recipe: SharedRecipe) => {
    if (!adding?.slot) return
    try {
      await addMeal(recipe.id, recipe.title, adding.day, adding.slot)
      dispatch(showToast({ message: `Added ${recipe.title}`, type: 'success' }))
      setAdding(null)
    } catch (error) {
      console.error('Failed to add meal:', error)
      dispatch(showToast({ message: 'Failed to add to meal plan', type: 'error' }))
    }
  }

  const handleRemove = async (meal: MealPlanItem) => {
    setOpenMeal(null)
    try {
      await removeMeal(meal.id)
      dispatch(showToast({ message: 'Removed from meal plan', type: 'success' }))
    } catch (error) {
      console.error('Failed to remove meal:', error)
      dispatch(showToast({ message: 'Failed to remove', type: 'error' }))
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-3 pb-24">
      <div className="flex items-center justify-between mb-2">
        <WeekButton label="Previous week" path="M15 19l-7-7 7-7" disabled={weekOffset === 0} onClick={() => setWeekOffset(0)} />
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">
          {weekOffset === 0 ? 'This week' : 'Next week'}{' '}
          <span className="text-[15px] font-normal text-gray-600 dark:text-gray-400">{formatWeekRange(days)}</span>
        </h1>
        <WeekButton label="Next week" path="M9 5l7 7-7 7" disabled={weekOffset === 1} onClick={() => setWeekOffset(1)} />
      </div>

      {loading ? (
        <MealPlannerSkeleton count={7} />
      ) : failed ? (
        <div role="alert" className="flex flex-col items-center text-center py-16 px-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Couldn’t load your planner</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">Check your connection and try again.</p>
          <button
            onClick={retry}
            className="min-h-[48px] px-6 rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors"
          >
            Try again
          </button>
        </div>
      ) : (
        <ul className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          {days.map((day) => (
            <PlannerDay
              key={day}
              day={day}
              isToday={day === today}
              meals={getMealsForDay(items, day)}
              onAdd={() => setAdding({ day })}
              onOpenMeal={setOpenMeal}
            />
          ))}
        </ul>
      )}

      {adding && !adding.slot && (
        <Sheet title={`Add to ${dayLabel(adding.day)}`} onClose={() => setAdding(null)}>
          {MEAL_SLOTS.map(({ id, label }) => (
            <button key={id} onClick={() => setAdding({ ...adding, slot: id })} className={SHEET_ROW}>
              {label}
            </button>
          ))}
          <button onClick={() => setAdding(null)} className={`${SHEET_ROW} !text-gray-600 dark:!text-gray-400`}>
            Cancel
          </button>
        </Sheet>
      )}

      {adding?.slot && (
        <RecipePicker
          subtitle={`${slotLabel(adding.slot)} • ${dayLabel(adding.day)}`}
          onPick={handleAdd}
          onClose={() => setAdding(null)}
        />
      )}

      {openMeal && (
        <Sheet
          title={openMeal.recipeTitle}
          description={`${slotLabel(openMeal.mealSlot)}, ${dayLabel(openMeal.date)}`}
          onClose={() => setOpenMeal(null)}
        >
          <button onClick={() => navigate(`/recipe/${openMeal.recipeId}`)} className={SHEET_ROW}>
            View recipe
          </button>
          <button onClick={() => handleRemove(openMeal)} className={`${SHEET_ROW} !text-red-700 dark:!text-red-300`}>
            Remove from planner
          </button>
          <button onClick={() => setOpenMeal(null)} className={`${SHEET_ROW} !text-gray-600 dark:!text-gray-400`}>
            Cancel
          </button>
        </Sheet>
      )}
    </div>
  )
}

interface WeekButtonProps {
  label: string
  path: string
  disabled: boolean
  onClick: () => void
}

function WeekButton({ label, path, disabled, onClick }: WeekButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-11 h-11 flex items-center justify-center rounded-full text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 transition-colors"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
      </svg>
    </button>
  )
}
