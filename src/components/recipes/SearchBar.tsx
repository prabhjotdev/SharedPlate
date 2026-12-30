interface SearchBarProps {
  placeholder: string
  value: string
  onChange: (value: string) => void
  filtersOpen: boolean
  hasFilters: boolean
  onToggleFilters: () => void
}

/** Search box with the button that opens the filters. */
export default function SearchBar(props: SearchBarProps) {
  return (
    <div className="flex items-stretch gap-2">
      <div className="relative flex-1 min-w-0">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          aria-label={props.placeholder.replace('...', '')}
          placeholder={props.placeholder}
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          className="w-full min-h-[48px] pl-10 pr-4 bg-white dark:bg-gray-800 text-base text-gray-900 dark:text-white rounded-xl border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none placeholder-gray-500 dark:placeholder-gray-400"
        />
      </div>
      <button
        onClick={props.onToggleFilters}
        aria-label="Filters"
        aria-expanded={props.filtersOpen}
        className={`w-12 flex-shrink-0 flex items-center justify-center rounded-xl border transition-colors ${
          props.hasFilters
            ? 'bg-primary-100 dark:bg-primary-900/50 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300'
            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
        }`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
      </button>
    </div>
  )
}
