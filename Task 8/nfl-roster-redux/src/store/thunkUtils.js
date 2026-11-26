// Small helpers shared by every feature's thunks.

// How long cached data counts as "fresh" (same as the old React Query staleTime).
export const STALE_MS = 5 * 60 * 1000;

export const isFresh = (fetchedAt) =>
  fetchedAt != null && Date.now() - fetchedAt < STALE_MS;

// ApiError is a class instance. Redux Toolkit's default error serializer would drop
// its `status` field, and the UI needs it to tell 404 (show NotFound) from 500 (show retry).
// So thunks reject with this plain object through rejectWithValue.
export const toRejection = (err) => ({
  message: err?.message || 'Something went wrong. Try again.',
  status: err?.status ?? null,
});

// Used inside the `rejected` cases: payload exists when we used rejectWithValue,
// action.error is the fallback for anything unexpected.
export const errorFrom = (action) =>
  action.payload ?? {
    message: action.error?.message || 'Something went wrong. Try again.',
    status: null,
  };

// Retry transient failures (network error or HTTP 5xx). 4xx errors (e.g. 404) are never retried.
export async function withRetry(fn, { retries = 1, delayMs = 400 } = {}) {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      const retryable = err?.status == null || err.status >= 500;
      if (!retryable || attempt >= retries) throw err;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}
