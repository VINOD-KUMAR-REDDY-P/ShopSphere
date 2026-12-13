import api from "./api";

// Dashboard
export const getAdminDashboard = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

// Users
export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users", {
    params,
  });

  return response.data;
};

export const updateAdminUserStatus = async (
  userId,
  isActive
) => {
  const response = await api.put(
    `/admin/users/${userId}/status`,
    { isActive }
  );

  return response.data;
};

// Sellers
export const getPendingSellers = async () => {
  const response = await api.get("/admin/sellers/pending");
  return response.data;
};

export const updateSellerApproval = async (
  sellerId,
  sellerStatus
) => {
  const response = await api.put(
    `/admin/sellers/${sellerId}/approval`,
    { sellerStatus }
  );

  return response.data;
};

// Products
export const getAdminProducts = async (params = {}) => {
  const response = await api.get("/admin/products", {
    params,
  });

  return response.data;
};

export const updateAdminProductStatus = async (
  productId,
  status
) => {
  const response = await api.put(
    `/admin/products/${productId}/status`,
    { status }
  );

  return response.data;
};