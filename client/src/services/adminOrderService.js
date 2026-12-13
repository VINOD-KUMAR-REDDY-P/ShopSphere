import api from "./api";

const getAllOrders = async () => {
  const response = await api.get("/order-management/admin");
  return response.data.orders;
};

const updateItemStatus = async (
  orderId,
  productId,
  status
) => {
  const response = await api.put(
    `/order-management/admin/${orderId}/items/${productId}/status`,
    { status }
  );

  return response.data;
};

const adminOrderService = {
  getAllOrders,
  updateItemStatus,
};

export default adminOrderService;