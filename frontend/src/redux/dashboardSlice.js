import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchDashboardStats = createAsyncThunk('dashboard/stats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/attendance/dashboard');
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load stats');
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: null,
    weeklyAttendance: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.weeklyAttendance = action.payload.weeklyAttendance;
      })
      .addCase(fetchDashboardStats.rejected, (state) => { state.loading = false; });
  },
});

export default dashboardSlice.reducer;
