import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { AI_URL } from '../config'
import { useAppDispatch, useAppSelector } from '../store'
import { setLibraryTab } from '../store/librarySlice'
import { showToast } from '../store/uiSlice'
import { useHouseholdLibrarySubscription } from '../hooks/useHouseholdLibrarySubscription'
import { useRecipesSubscription } from '../hooks/useRecipesSubscription'
import { useRestrictions } from '../hooks/useRestrictions'
import { AiError, requestAiRecipes } from '../services/aiRecipeService'
import { addAiRecipes } from '../services/householdLibraryService'
import { sameTitle } from '../utils/aiRecipes'
import AiRecipeReview, { type ReviewItem } from '../components/ai/AiRecipeReview'
import AskAiForm, { type AskForm } from '../components/ai/AskAiForm'
import { WarningNote } from '../components/recipes/DietaryWarning'

const BUTTON = 'w-full max-w-2xl mx-auto block min-h-[52px] rounded-xl font-semibold transition-colors disabled:opacity-50'
const PRIMARY = `${BUTTON} bg-primary-600 text-white hover:bg-primary-700`

function explain(error: unknown, householdId: string): string {
  const { code, limit, detail } = error instanceof AiError ? error : new AiError('unreachable')
  switch (code) {
    case 'daily-limit':
      return `You’ve used today’s ${limit} requests. More tomorrow.`
    case 'not-enabled':
      return `AI recipes aren’t turned on for this household. Its ID is ${householdId}`
    case 'not-configured':
      return 'The AI server isn’t set up yet. Check its settings in Cloudflare.'
    case 'bad-key':
      return 'ChatGPT didn’t accept the key. Check it in Cloudflare.'
    case 'no-credit':
      return 'The ChatGPT account is out of credit. Add some on OpenAI’s billing page.'
    case 'spend-limit':
      return 'The ChatGPT account reached its spending limit. You can raise it in OpenAI’s settings.'
    case 'no-model':
      return 'The ChatGPT key can’t use this AI model. Check the key’s project in OpenAI’s settings.'
    case 'busy':
      return 'ChatGPT is busy. Wait a minute and try again.'
    case 'too-slow':
      return 'ChatGPT took too long. Try again, or ask for fewer recipes.'
    case 'unreadable':
      return 'ChatGPT’s answer couldn’t be used. Try again, or change what you asked for.'
    case 'no-database':
      return 'The AI server couldn’t check your household. Check the project ID in Cloudflare.'
    case 'signed-out':
      return 'Your sign-in wasn’t accepted. Log out and in again, and check the project ID in Cloudflare.'
    case 'unreachable':
      return 'We couldn’t get recipes. Check your connection and try again.'
    default:
      return `ChatGPT couldn’t answer. Try again in a minute.${detail ? ` (${detail})` : ''}`
  }
}

export default function AskAiPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const household = useAppSelector((state) => state.household.household)
  const uid = useAppSelector((state) => state.auth.user?.uid)
  const recipes = useAppSelector((state) => state.recipes.items)
  const { items: library, householdItems } = useAppSelector((state) => state.library)
  const { status, check, checkOthers, checkOthersFilters, listAvoided } = useRestrictions()
  useRecipesSubscription()
  useHouseholdLibrarySubscription()

  const [form, setForm] = useState<AskForm>({ want: '', count: '5', who: 'everyone' })
  const [stage, setStage] = useState<'ask' | 'writing' | 'review'>('ask')
  const [error, setError] = useState<string | null>(null)
  const [found, setFound] = useState<ReviewItem[]>([])
  const [kept, setKept] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  if (!AI_URL) return <Navigate to="/library" replace />
  if (!household || !uid) return null

  const forEveryone = form.who === 'everyone'
  const avoiding = listAvoided(forEveryone)

  const getRecipes = async () => {
    const request = new AbortController()
    pending.current = request
    setError(null)
    setStage('writing')
    try {
      const drafts = await requestAiRecipes({ want: form.want, count: Number(form.count), avoid: avoiding }, request.signal)
      if (request.signal.aborted) return
      const existing = [...recipes, ...library, ...householdItems]
      const items = drafts.map((recipe) => ({
        recipe,
        othersWarnings: !forEveryone ? [] : [
          ...checkOthers(recipe.ingredients).map((other) => `${other.name} avoids ${other.ingredients.join(', ')}`),
          ...checkOthersFilters(recipe.ingredients).map(
            (filter) => `Contains ${filter.ingredients.join(', ')}, blocked by the old “${filter.name}” filter`
          ),
        ],
        isDuplicate: existing.some((other) => sameTitle(other.title, recipe.title)),
      }))
      setFound(items)
      // The AI can ignore what it was told to avoid, so those start unticked
      setKept(items.flatMap(({ recipe, othersWarnings, isDuplicate }, i) =>
        check(recipe.ingredients).length > 0 || othersWarnings.length > 0 || isDuplicate ? [] : [i]
      ))
      setStage('review')
    } catch (err) {
      if (request.signal.aborted) return
      console.error('Failed to get AI recipes:', err)
      setError(explain(err, household.id))
      setStage('ask')
    }
  }

  const cancel = () => {
    pending.current?.abort()
    setStage('ask')
  }

  const save = async () => {
    setSaving(true)
    try {
      await addAiRecipes(kept.map((i) => found[i].recipe), household.id, uid)
      dispatch(setLibraryTab('household'))
      dispatch(showToast({ message: `Added ${kept.length} ${kept.length === 1 ? 'recipe' : 'recipes'} to your household`, type: 'success' }))
      navigate('/library', { replace: true })
    } catch (err) {
      console.error('Failed to save AI recipes:', err)
      dispatch(showToast({ message: 'Couldn’t save the recipes. Try again.', type: 'error' }))
      setSaving(false)
    }
  }

  const goBack = () => {
    if (stage === 'ask') navigate(-1)
    else cancel()
  }

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-gray-900 pb-28">
      <header className="sticky top-0 z-10 flex items-center h-16 px-1 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <button onClick={goBack} aria-label="Back" className="w-11 h-11 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{stage === 'review' ? 'Choose what to keep' : 'Ask AI'}</h1>
      </header>

      <main className="max-w-2xl mx-auto p-4">
        {stage === 'ask' && (
          <>
            <AskAiForm form={form} onChange={setForm} avoiding={avoiding} canChooseWho={household.members.length > 1} error={error} />
            {status === 'error' && (
              <WarningNote className="mt-4">We can’t load your restrictions, so we can’t ask for recipes that fit them.</WarningNote>
            )}
          </>
        )}
        {stage === 'writing' && (
          <>
            <div role="status">
              <p className="text-lg font-bold text-gray-900 dark:text-white">Writing {form.count} recipes…</p>
              <p className="mb-4 text-gray-600 dark:text-gray-400">This can take up to a minute.</p>
            </div>
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-4 mb-3 space-y-3 animate-pulse bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
                <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
              </div>
            ))}
          </>
        )}
        {stage === 'review' && (
          <AiRecipeReview
            items={found}
            kept={kept}
            onToggle={(i) => setKept(kept.includes(i) ? kept.filter((other) => other !== i) : [...kept, i])}
          />
        )}
      </main>

      <footer className="fixed bottom-0 inset-x-0 pb-safe bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="p-4">  
          {stage === 'ask' && (
            <button onClick={getRecipes} disabled={status !== 'ready'} className={PRIMARY}>
              {error ? 'Try again' : 'Get recipes'}
            </button>
          )}
          {stage === 'writing' && (
            <button onClick={cancel} className={`${BUTTON} bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white`}>
              Cancel
            </button>
          )}
          {stage === 'review' && (
            <button onClick={save} disabled={kept.length === 0 || saving} className={PRIMARY}>
              {saving ? 'Adding…' : kept.length > 0 ? `Add ${kept.length} to Library` : 'Choose at least one'}
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
