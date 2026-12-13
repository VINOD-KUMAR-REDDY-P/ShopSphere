import api from "./api";

const createOrder = async (shippingAddress) => {
  const response = await api.post(
    "/orders/create",
    shippingAddress
  );

  return response.data;
};

const verifyPayment = async (paymentData) => {
  const response = await api.post(
    "/orders/verify",
    paymentData
  );

  return response.data;
};

const getMyOrders = async () => {
  const response = await api.get("/orders/my-orders");
  return response.data;
};


const getOrderById = async (orderId) => {
  const response = await api.get(
    `/order-management/customer/${orderId}`
  );

  return response.data.order;
};

const orderService = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
};


export default orderService;