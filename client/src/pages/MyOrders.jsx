import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import orderService from "../services/orderService";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await orderService.getMyOrders();
        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load orders"
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const statusClass = (status) => {
    if (status === "delivered") {
      return "bg-green-100 text-green-800";
    }

    if (status === "shipped") {
      return "bg-blue-100 text-blue-800";
    }

    if (status === "cancelled") {
      return "bg-red-100 text-red-800";
    }

    return "bg-yellow-100 text-yellow-800";
  };

  if (loading) {
    return <p className="p-8 text-center">Loading your orders...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-red-600">{error}</p>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-lg border p-10 text-center">
          <h2 className="text-xl font-semibold">No orders yet</h2>

          <Link
            to="/"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-lg border bg-white p-5"
            >
              <div className="flex flex-wrap justify-between gap-3 border-b pb-4">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-medium">{order._id}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-medium">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Payment</p>
                  <p className="font-medium capitalize">
                    {order.paymentStatus}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-sm capitalize ${statusClass(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus.replaceAll("_", " ")}
                  </span>
                </div>
              </div>

              <div className="space-y-3 py-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.product}-${index}`}
                    className="flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                      <p className="text-sm text-gray-500 capitalize">
                        Fulfillment: {item.fulfillmentStatus || "confirmed"}
                      </p>
                    </div>

                    <p className="font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="font-bold">
                  Total: {formatPrice(order.totalAmount)}
                </p>

                <Link
                  to={`/orders/${order._id}`}
                  className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;