import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { showToast } from '../store/uiSlice'
import { useMealPlanner } from '../hooks/useMealPlanner'
import { memberName } from '../utils/members'
import {
  MEAL_SLOTS,
  formatWeekRange,
  fromLocalDay,
  getMealsFor,
  getMealsForDay,
  getWeekDays,
  mealOwner,
  toLocalDay,
} from '../utils/mealWeek'
import MealSheet from '../components/planner/MealSheet'
import PlannerDay from '../components/planner/PlannerDay'
import RecipePicker from '../components/planner/RecipePicker'
import SegmentedControl from '../components/ui/SegmentedControl'
import LoadError from '../components/ui/LoadError'
import { MealPlannerSkeleton } from '../components/ui/Skeleton'
import type { MealPlanItem, MealSlot, SharedRecipe } from '../types'

const slotLabel = (slot: MealSlot) => MEAL_SLOTS.find((s) => s.id === slot)?.label ?? ''
const dayLabel = (day: string) =>
  fromLocalDay(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

export default function MealPlannerPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const uid = useAppSelector((state) => state.auth.user?.uid) ?? ''
  const members = useAppSelector((state) => state.household.household?.members) ?? []
  const { items, loading, failed, retry, addMeal, removeMeal } = useMealPlanner()
  const [weekOffset, setWeekOffset] = useState<0 | 1>(0)
  // Adding goes in two steps: pick the meal of the day, then the recipe
  const [adding, setAdding] = useState<{ day: string; slot?: MealSlot; forEveryone: boolean } | null>(null)
  const [openMeal, setOpenMeal] = useState<MealPlanItem | null>(null)

  const [shownUid, setShownUid] = useState(uid)

  const others = members.filter((member) => member.uid !== uid)
  // Falls back to my week if that person leaves the household
  const shown = others.find((member) => member.uid === shownUid)
  const isMine = !shown
  const shownName = shown ? memberName(shown) : ''
  const meals = getMealsFor(items, shown?.uid ?? uid)
  const openMealOwner = openMeal && mealOwner(openMeal)

  const today = toLocalDay(new Date())
  const days = getWeekDays(today, weekOffset)

  const handleAdd = async (recipe: SharedRecipe) => {
    if (!adding?.slot) return
    try {
      await addMeal(recipe.id, recipe.title, adding.day, adding.slot, adding.forEveryone)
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
      {others.length > 0 && (
        <SegmentedControl
          label="Whose week"
          options={[{ value: uid, label: 'My week' }, ...others.map((member) => ({ value: member.uid, label: memberName(member) }))]}
          value={shown?.uid ?? uid}
          onChange={setShownUid}
        />
      )}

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
        <LoadError title="Couldn’t load your planner" onRetry={retry} />
      ) : (
        <ul className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          {days.map((day) => (
            <PlannerDay
              key={day}
              day={day}
              isToday={day === today}
              meals={getMealsForDay(meals, day)}
              onAdd={isMine ? () => setAdding({ day, forEveryone: false }) : undefined}
              onOpenMeal={setOpenMeal}
            />
          ))}
        </ul>
      )}

      {!isMine && !loading && !failed && (
        <p className="mt-3 text-center text-sm text-gray-600 dark:text-gray-400">
          Only {shownName} can change their own meals.
        </p>
      )}

      {adding && !adding.slot && (
        <MealSheet
          title={`Add to ${dayLabel(adding.day)}`}
          actions={MEAL_SLOTS.map(({ id, label }) => ({ label, onClick: () => setAdding({ ...adding, slot: id }) }))}
          onClose={() => setAdding(null)}
        >
          {others.length > 0 && (
            <>
              <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">Who is it for?</p>
              <SegmentedControl
                label="Who is it for?"
                options={[
                  { value: 'me', label: 'Just me' },
                  { value: 'everyone', label: 'Everyone' },
                ]}
                value={adding.forEveryone ? 'everyone' : 'me'}
                onChange={(who) => setAdding({ ...adding, forEveryone: who === 'everyone' })}
              />
            </>
          )}
        </MealSheet>
      )}

      {adding?.slot && (
        <RecipePicker
          subtitle={[slotLabel(adding.slot), dayLabel(adding.day), adding.forEveryone && 'For everyone'].filter(Boolean).join(' • ')}
          forEveryone={adding.forEveryone}
          onPick={handleAdd}
          onClose={() => setAdding(null)}
        />
      )}

      {openMeal && (
        <MealSheet
          title={openMeal.recipeTitle}
          description={`${slotLabel(openMeal.mealSlot)}, ${dayLabel(openMeal.date)}, for ${
            openMealOwner === null ? 'everyone' : openMealOwner === uid ? 'just me' : shownName
          }`}
          actions={[
            { label: 'View recipe', onClick: () => navigate(`/recipe/${openMeal.recipeId}`) },
            ...(openMealOwner === null || openMealOwner === uid
              ? [
                  {
                    label: openMealOwner === null ? 'Remove for everyone' : 'Remove from my week',
                    onClick: () => handleRemove(openMeal),
                    danger: true,
                  },
                ]
              : []),
          ]}
          onClose={() => setOpenMeal(null)}
        />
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
