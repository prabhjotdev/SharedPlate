import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store'
import { restrictionsFailed, restrictionsLoading, setRestrictions } from '../store/restrictionsSlice'
import { subscribeToRestrictions } from '../services/restrictionService'
import { memberName } from '../utils/members'
import { findRestricted, mentions, type Restriction } from '../utils/restrictions'

/** Keeps the household's restrictions live. Used once, around the whole app. */
export function useRestrictionsSubscription() {
  const dispatch = useAppDispatch()
  const householdId = useAppSelector((state) => state.household.household?.id)
  const uid = useAppSelector((state) => state.auth.user?.uid)

  useEffect(() => {
    dispatch(restrictionsLoading())
    if (!householdId || !uid) return
    return subscribeToRestrictions(
      householdId,
      uid,
      (data) => dispatch(setRestrictions(data)),
      () => dispatch(restrictionsFailed())
    )
  }, [dispatch, householdId, uid])
}

/** What the signed-in person avoids. Until status is "ready", an empty check does not mean safe. */
export function useRestrictions() {
  const { status, household, personal, oldFilters, activeFilterId } = useAppSelector((state) => state.restrictions)
  const uid = useAppSelector((state) => state.auth.user?.uid) ?? ''
  const members = useAppSelector((state) => state.household.household?.members) ?? []

  const mine = personal[uid] ?? []
  const unsettledFilters = oldFilters.filter((filter) => !filter.handledBy.includes(uid))
  const oldFilter = unsettledFilters.find((filter) => filter.id === activeFilterId) ?? null
  const others = members
    .filter((member) => member.uid !== uid && personal[member.uid]?.length > 0)
    .map((member) => ({
      uid: member.uid,
      name: memberName(member),
      ingredients: personal[member.uid],
    }))

  // Which old filter someone else uses is private, so any they haven't settled may be theirs
  const othersFilters = oldFilters.filter(
    (filter) => filter !== oldFilter && members.some(({ uid: id }) => id !== uid && !filter.handledBy.includes(id))
  )

  return {
    status,
    household,
    mine,
    others,
    unsettledFilters,
    hasAny: household.length > 0 || mine.length > 0 || (oldFilter?.blockedIngredients.length ?? 0) > 0,
    /** Everything this person, or the whole household, avoids. */
    listAvoided: (everyone: boolean): string[] => [
      ...new Set([
        ...household,
        ...mine,
        ...(oldFilter?.blockedIngredients ?? []),
        ...(everyone ? others.flatMap((other) => other.ingredients) : []),
        ...(everyone ? othersFilters.flatMap((filter) => filter.blockedIngredients) : []),
      ]),
    ],
    /** What this person avoids in a recipe. */
    check: (ingredients: string): Restriction[] => findRestricted(ingredients, { household, mine, oldFilter }),
    /** What other members avoid in a recipe, beyond the household list. */
    checkOthers: (ingredients: string) =>
      others
        .map((other) => ({
          ...other,
          ingredients: other.ingredients.filter((name) => !household.includes(name) && mentions(ingredients, name)),
        }))
        .filter((other) => other.ingredients.length > 0),
    /** Old filters that someone else may still use and that a recipe doesn't fit. */
    checkOthersFilters: (ingredients: string) =>
      othersFilters
        .map(({ name, blockedIngredients }) => ({
          name,
          ingredients: blockedIngredients.filter((blocked) => mentions(ingredients, blocked)),
        }))
        .filter((filter) => filter.ingredients.length > 0),
  }
}
