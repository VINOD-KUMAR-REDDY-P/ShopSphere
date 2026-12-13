import API from "./api.js";

export const getSellerDashboard = async () => {
  const response = await API.get("/seller/dashboard");
  return response.data;
};

export const getSellerProducts = async () => {
  const response = await API.get("/seller/products");
  return response.data.products;
};

export const createProduct = async (productData) => {
  const response = await API.post("/seller/products", productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await API.put(
    `/seller/products/${id}`,
    productData
  );

  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await API.delete(`/seller/products/${id}`);
  return response.data;
};

export const getProductCategories = async () => {
  const response = await API.get("/categories");

  return Array.isArray(response.data)
    ? response.data
    : response.data.categories || [];
};