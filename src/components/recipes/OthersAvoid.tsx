import { useRestrictions } from '../../hooks/useRestrictions'

/** Notes what the rest of the household avoids in a recipe, for whoever is cooking. */
export default function OthersAvoid({ ingredients }: { ingredients: string }) {
  const found = useRestrictions().checkOthers(ingredients)
  if (found.length === 0) return null
  return (
    <ul className="mb-2 text-sm text-gray-600 dark:text-gray-400">
      {found.map((other) => (
        <li key={other.uid}>
          {other.name} avoids {other.ingredients.join(', ')}
        </li>
      ))}
    </ul>
  )
}
