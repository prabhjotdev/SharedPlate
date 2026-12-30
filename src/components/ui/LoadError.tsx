export default function LoadError({ title, onRetry }: { title: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center text-center py-16 px-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Check your connection and try again.</p>
      <button
        onClick={onRetry}
        className="min-h-[48px] px-6 rounded-xl font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors"
      >
        Try again
      </button>
    </div>
  )
}
