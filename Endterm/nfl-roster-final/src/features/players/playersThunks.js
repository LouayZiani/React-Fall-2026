import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchPlayers as apiFetchPlayers,
  fetchPlayer as apiFetchPlayer,
  createPlayer as apiCreatePlayer,
  fetchPlayerOptions as apiFetchPlayerOptions,
  fetchRandomPlayerId as apiFetchRandomPlayerId,
} from "../../services/service";
import { isFresh, toRejection, withRetry } from "../../store/thunkUtils";

export const listKey = (f = {}) =>
  JSON.stringify([
    (f.search ?? "").trim().toLowerCase(),
    f.team ?? "",
    f.position ?? "",
    f.conference ?? "",
    f.experience ?? "",
    f.age ?? "",
    f.sort ?? "name",
    f.page ?? 1,
    f.pageSize ?? 12,
  ]);

export const fetchPlayers = createAsyncThunk(
  "players/fetchList",
  async ({ filters }, { rejectWithValue }) => {
    try {
      const data = await withRetry(() => apiFetchPlayers(filters));
      return { ...data, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ filters, force }, { getState }) => {
      if (force) return true;
      const { lists, version } = getState().players;
      const entry = lists[listKey(filters)];
      if (!entry) return true;
      if (entry.status === "loading") return false;
      const upToDate = entry.version === version && isFresh(entry.fetchedAt);
      return !(entry.status === "succeeded" && upToDate);
    },
  },
);

export const fetchPlayerById = createAsyncThunk(
  "players/fetchById",
  async ({ id }, { rejectWithValue }) => {
    try {
      return await withRetry(() => apiFetchPlayer(id));
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ id, force }, { getState }) => {
      if (force) return true;
      const { entities, details } = getState().players;
      if (entities[Number(id)]) return false;
      return details[id]?.status !== "loading";
    },
  },
);

export const addPlayer = createAsyncThunk(
  "players/add",
  async (data, { rejectWithValue }) => {
    try {
      return await apiCreatePlayer(data);
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const fetchPlayerOptions = createAsyncThunk(
  "players/fetchOptions",
  async (_arg, { rejectWithValue }) => {
    try {
      const items = await withRetry(() => apiFetchPlayerOptions());
      return { items, fetchedAt: Date.now() };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
  {
    condition: ({ force } = {}, { getState }) => {
      if (force) return true;
      const { options, version } = getState().players;
      if (options.status === "loading") return false;
      return !(
        options.status === "succeeded" &&
        options.version === version &&
        isFresh(options.fetchedAt)
      );
    },
  },
);

export const fetchRandomPlayerId = createAsyncThunk(
  "players/fetchRandomId",
  async (_arg, { rejectWithValue }) => {
    try {
      return await withRetry(() => apiFetchRandomPlayerId());
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);
