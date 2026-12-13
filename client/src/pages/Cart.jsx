import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

import {
  fetchCart,
  changeCartQuantity,
  deleteCartItem,
  emptyCart,
} from "../redux/cartSlice";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cart, loading, error } = useSelector(
    (state) => state.cart
  );

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleQuantityChange = (productId, quantity) => {
    dispatch(changeCartQuantity({ productId, quantity }));
  };

  const handleRemove = (productId) => {
    if (window.confirm("Remove this product from your cart?")) {
      dispatch(deleteCartItem(productId));
    }
  };

  const handleClear = () => {
    if (window.confirm("Clear your entire cart?")) {
      dispatch(emptyCart());
    }
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  if (loading && cart.items.length === 0) {
    return <p className="p-8 text-center">Loading cart...</p>;
  }

  if (error && cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => dispatch(fetchCart())}
          className="mt-4 rounded bg-gray-900 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-4xl p-12 text-center">
        <h1 className="text-3xl font-bold">Your Cart Is Empty</h1>
        <p className="mt-3 text-gray-600">
          Add some products to start shopping.
        </p>

        <Link
          to="/"
          className="mt-6 inline-block rounded bg-gray-900 px-6 py-3 text-white"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>

        <button
          onClick={handleClear}
          className="text-sm text-red-600 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded bg-red-50 p-3 text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-3">
        <div className="space-y-4 md:col-span-2">
          {cart.items.map((item) => {
            const product = item.product;

            return (
              <div
                key={product._id}
                className="flex flex-col gap-4 rounded-lg border bg-white p-4 sm:flex-row"
              >
                <img
                  src={
                    product.image ||
                    product.imageUrl ||
                    "https://placehold.co/120x120?text=Product"
                  }
                  alt={product.name || product.title}
                  className="h-28 w-28 rounded object-cover"
                />

                <div className="flex-1">
                  <Link
                    to={`/products/${product._id}`}
                    className="font-semibold hover:underline"
                  >
                    {product.name || product.title}
                  </Link>

                  <p className="mt-1 text-gray-600">
                    {formatPrice(product.price)} each
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Available: {product.stock}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      disabled={item.quantity <= 1 || loading}
                      onClick={() =>
                        handleQuantityChange(
                          product._id,
                          item.quantity - 1
                        )
                      }
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="min-w-6 text-center">
                      {item.quantity}
                    </span>

                    <button
                      disabled={
                        item.quantity >= product.stock || loading
                      }
                      onClick={() =>
                        handleQuantityChange(
                          product._id,
                          item.quantity + 1
                        )
                      }
                      className="rounded border px-3 py-1 disabled:opacity-40"
                    >
                      +
                    </button>

                    <button
                      disabled={loading}
                      onClick={() => handleRemove(product._id)}
                      className="ml-2 text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="font-semibold">
                  {formatPrice(item.itemTotal)}
                </div>
              </div>
            );
          })}
        </div>

        <div className="h-fit rounded-lg border p-6">
          <h2 className="text-xl font-semibold">Order Summary</h2>

          <div className="mt-5 flex justify-between">
            <span>Total Items</span>
            <span>{cart.totalItems}</span>
          </div>

          <div className="mt-4 flex justify-between border-t pt-4 font-bold">
            <span>Subtotal</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Delivery charges and applicable taxes will be calculated
            during checkout.
          </p>

          <button
            disabled={loading}
            onClick={() => navigate("/checkout")}
            className="mt-6 w-full rounded bg-gray-900 py-3 text-white hover:bg-gray-700"
          >
            Proceed to Checkout
          </button>

          <Link
            to="/"
            className="mt-4 block text-center text-sm text-gray-600 hover:underline"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;