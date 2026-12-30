import { MEAL_SLOTS, fromLocalDay, mealOwner } from '../../utils/mealWeek'
import type { MealPlanItem } from '../../types'

interface PlannerDayProps {
  day: string
  isToday: boolean
  meals: MealPlanItem[]
  /** Left out when looking at someone else's week. */
  onAdd?: () => void
  onOpenMeal: (meal: MealPlanItem) => void
}

/** One row of the week: the date, its meals, and a button to add one. */
export default function PlannerDay({ day, isToday, meals, onAdd, onOpenMeal }: PlannerDayProps) {
  const date = fromLocalDay(day)
  const dateColor = isToday ? 'text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-white'

  return (
    <li
      aria-current={isToday ? 'date' : undefined}
      className={`flex items-center gap-3 min-h-[62px] py-1.5 pl-3 pr-1 border-b last:border-b-0 border-gray-200 dark:border-gray-700 ${
        isToday ? 'bg-primary-50 dark:bg-primary-900/40' : ''
      }`}
    >
      <div className={`w-11 flex-shrink-0 text-center leading-tight ${dateColor}`}>
        <span className={`block text-[13px] ${isToday ? 'font-medium' : 'text-gray-600 dark:text-gray-400'}`}>
          {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}
        </span>
        <span className="block text-lg font-bold">{date.getDate()}</span>
      </div>

      <div className="flex-1 min-w-0">
        {meals.length === 0 && <p className="text-sm text-gray-600 dark:text-gray-400">Nothing planned</p>}
        {meals.map((meal) => (
          <button
            key={meal.id}
            onClick={() => onOpenMeal(meal)}
            className="block w-full min-h-[44px] py-0.5 text-left leading-snug rounded-lg"
          >
            <span className="flex items-center gap-2 text-[13px] text-gray-600 dark:text-gray-400">
              {MEAL_SLOTS.find((slot) => slot.id === meal.mealSlot)?.label}
              {mealOwner(meal) === null && (
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-medium text-primary-700 dark:text-primary-300 ${
                    isToday ? 'bg-white dark:bg-gray-800' : 'bg-primary-50 dark:bg-primary-900/40'
                  }`}
                >
                  Everyone
                </span>
              )}
            </span>
            <span className="block font-medium break-words text-gray-900 dark:text-white">{meal.recipeTitle}</span>
          </button>
        ))}
      </div>

      {onAdd && (
        <button
          onClick={onAdd}
          aria-label={`Add a meal on ${date.toLocaleDateString('en-US', { weekday: 'long' })}`}
          className="w-11 h-11 flex-shrink-0 flex items-center justify-center rounded-full text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14M5 12h14" />
          </svg>
        </button>
      )}
    </li>
  )
}
