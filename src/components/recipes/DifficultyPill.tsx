import type { Difficulty } from '../../types'

const STYLE: Record<Difficulty, string> = {
  easy: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
}

export default function DifficultyPill({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STYLE[difficulty]}`}>
      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
    </span>
  )
}
