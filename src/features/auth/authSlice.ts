import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../../types';

interface AuthState {
  token: string | null;
  user: User | null;
  restored: boolean; // false until we have checked AsyncStorage on launch
}

const initialState: AuthState = { token: null, user: null, restored: false };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.restored = true;
    },
    signedOut(state) {
      state.token = null;
      state.user = null;
      state.restored = true;
    },
  },
});

export const { signedIn, signedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
