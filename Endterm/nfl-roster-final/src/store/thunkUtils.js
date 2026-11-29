export const STALE_MS = 5 * 60 * 1000;

export const isFresh = (fetchedAt) =>
  fetchedAt != null && Date.now() - fetchedAt < STALE_MS;

export const toRejection = (err) => ({
  message: err?.message || 'Something went wrong. Try again.',
  status: err?.status ?? null,
});

export const errorFrom = (action) =>
  action.payload ?? {
    message: action.error?.message || 'Something went wrong. Try again.',
    status: null,
  };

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
