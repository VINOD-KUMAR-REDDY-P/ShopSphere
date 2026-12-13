import api from "./api";

export const getInventoryDashboard = async () => {
  const response = await api.get("/inventory/dashboard");
  return response.data;
};

export const getInventoryProducts = async () => {
  const response = await api.get("/inventory/products");
  return response.data.products;
};

export const updateInventory = async (productId, stockData) => {
  const response = await api.put(
    `/inventory/${productId}`,
    stockData
  );

  return response.data;
};

export const getInventoryHistory = async () => {
  const response = await api.get("/inventory/history");
  return response.data.history;
};