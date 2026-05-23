import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchWorkers = createAsyncThunk(
  'workers/fetchWorkers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/workers');
      return response.data; // Array of worker objects
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createWorker = createAsyncThunk(
  'workers/createWorker',
  async (workerData, { rejectWithValue }) => {
    try {
      const response = await api.post('/workers', workerData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateWorker = createAsyncThunk(
  'workers/updateWorker',
  async ({ id, workerData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/workers/${id}`, workerData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const toggleWorkerStatus = createAsyncThunk(
  'workers/toggleWorkerStatus',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/workers/${id}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const workerSlice = createSlice({
  name: 'workers',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchWorkers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createWorker.fulfilled, (state, action) => {
        state.list = [action.payload, ...state.list];
      })
      .addCase(updateWorker.fulfilled, (state, action) => {
        state.list = state.list.map((w) =>
          w._id === action.payload._id ? action.payload : w
        );
      })
      .addCase(toggleWorkerStatus.fulfilled, (state, action) => {
        state.list = state.list.map((w) =>
          w._id === action.payload._id ? action.payload : w
        );
      });
  },
});

export default workerSlice.reducer;