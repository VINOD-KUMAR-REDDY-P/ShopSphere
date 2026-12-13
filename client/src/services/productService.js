import api from "./api";

export const fetchProducts = async () => {
  const response = await api.get("/products");

  // Supports either an array or a { products: [...] } response.
  return Array.isArray(response.data)
    ? response.data
    : response.data.products || [];
};

export const fetchProductById = async (id) => {
  const response = await api.get(`/products/${id}`);

  return response.data.product || response.data;
};

export const fetchCategories = async () => {
  const response = await api.get("/categories");

  return Array.isArray(response.data)
    ? response.data
    : response.data.categories || [];
};