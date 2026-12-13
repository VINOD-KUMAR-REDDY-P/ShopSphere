import { useEffect, useState } from "react";

import {
  getAdminProducts,
  updateAdminProductStatus,
} from "../../services/adminService";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProducts({
        search,
        status,
        page,
        limit: 10,
      });

      setProducts(data.products);
      setPagination(data.pagination);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search, status, page]);

  const handleStatusChange = async (product) => {
    const nextStatus =
      product.status === "active" ? "inactive" : "active";

    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus === "active" ? "activate" : "deactivate"} this product?`
    );

    if (!confirmed) return;

    try {
      await updateAdminProductStatus(
        product._id,
        nextStatus
      );

      await loadProducts();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update product."
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        Manage Products
      </h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-4 py-2"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Products</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p className="text-gray-500">No products found.</p>
      ) : (

        <div className="bg-white border rounded-lg overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Seller</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-t">

                  <td className="p-4">
                    <div className="flex items-center gap-3">

                      <img
                        src={
                          product.image ||
                          product.imageUrl ||
                          "https://placehold.co/60x60"
                        }
                        alt={product.name}
                        className="w-12 h-12 rounded object-cover"
                      />

                      <span className="font-medium">
                        {product.name}
                      </span>

                    </div>
                  </td>

                  <td className="p-4">
                    {product.seller?.name || "Unknown"}
                  </td>

                  <td className="p-4">
                    ₹{product.price}
                  </td>

                  <td className="p-4">
                    {product.stock}
                  </td>

                  <td className="p-4 capitalize">
                    {product.status || "active"}
                  </td>

                  <td className="p-4">
                    <button
                      onClick={() => handleStatusChange(product)}
                      className="text-blue-600 hover:underline"
                    >
                      {product.status === "inactive"
                        ? "Activate"
                        : "Deactivate"}
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">

        <p className="text-sm text-gray-500">
          Total products: {pagination.totalProducts || 0}
        </p>

        <div className="flex gap-3">

          <button
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="border px-4 py-2 rounded disabled:opacity-40"
          >
            Previous
          </button>

          <span className="py-2 text-sm">
            Page {pagination.currentPage || page} of{" "}
            {pagination.totalPages || 1}
          </span>

          <button
            disabled={page >= (pagination.totalPages || 1)}
            onClick={() => setPage((prev) => prev + 1)}
            className="border px-4 py-2 rounded disabled:opacity-40"
          >
            Next
          </button>

        </div>

      </div>

    </div>
  );
};

export default AdminProducts;