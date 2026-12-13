import api from "./api";

const getSellerOrders = async () => {
  const response = await api.get("/order-management/seller");
  return response.data.orders;
};

const updateSellerItemStatus = async (
  orderId,
  productId,
  status
) => {
  const response = await api.put(
    `/order-management/seller/${orderId}/items/${productId}/status`,
    { status }
  );

  return response.data;
};

const sellerOrderService = {
  getSellerOrders,
  updateSellerItemStatus,
};

export default sellerOrderService;