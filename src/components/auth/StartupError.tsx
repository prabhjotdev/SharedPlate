import { useEffect } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '../../services/firebase'
import LoadError from '../ui/LoadError'

interface StartupErrorProps {
  title: string
  onRetry: () => void
}

/** Shown instead of the app when it could not start. Tries again by itself once back online. */
export default function StartupError({ title, onRetry }: StartupErrorProps) {
  useEffect(() => {
    window.addEventListener('online', onRetry)
    return () => window.removeEventListener('online', onRetry)
  }, [onRetry])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-warm-50 dark:bg-gray-900">
      <LoadError title={title} onRetry={onRetry} />
      <button onClick={() => signOut(auth)} className="min-h-[44px] px-4 -mt-12 font-medium text-gray-600 dark:text-gray-300">
        Log out
      </button>
    </div>
  )
}
