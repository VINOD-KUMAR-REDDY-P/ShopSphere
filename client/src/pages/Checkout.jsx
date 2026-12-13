import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import orderService from "../services/orderService";
import { fetchCart } from "../redux/cartSlice";

// Load Razorpay's checkout script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cart } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [address, setAddress] = useState({
    fullName: user?.name || "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleChange = (e) => {
    setAddress({
      ...address,
      [e.target.name]: e.target.value,
    });
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const handlePayment = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!cart.items.length) {
      setMessage("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      // First load Razorpay checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay. Please try again.");
      }

      // Create payment order on backend
      const paymentOrder = await orderService.createOrder(address);

      const options = {
        key: paymentOrder.keyId,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "ShopSphere",
        description: "Shopping payment",
        order_id: paymentOrder.razorpayOrderId,

        prefill: {
          name: address.fullName,
          email: user?.email || "",
          contact: address.phone,
        },

        theme: {
          color: "#111827",
        },

        handler: async function (response) {
          try {
            setMessage("Verifying your payment...");

            const result = await orderService.verifyPayment({
              ...response,
              orderId: paymentOrder.orderId,
            });

            await dispatch(fetchCart());

            setMessage(
              result.message || "Payment successful!"
            );

            alert("Payment successful! Your order is confirmed.");

            navigate("/");
          } catch (error) {
            const errorMessage =
              error.response?.data?.message ||
              "Payment verification failed.";

            setMessage(errorMessage);
            alert(errorMessage);

            await dispatch(fetchCart());
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
            setMessage(
              "Payment window closed. Your order has not been confirmed."
            );
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", function (response) {
        setLoading(false);

        const description =
          response.error?.description ||
          "Payment failed. Please try again.";

        setMessage(description);
      });

      razorpay.open();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Unable to start payment.";

      setMessage(errorMessage);
      setLoading(false);
    }
  };

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-3xl p-10 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>

        <Link
          to="/"
          className="mt-5 inline-block text-blue-600 hover:underline"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Checkout
      </h1>

      {message && (
        <p className="mb-5 rounded bg-blue-50 p-3 text-blue-800">
          {message}
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-3">
        {/* Delivery address */}
        <form
          onSubmit={handlePayment}
          className="space-y-4 md:col-span-2"
        >
          <div className="rounded-lg border p-6">
            <h2 className="mb-5 text-xl font-semibold">
              Delivery Address
            </h2>

            {[
              {
                name: "fullName",
                label: "Full Name",
                placeholder: "Enter your full name",
              },
              {
                name: "phone",
                label: "Phone Number",
                placeholder: "Enter your phone number",
              },
              {
                name: "addressLine",
                label: "House / Street Address",
                placeholder: "Enter your address",
              },
              {
                name: "city",
                label: "City",
                placeholder: "Enter your city",
              },
              {
                name: "state",
                label: "State",
                placeholder: "Enter your state",
              },
              {
                name: "postalCode",
                label: "PIN Code",
                placeholder: "Enter your PIN code",
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="mb-1 block text-sm font-medium">
                  {field.label}
                </label>

                <input
                  type="text"
                  name={field.name}
                  value={address[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                  className="w-full rounded border px-3 py-2 outline-none focus:border-gray-700"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || !cart.items.length}
            className="w-full rounded bg-gray-900 py-3 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {loading
              ? "Processing..."
              : `Pay ${formatPrice(cart.subtotal)}`}
          </button>
        </form>

        {/* Order summary */}
        <div className="h-fit rounded-lg border p-6">
          <h2 className="mb-5 text-xl font-semibold">
            Order Summary
          </h2>

          <div className="space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.product._id}
                className="flex justify-between gap-3 text-sm"
              >
                <span>
                  {item.product.name || item.product.title}
                  {" "}× {item.quantity}
                </span>

                <span className="font-medium">
                  {formatPrice(item.itemTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-between border-t pt-4 font-bold">
            <span>Total</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Payment is processed securely through Razorpay.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;    