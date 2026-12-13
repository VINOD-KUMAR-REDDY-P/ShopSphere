import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import orderService from "../services/orderService";

const OrderDetails = () => {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await orderService.getOrderById(orderId);
        setOrder(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load order"
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId]);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  if (loading) {
    return <p className="p-8 text-center">Loading order...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-red-600">{error}</p>;
  }

  if (!order) {
    return <p className="p-8 text-center">Order not found.</p>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link
        to="/my-orders"
        className="text-sm text-blue-600 hover:underline"
      >
        ← Back to My Orders
      </Link>

      <h1 className="mb-2 mt-5 text-3xl font-bold">
        Order Details
      </h1>

      <p className="mb-6 break-all text-sm text-gray-500">
        Order ID: {order._id}
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border p-5">
          <h2 className="mb-3 text-lg font-semibold">
            Delivery Address
          </h2>

          <p>{order.shippingAddress.fullName}</p>
          <p>{order.shippingAddress.phone}</p>
          <p>{order.shippingAddress.addressLine}</p>
          <p>
            {order.shippingAddress.city},{" "}
            {order.shippingAddress.state}
          </p>
          <p>{order.shippingAddress.postalCode}</p>
          <p>{order.shippingAddress.country}</p>
        </div>

        <div className="rounded-lg border p-5">
          <h2 className="mb-3 text-lg font-semibold">
            Payment Information
          </h2>

          <p>
            Payment:{" "}
            <span className="capitalize">{order.paymentStatus}</span>
          </p>

          <p>
            Order Status:{" "}
            <span className="capitalize">
              {order.orderStatus.replaceAll("_", " ")}
            </span>
          </p>

          <p className="break-all">
            Payment ID: {order.razorpayPaymentId || "Not available"}
          </p>

          <p className="mt-3 font-bold">
            Total: {formatPrice(order.totalAmount)}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border p-5">
        <h2 className="mb-5 text-lg font-semibold">
          Products and Delivery Progress
        </h2>

        <div className="space-y-5">
          {order.items.map((item, index) => {
            const steps = [
              "confirmed",
              "processing",
              "shipped",
              "delivered",
            ];

            const currentStatus =
              item.fulfillmentStatus || "confirmed";

            const currentIndex = steps.indexOf(currentStatus);

            return (
              <div
                key={`${item.product?._id || item.product}-${index}`}
                className="border-b pb-5 last:border-0"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <p className="font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>

                {currentStatus === "cancelled" ? (
                  <p className="mt-4 font-medium text-red-600">
                    This item has been cancelled.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {steps.map((step, stepIndex) => (
                      <div key={step} className="text-center">
                        <div
                          className={`mx-auto h-3 w-3 rounded-full ${
                            stepIndex <= currentIndex
                              ? "bg-green-600"
                              : "bg-gray-300"
                          }`}
                        />

                        <p className="mt-2 text-xs capitalize text-gray-600">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;