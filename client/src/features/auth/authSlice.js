import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// Async Thunk utilizing Axios instance for authentication handling
export const loginAdmin = createAsyncThunk(
  'auth/loginAdmin',
  async (credentials, { rejectWithValue }) => {
    try {
      // Structure mirrors backend response: { success: true, data: { token } }
      const response = await api.post('/auth/login', credentials);
      return response.data; 
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const getSavedToken = () => {
  try {
    return localStorage.getItem('threadkeep_token') || null;
  } catch {
    return null;
  }
};

const savedToken = getSavedToken();

const initialState = {
  token: savedToken,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      localStorage.removeItem('threadkeep_token');
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        try {
          localStorage.setItem('threadkeep_token', action.payload.token);
        } catch {
          // storage unavailable — still set in-memory state
        }
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;