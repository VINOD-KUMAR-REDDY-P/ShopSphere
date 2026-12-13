import { useEffect, useState } from "react";
import adminOrderService from "../../services/adminOrderService";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);

      const data = await adminOrderService.getAllOrders();

      setOrders(data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load orders"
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
      await adminOrderService.updateItemStatus(
        orderId,
        productId,
        status
      );

      await loadOrders();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update status"
      );
    }
  };

  if (loading) {
    return <p className="p-8 text-center">Loading orders...</p>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold">Manage Orders</h1>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      {orders.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          No orders found.
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-lg border p-5"
            >
              <div className="mb-4 flex flex-wrap justify-between gap-3 border-b pb-4">
                <div>
                  <p className="font-semibold">
                    Order ID: {order._id}
                  </p>

                  <p className="text-sm text-gray-600">
                    Customer: {order.customer?.name || "Unknown"}
                  </p>

                  <p className="text-sm text-gray-600">
                    Email: {order.customer?.email || "Unknown"}
                  </p>
                </div>

                <div>
                  <p className="capitalize">
                    Payment: {order.paymentStatus}
                  </p>

                  <p className="capitalize">
                    Order: {order.orderStatus}
                  </p>

                  <p className="font-bold">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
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
                        Seller ID: {item.seller}
                      </p>

                      <p className="text-sm capitalize">
                        Status: {status}
                      </p>
                    </div>

                    {order.paymentStatus === "paid" &&
                      status !== "delivered" &&
                      status !== "cancelled" && (
                        <select
                          value={status}
                          onChange={(e) =>
                            updateStatus(
                              order._id,
                              item.product,
                              e.target.value
                            )
                          }
                          className="rounded border p-2"
                        >
                          <option value="confirmed">
                            Confirmed
                          </option>
                          <option value="processing">
                            Processing
                          </option>
                          <option value="shipped">
                            Shipped
                          </option>
                          <option value="delivered">
                            Delivered
                          </option>
                        </select>
                      )}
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

export default AdminOrders;