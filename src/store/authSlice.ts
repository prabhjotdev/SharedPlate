import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, User } from '../types';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isAllowed: false,
  loading: true,
  error: null,
  attempt: 0,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.isAllowed = false;
      state.error = null;
      // A signed-in user still has to be verified: setAllowed or setError ends the wait
      state.loading = !!action.payload;
    },
    setAllowed: (state, action: PayloadAction<boolean>) => {
      state.isAllowed = action.payload;
      state.loading = false;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },
    retryAuth: (state) => {
      state.attempt += 1;
      state.loading = true;
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isAllowed = false;
      state.loading = false;
      state.error = null;
    },
  },
});

export const { setUser, setAllowed, setError, retryAuth, logout } = authSlice.actions;
export default authSlice.reducer;
