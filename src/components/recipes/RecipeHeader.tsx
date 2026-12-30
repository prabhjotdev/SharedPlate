import { useNavigate } from 'react-router-dom'
import ActionMenu from '../ui/ActionMenu'

interface RecipeHeaderProps {
  recipeId: string
  isFavorite: boolean
  addingToShopping: boolean
  duplicating: boolean
  onToggleFavorite: () => void
  onAddToShopping: () => void
  onDuplicate: () => void
  onCopyText: () => void
  onDelete: () => void
}

const ICON_BUTTON =
  'w-11 h-11 flex items-center justify-center rounded-full text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors'

export default function RecipeHeader(props: RecipeHeaderProps) {
  const navigate = useNavigate()

  return (
    <div className="flex items-center px-1 h-14 border-b border-gray-200 dark:border-gray-700">
      <button onClick={() => navigate(-1)} aria-label="Back" className={ICON_BUTTON}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div className="flex-1" />
      <button
        onClick={props.onToggleFavorite}
        aria-label={props.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        className={ICON_BUTTON}
      >
        <svg
          className={`w-6 h-6 ${props.isFavorite ? 'text-red-500' : ''}`}
          fill={props.isFavorite ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
      <button
        onClick={props.onAddToShopping}
        disabled={props.addingToShopping}
        aria-label="Add ingredients to shopping list"
        className={ICON_BUTTON}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </button>
      <ActionMenu
        label="More options"
        actions={[
          {
            label: 'Edit',
            icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
            onSelect: () => navigate(`/recipe/${props.recipeId}/edit`),
          },
          {
            label: 'Duplicate',
            icon: 'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z',
            onSelect: props.onDuplicate,
            disabled: props.duplicating,
          },
          {
            label: 'Copy as text',
            icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7h6m-6 4h4',
            onSelect: props.onCopyText,
          },
          {
            label: 'Delete recipe',
            icon: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
            onSelect: props.onDelete,
            destructive: true,
          },
        ]}
      />
    </div>
  )
}
