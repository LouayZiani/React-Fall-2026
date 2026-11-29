import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import {
  fetchPredictions, placePrediction, cancelPrediction, settlePrediction,
} from '../features/predictions/predictionsThunks';
import { resetPredictionMutation } from '../features/predictions/predictionsSlice';
import {
  selectAllPredictions, selectPredictionsList, selectPredictionMutation, selectPredictionStats,
} from '../features/predictions/predictionsSelectors';
import { isSettleable } from '../utils/predictions';

// Business-logic hook for predictions: loads them, settles finished games, places and cancels picks.
export default function usePredictions() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const stateUid = useSelector((state) => state.predictions.uid);
  const uid = user?.uid && stateUid === user.uid ? user.uid : null;

  const list = useSelector(selectPredictionsList);
  const data = useSelector(selectAllPredictions);
  const stats = useSelector(selectPredictionStats);
  const mutation = useSelector(selectPredictionMutation);
  const tried = useRef(new Set());

  useEffect(() => {
    if (uid) dispatch(fetchPredictions({ uid }));
  }, [dispatch, uid]);

  // Pay out every pending prediction whose game should be over. One try per prediction per mount.
  useEffect(() => {
    if (!uid || list.status !== 'succeeded') return;
    data.filter((p) => isSettleable(p) && !tried.current.has(p.id)).forEach((p) => {
      tried.current.add(p.id);
      dispatch(settlePrediction({ uid, id: p.id }));
    });
  }, [dispatch, uid, list.status, data]);

  const place = useCallback((payload) => dispatch(placePrediction({ uid, data: payload })).unwrap(), [dispatch, uid]);
  const cancel = useCallback((id) => dispatch(cancelPrediction({ uid, id })).unwrap(), [dispatch, uid]);
  const reset = useCallback(() => dispatch(resetPredictionMutation()), [dispatch]);

  const loaded = list.fetchedAt != null;
  return {
    data,
    stats,
    place,
    cancel,
    reset,
    isPending: !loaded && list.status !== 'failed',
    isError: list.status === 'failed' && !loaded,
    error: list.error,
    refetch: useCallback(() => dispatch(fetchPredictions({ uid, force: true })), [dispatch, uid]),
    mutating: mutation.status === 'loading',
    mutationError: mutation.error,
    message: mutation.message,
  };
}
