import { Link } from 'react-router-dom'

export default function AskAiLink({ label }: { label: string }) {
  return (
    <Link
      to="/library/ask"
      className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 3v4M17 5h4" />
      </svg>
      {label}
    </Link>
  )
}
