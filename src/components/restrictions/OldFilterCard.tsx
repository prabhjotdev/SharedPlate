import type { OldDietaryFilter } from '../../types'

interface OldFilterCardProps {
  filter: OldDietaryFilter
  isOn: boolean
  onChoose: (choice: 'household' | 'me' | 'none') => void
}

const CHOICE = 'flex-1 min-h-[48px] rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors'

/** Asks where a filter from before there were lists belongs. */
export default function OldFilterCard({ filter, isOn, onChoose }: OldFilterCardProps) {
  return (
    <section aria-label={filter.name} className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-primary-500">
      <h2 className="font-bold text-gray-900 dark:text-white">Where does “{filter.name}” belong?</h2>
      <p className="mt-1 mb-3 text-sm text-gray-600 dark:text-gray-400">
        {filter.blockedIngredients.length > 0 ? `It blocks ${filter.blockedIngredients.join(', ')}.` : 'It is empty.'}
        {isOn && ' It keeps warning you until you choose.'}
      </p>
      <div className="flex gap-2">
        <button onClick={() => onChoose('household')} className={CHOICE}>
          Household
        </button>
        <button onClick={() => onChoose('me')} className={CHOICE}>
          Just me
        </button>
      </div>
      <button onClick={() => onChoose('none')} className="w-full min-h-[44px] mt-1 text-sm font-semibold text-red-700 dark:text-red-300">
        I don’t need it
      </button>
    </section>
  )
}
