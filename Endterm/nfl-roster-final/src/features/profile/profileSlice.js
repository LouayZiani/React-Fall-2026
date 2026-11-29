import { createSlice } from '@reduxjs/toolkit';
import { errorFrom } from '../../store/thunkUtils';
import { userChanged } from '../../store/userActions';
import { fetchProfile, updateProfile } from './profileThunks';

const initialState = {
  uid: null,
  status: 'idle',
  data: null,
  error: null,
  requestId: null,
  fetchedAt: null,
  saving: { status: 'idle', error: null },
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(userChanged, (_state, action) => ({ ...initialState, uid: action.payload ?? null }))

      .addCase(fetchProfile.pending, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        Object.assign(state, { status: 'loading', error: null, requestId: action.meta.requestId });
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId || state.uid !== action.meta.arg.uid) return;
        Object.assign(state, { status: 'succeeded', ...action.payload });
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = errorFrom(action);
      })

      .addCase(updateProfile.pending, (state) => {
        state.saving = { status: 'loading', error: null };
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        if (state.uid !== action.meta.arg.uid) return;
        state.data = action.payload;
        state.saving = { status: 'succeeded', error: null };
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.saving = { status: 'failed', error: errorFrom(action) };
      });
  },
});

export default profileSlice.reducer;
