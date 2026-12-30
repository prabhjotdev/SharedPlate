import type { Difficulty } from '../../types'
import type { TimeFilter } from '../../utils/recipeSearch'
import DifficultyPill from './DifficultyPill'

interface FilterSummaryProps {
  difficulty: Difficulty | 'all'
  time: TimeFilter
  hidingFlagged?: boolean
  onClear: () => void
}

const TIME_LABEL: Record<Exclude<TimeFilter, 'all'>, string> = {
  quick: '<15 min',
  medium: '15-30 min',
  long: '>30 min',
}
const PILL = 'px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-300'

/** What the closed filter panel is filtering by. */
export default function FilterSummary({ difficulty, time, hidingFlagged = false, onClear }: FilterSummaryProps) {
  if (difficulty === 'all' && time === 'all' && !hidingFlagged) return null
  return (
    <div className="flex flex-wrap items-center gap-2 mb-2 text-sm text-gray-600 dark:text-gray-400">
      <span>Filtering by:</span>
      {difficulty !== 'all' && <DifficultyPill difficulty={difficulty} />}
      {time !== 'all' && <span className={PILL}>{TIME_LABEL[time]}</span>}
      {hidingFlagged && <span className={PILL}>Hiding flagged</span>}
      <button onClick={onClear} className="min-h-[44px] px-2 font-medium text-primary-700 dark:text-primary-300">
        Clear
      </button>
    </div>
  )
}
