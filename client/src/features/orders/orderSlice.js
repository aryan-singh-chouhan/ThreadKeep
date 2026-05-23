import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });
      const query = params.toString();
      const response = await api.get(query ? `/orders?${query}` : '/orders');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await api.post('/orders', orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const assignOrderWorker = createAsyncThunk(
  'orders/assignOrderWorker',
  async ({ id, workerId, deliveryDate, workerSubmitDate }, { rejectWithValue }) => {
    try {
      const payload = { workerId, deliveryDate };
      if (workerSubmitDate) payload.workerSubmitDate = workerSubmitDate;
      const response = await api.put(`/orders/${id}/assign`, payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/orders/${id}/status`, { status });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const markOrderSubmitted = createAsyncThunk(
  'orders/markOrderSubmitted',
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/orders/${id}/markSubmitted`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteOrder = createAsyncThunk(
  'orders/deleteOrder',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/orders/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(assignOrderWorker.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o._id !== action.payload._id);
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o._id !== action.payload._id);
      })
      .addCase(markOrderSubmitted.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o._id !== action.payload._id);
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.list = state.list.filter((o) => o._id !== action.payload);
      });
  },
});

export default orderSlice.reducer;