import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { LibraryState, LibraryRecipe } from '../types';

const initialState: LibraryState = {
  items: [],
  loading: true,
  error: null,
  tab: 'everyone',
  householdItems: [],
  householdStatus: 'loading',
  selectedCategory: 'all',
};

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    setLibraryRecipes: (state, action: PayloadAction<LibraryRecipe[]>) => {
      state.items = action.payload;
      state.loading = false;
      state.error = null;
    },
    setHouseholdLibrary: (state, action: PayloadAction<LibraryRecipe[]>) => {
      state.householdItems = action.payload;
      state.householdStatus = 'ready';
    },
    setHouseholdLibraryStatus: (state, action: PayloadAction<'loading' | 'error'>) => {
      state.householdItems = [];
      state.householdStatus = action.payload;
    },
    setLibraryTab: (state, action: PayloadAction<LibraryState['tab']>) => {
      state.tab = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
    },
  },
});

export const {
  setLibraryRecipes,
  setHouseholdLibrary,
  setHouseholdLibraryStatus,
  setLibraryTab,
  setLoading,
  setError,
  setSelectedCategory,
} = librarySlice.actions;
export default librarySlice.reducer;
