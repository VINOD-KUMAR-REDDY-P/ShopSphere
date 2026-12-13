import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getSellerProducts,
  deleteProduct,
} from "../../services/sellerService";

function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSellerProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your products"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await deleteProduct(id);

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product._id !== id)
      );
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete product"
      );
    }
  };

  if (loading) {
    return <p className="p-10 text-center">Loading products...</p>;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-800">
          My Products
        </h1>

        <Link
          to="/seller/products/new"
          className="rounded-md bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          + Add Product
        </Link>
      </div>

      {error && (
        <p className="mt-5 rounded-md bg-red-50 p-3 text-red-600">
          {error}
        </p>
      )}

      {products.length === 0 ? (
        <div className="mt-8 rounded-lg border bg-white p-10 text-center">
          <h2 className="text-xl font-semibold">No products yet</h2>
          <p className="mt-2 text-gray-500">
            Add your first product to start selling.
          </p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-lg border bg-white">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Actions</th>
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
                          "https://placehold.co/80x80?text=Product"
                        }
                        alt={product.name}
                        className="h-12 w-12 rounded object-cover"
                      />

                      <span className="font-medium">
                        {product.name}
                      </span>
                    </div>
                  </td>

                  <td className="p-4">
                    {product.category?.name || "General"}
                  </td>

                  <td className="p-4">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </td>

                  <td className="p-4">{product.stock}</td>

                  <td className="p-4">
                    <div className="flex gap-3">
                      <Link
                        to={`/seller/products/edit/${product._id}`}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(product._id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default SellerProducts;