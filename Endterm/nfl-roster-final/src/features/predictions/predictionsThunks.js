import { createAsyncThunk } from '@reduxjs/toolkit';
import {
  loadPredictions, makePrediction, removePrediction, settleGame, fetchGameResult,
} from '../../services/service';
import { toRejection, withRetry } from '../../store/thunkUtils';
import { fetchProfile } from '../profile/profileThunks';

export const fetchPredictions = createAsyncThunk(
  'predictions/fetchList',
  async ({ uid }, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => loadPredictions(uid));
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ uid, force }, { getState }) => {
      if (force) return true;
      const p = getState().predictions;
      if (p.uid !== uid || p.list.status === 'loading') return false;
      return p.list.status !== 'succeeded';
    },
  },
);

// The bankroll lives on the profile document and changes inside the same transaction as the prediction,
// so after every mutation we simply read the profile again instead of re-doing the maths on the client.
const refreshBankroll = (dispatch, uid) => dispatch(fetchProfile({ uid, force: true }));

export const placePrediction = createAsyncThunk(
  'predictions/place',
  async ({ uid, data }, { dispatch, rejectWithValue }) => {
    try {
      const created = await makePrediction(uid, data);
      refreshBankroll(dispatch, uid);
      return created;
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const cancelPrediction = createAsyncThunk(
  'predictions/cancel',
  async ({ uid, id }, { dispatch, rejectWithValue }) => {
    try {
      await removePrediction(uid, id);
      refreshBankroll(dispatch, uid);
      return id;
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

// Looks up the final score on ESPN and, if the game is over, pays the prediction out.
export const settlePrediction = createAsyncThunk(
  'predictions/settle',
  async ({ uid, id }, { getState, dispatch, rejectWithValue }) => {
    try {
      const prediction = getState().predictions.entities[id];
      if (!prediction || prediction.status !== 'pending') return { prediction: prediction ?? null, changed: false };

      const game = await fetchGameResult(prediction.gameId, prediction.kickoff);
      if (!game || !game.completed) return { prediction, changed: false };

      const settled = await settleGame(uid, id, game);
      if (settled.status !== 'pending') refreshBankroll(dispatch, uid);
      return { prediction: settled, changed: settled.status !== 'pending' };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    // never run the same settlement twice at once
    condition: ({ id }, { getState }) => !getState().predictions.settling[id],
  },
);
