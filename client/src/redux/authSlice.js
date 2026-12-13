import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import { getCurrentUser } from "../services/authService";

// Load logged-in user when application starts
export const loadUser = createAsyncThunk(
  "auth/loadUser",
  async (_, { rejectWithValue }) => {
    try {
      const user = await getCurrentUser();

      return user;

    } catch (error) {
      localStorage.removeItem("token");

      return rejectWithValue(
        error.response?.data?.message ||
        "Authentication session expired"
      );
    }
  }
);

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: null,
    token: localStorage.getItem("token"),
    isAuthenticated: false,
    loading: false,
    initialized: false,
    error: null
  },

  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;

      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      state.error = null;

      localStorage.setItem("token", token);
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.initialized = true;

      localStorage.removeItem("token");
    },

    clearAuthError: (state) => {
      state.error = null;
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(loadUser.pending, (state) => {
        state.loading = true;
      })

      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.initialized = true;
      })

      .addCase(loadUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.initialized = true;

        localStorage.removeItem("token");
      });
  }
});

export const {
  setCredentials,
  logout,
  clearAuthError
} = authSlice.actions;

export default authSlice.reducer;