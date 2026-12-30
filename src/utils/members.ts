import type { HouseholdMember } from '../types'

/** What to call a member: their name, or the start of their email. */
export const memberName = (member: Pick<HouseholdMember, 'displayName' | 'email'>): string =>
  member.displayName || member.email.split('@')[0]
