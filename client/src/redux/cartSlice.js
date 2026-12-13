import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import cartService from "../services/cartService";

const initialState = {
  cart: {
    items: [],
    totalItems: 0,
    subtotal: 0,
  },
  loading: false,
  error: null,
};

export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, thunkAPI) => {
    try {
      return await cartService.getCart();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to load cart"
      );
    }
  }
);

export const addCartItem = createAsyncThunk(
  "cart/addCartItem",
  async ({ productId, quantity = 1 }, thunkAPI) => {
    try {
      await cartService.addToCart(productId, quantity);
      return await cartService.getCart();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to add product"
      );
    }
  }
);

export const changeCartQuantity = createAsyncThunk(
  "cart/changeCartQuantity",
  async ({ productId, quantity }, thunkAPI) => {
    try {
      await cartService.updateCartItem(productId, quantity);
      return await cartService.getCart();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to update quantity"
      );
    }
  }
);

export const deleteCartItem = createAsyncThunk(
  "cart/deleteCartItem",
  async (productId, thunkAPI) => {
    try {
      await cartService.removeCartItem(productId);
      return await cartService.getCart();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to remove product"
      );
    }
  }
);

export const emptyCart = createAsyncThunk(
  "cart/emptyCart",
  async (_, thunkAPI) => {
    try {
      await cartService.clearCart();
      return await cartService.getCart();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Unable to clear cart"
      );
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    resetCart: (state) => {
      state.cart = initialState.cart;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addCartItem.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(changeCartQuantity.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(deleteCartItem.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.error = null;
      })
      .addCase(emptyCart.fulfilled, (state, action) => {
        state.cart = action.payload;
        state.error = null;
      })

      .addMatcher(
        (action) =>
          [
            addCartItem.rejected.type,
            changeCartQuantity.rejected.type,
            deleteCartItem.rejected.type,
            emptyCart.rejected.type,
          ].includes(action.type),
        (state, action) => {
          state.error = action.payload;
        }
      );
  },
});

export const { resetCart } = cartSlice.actions;

export default cartSlice.reducer;