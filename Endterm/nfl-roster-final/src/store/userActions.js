import { createAction } from '@reduxjs/toolkit';

// Dispatched by AuthContext whenever the signed-in user changes (login, logout, switching accounts).
// Every slice that holds per-user data resets on it, so one user never sees another user's data.
export const userChanged = createAction('user/changed');
