import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store'
import { showToast } from '../store/uiSlice'
import { useRestrictions } from '../hooks/useRestrictions'
import { addRestrictions, removeRestriction, settleOldFilter } from '../services/restrictionService'
import AddRestrictionSheet from '../components/restrictions/AddRestrictionSheet'
import OldFilterCard from '../components/restrictions/OldFilterCard'
import RestrictionCard from '../components/restrictions/RestrictionCard'
import LoadError from '../components/ui/LoadError'

export default function RestrictionsPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const household = useAppSelector((state) => state.household.household)
  const uid = useAppSelector((state) => state.auth.user?.uid)
  const activeFilterId = useAppSelector((state) => state.restrictions.activeFilterId)
  const { status, household: shared, mine, others, unsettledFilters } = useRestrictions()
  const [addingTo, setAddingTo] = useState<'household' | 'me' | null>(null)

  if (!household || !uid) return null

  // The lists update at once; this only reports a change the server refused
  const save = (change: Promise<void>) =>
    change.catch((error) => {
      console.error('Error saving restrictions:', error)
      dispatch(showToast({ message: 'Couldn’t save that change', type: 'error' }))
    })

  const add = (ingredients: string[]) => {
    save(addRestrictions(household.id, addingTo === 'household' ? null : uid, ingredients))
    setAddingTo(null)
  }

  return (
    <div className="min-h-screen bg-warm-50 dark:bg-gray-900 pb-8">
      <header className="flex items-center h-16 px-1 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-11 h-11 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-900 dark:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Restrictions</h1>
      </header>

      {status === 'loading' ? (
        <div role="status" className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
          <span className="sr-only">Loading</span>
        </div>
      ) : status === 'error' ? (
        <LoadError title="Couldn’t load your restrictions" onRetry={() => window.location.reload()} />
      ) : (
        <div className="max-w-4xl mx-auto p-4 space-y-3">
          {unsettledFilters.map((filter) => (
            <OldFilterCard
              key={filter.id}
              filter={filter}
              isOn={filter.id === activeFilterId}
              onChoose={(choice) => save(settleOldFilter(household.id, uid, filter, choice))}
            />
          ))}
          <div className="grid gap-3 md:grid-cols-2 md:items-start">
            <RestrictionCard
              title="Household"
              description={`Applies to everyone in ${household.name}. Any member can change it.`}
              ingredients={shared}
              onAdd={() => setAddingTo('household')}
              onRemove={(name) => save(removeRestriction(household.id, null, name))}
            />
            <RestrictionCard
              title="Just me"
              description="Only affects what you see. Others can see this list."
              ingredients={mine}
              onAdd={() => setAddingTo('me')}
              onRemove={(name) => save(removeRestriction(household.id, uid, name))}
            />
          </div>
          {others.map((other) => (
            <section
              key={other.uid}
              aria-label={other.name}
              className="p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <h2 className="font-bold text-gray-900 dark:text-white">{other.name}</h2>
              <ul className="flex flex-wrap gap-2 mt-3">
                {other.ingredients.map((name) => (
                  <li key={name} className="px-3.5 py-2 rounded-full bg-gray-100 dark:bg-gray-700 text-sm font-medium text-gray-900 dark:text-white first-letter:uppercase">
                    {name}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="px-1 text-sm text-gray-600 dark:text-gray-400">
            We look for these words in the ingredients. For a serious allergy, always read them yourself.
          </p>
        </div>
      )}

      {addingTo && (
        <AddRestrictionSheet
          title={addingTo === 'household' ? 'Add for the household' : 'Add for just me'}
          existing={addingTo === 'household' ? shared : mine}
          onAdd={add}
          onClose={() => setAddingTo(null)}
        />
      )}
    </div>
  )
}
