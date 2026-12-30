interface SegmentedControlProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** A row of choices with exactly one picked. Scrolls sideways when there are many. */
export default function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 p-1 mb-3 rounded-2xl bg-gray-100 dark:bg-gray-700 overflow-x-auto scrollbar-hide">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          aria-pressed={option.value === value}
          className={`flex-1 min-w-[96px] min-h-[44px] px-3 rounded-xl font-semibold truncate transition-colors ${
            option.value === value
              ? 'bg-white dark:bg-gray-900 shadow-sm text-gray-900 dark:text-white'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
