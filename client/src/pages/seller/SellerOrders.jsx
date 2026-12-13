import { useEffect, useState } from "react";
import sellerOrderService from "../../services/sellerOrderService";

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await sellerOrderService.getSellerOrders();
      setOrders(data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load seller orders"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, productId, status) => {
    try {
      await sellerOrderService.updateSellerItemStatus(
        orderId,
        productId,
        status
      );

      await loadOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update order"
      );
    }
  };

  if (loading) {
    return <p className="p-8 text-center">Loading orders...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Seller Orders</h1>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          No paid orders contain your products yet.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-lg border p-5"
            >
              <div className="mb-4 border-b pb-4">
                <p className="font-semibold">
                  Order: {order._id}
                </p>

                <p className="text-sm text-gray-600">
                  Customer: {order.customer?.name}
                </p>

                <p className="text-sm text-gray-600">
                  Email: {order.customer?.email}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  Delivery: {order.shippingAddress?.addressLine},{" "}
                  {order.shippingAddress?.city},{" "}
                  {order.shippingAddress?.state},{" "}
                  {order.shippingAddress?.postalCode}
                </p>
              </div>

              {order.items.map((item, index) => {
                const status =
                  item.fulfillmentStatus || "confirmed";

                return (
                  <div
                    key={`${item.product}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-4 border-b py-4 last:border-0"
                  >
                    <div>
                      <p className="font-semibold">{item.name}</p>

                      <p className="text-sm text-gray-600">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-sm text-gray-600">
                        Total: ₹
                        {(
                          item.price * item.quantity
                        ).toLocaleString("en-IN")}
                      </p>

                      <p className="text-sm capitalize">
                        Status: {status}
                      </p>
                    </div>

                    <div>
                      {status === "confirmed" && (
                        <button
                          onClick={() =>
                            updateStatus(
                              order._id,
                              item.product,
                              "processing"
                            )
                          }
                          className="rounded bg-gray-900 px-4 py-2 text-white"
                        >
                          Start Processing
                        </button>
                      )}

                      {status === "processing" && (
                        <button
                          onClick={() =>
                            updateStatus(
                              order._id,
                              item.product,
                              "shipped"
                            )
                          }
                          className="rounded bg-gray-900 px-4 py-2 text-white"
                        >
                          Mark Shipped
                        </button>
                      )}

                      {status === "shipped" && (
                        <button
                          onClick={() =>
                            updateStatus(
                              order._id,
                              item.product,
                              "delivered"
                            )
                          }
                          className="rounded bg-green-700 px-4 py-2 text-white"
                        >
                          Mark Delivered
                        </button>
                      )}

                      {status === "delivered" && (
                        <span className="font-medium text-green-700">
                          Delivered
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerOrders;