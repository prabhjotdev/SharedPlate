import { useState } from 'react'
import { parseIngredients, relatedIngredients } from '../../utils/restrictions'
import Sheet from '../ui/Sheet'

interface AddRestrictionSheetProps {
  title: string
  existing: string[]
  onAdd: (ingredients: string[]) => void
  onClose: () => void
}

export default function AddRestrictionSheet({ title, existing, onAdd, onClose }: AddRestrictionSheetProps) {
  const [typed, setTyped] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  const suggestions = [...new Set(parseIngredients(typed).flatMap(relatedIngredients))].filter((name) => !existing.includes(name))
  const chosen = [...new Set([...parseIngredients(typed), ...picked.filter((name) => suggestions.includes(name))])]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (chosen.length > 0) onAdd(chosen)
  }

  return (
    <Sheet title={title} onClose={onClose}>
      <form onSubmit={submit}>
        <input
          autoFocus
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          aria-label="Ingredient to avoid"
          placeholder="Such as milk"
          autoComplete="off"
          className="w-full min-h-[48px] px-4 text-base bg-white dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-500 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
        />
        {suggestions.length > 0 && (
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm text-gray-600 dark:text-gray-400">Also avoid these?</legend>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((name) => {
                const isPicked = picked.includes(name)
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={isPicked}
                    onClick={() => setPicked(isPicked ? picked.filter((other) => other !== name) : [...picked, name])}
                    className={`min-h-[44px] px-4 rounded-full border text-sm font-medium first-letter:uppercase ${
                      isPicked
                        ? 'bg-primary-600 border-primary-600 text-white'
                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
        <button
          type="submit"
          disabled={chosen.length === 0}
          className="w-full min-h-[48px] mt-4 rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {chosen.length > 1 ? `Add ${chosen.length} ingredients` : 'Add'}
        </button>
        <button type="button" onClick={onClose} className="w-full min-h-[48px] mt-2 font-medium text-gray-600 dark:text-gray-300">
          Cancel
        </button>
      </form>
    </Sheet>
  )
}
