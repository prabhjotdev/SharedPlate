interface ServingsControlProps {
  servings: number
  /** What the ingredient amounts were written for. */
  original: number
  /** False for older recipes that never said how many they serve. */
  isOriginalKnown: boolean
  onChange: (servings: number) => void
}

const STEP_BUTTON =
  'w-11 h-11 flex items-center justify-center rounded-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-xl font-semibold text-gray-900 dark:text-white disabled:opacity-40'

export default function ServingsControl({ servings, original, isOriginalKnown, onChange }: ServingsControlProps) {
  const isAdjusted = servings !== original

  return (
    <div className="flex items-center gap-2 mb-6 py-3 pl-4 pr-3 bg-primary-50 dark:bg-primary-900/30 rounded-xl">
      <div className="flex-1 min-w-0" aria-live="polite">
        <p className="font-semibold text-gray-900 dark:text-white">Cooking for {servings}</p>
        {isAdjusted && (
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {isOriginalKnown && `Recipe serves ${original}. `}Amounts are adjusted.
          </p>
        )}
        {isAdjusted && (
          <button
            onClick={() => onChange(original)}
            className="min-h-[44px] -my-1.5 text-sm font-medium underline text-primary-700 dark:text-primary-300"
          >
            Show original amounts
          </button>
        )}
      </div>
      <button onClick={() => onChange(servings - 1)} disabled={servings <= 1} aria-label="Fewer servings" className={STEP_BUTTON}>
        −
      </button>
      <button onClick={() => onChange(servings + 1)} disabled={servings >= 20} aria-label="More servings" className={STEP_BUTTON}>
        +
      </button>
    </div>
  )
}
