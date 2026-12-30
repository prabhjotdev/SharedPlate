/** Says which dietary filter is on and how many recipes it flags. */
export default function DietaryBanner({ name, flagged }: { name: string; flagged: number }) {
  return (
    <p className="mb-4 px-4 py-2.5 rounded-xl text-sm font-medium bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-200">
      {name} is on. {flagged === 0 ? 'No recipes are' : flagged === 1 ? '1 recipe is' : `${flagged} recipes are`} flagged.
    </p>
  )
}
