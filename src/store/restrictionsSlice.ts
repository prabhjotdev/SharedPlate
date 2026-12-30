import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { RestrictionData, RestrictionsState } from '../types'

const initialState: RestrictionsState = {
  status: 'loading',
  household: [],
  personal: {},
  oldFilters: [],
  activeFilterId: null,
}

const restrictionsSlice = createSlice({
  name: 'restrictions',
  initialState,
  reducers: {
    setRestrictions: (_state, action: PayloadAction<RestrictionData>) => ({ ...action.payload, status: 'ready' as const }),
    restrictionsLoading: () => initialState,
    restrictionsFailed: () => ({ ...initialState, status: 'error' as const }),
  },
})

export const { setRestrictions, restrictionsLoading, restrictionsFailed } = restrictionsSlice.actions
export default restrictionsSlice.reducer
