import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  createProduct,
  updateProduct,
  getSellerProducts,
  getProductCategories,
} from "../../services/sellerService";

const initialForm = {
  name: "",
  description: "",
  price: "",
  image: "",
  stock: "",
  category: "",
};

function SellerProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const categoryData = await getProductCategories();
        setCategories(categoryData);

        if (id) {
          const products = await getSellerProducts();

          const product = products.find(
            (item) => item._id === id
          );

          if (!product) {
            setError("Product not found in your seller account.");
            return;
          }

          setForm({
            name: product.name || "",
            description: product.description || "",
            price: String(product.price ?? ""),
            image: product.image || "",
            stock: String(product.stock ?? ""),
            category:
              product.category?._id || product.category || "",
          });
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load the product form"
        );
      } finally {
        setLoading(false);
      }
    };

    loadFormData();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    console.log(value);

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!form.name.trim() || !form.description.trim()) {
      setError("Enter a product name and description.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      setError("Enter a valid non-negative price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a whole number greater than or equal to zero.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    const productData = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      stock,
    };

    try {
      setSaving(true);

      if (id) {
        await updateProduct(id, productData);
      } else {
        await createProduct(productData);
      }

      navigate("/seller/products");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save product"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-10 text-center">Loading form...</p>;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          {id ? "Edit Product" : "Add New Product"}
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Enter accurate information about your product.
        </p>

        {error && (
          <div className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={120}
              className="w-full rounded-md border p-3"
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows="4"
              maxLength={3000}
              className="w-full rounded-md border p-3"
              placeholder="Describe your product"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Price (₹)
              </label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                className="w-full rounded-md border p-3"
                placeholder="Enter price"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Stock Quantity
              </label>

              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                step="1"
                required
                className="w-full rounded-md border p-3"
                placeholder="Enter stock"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-md border p-3"
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Image URL
            </label>

            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              className="w-full rounded-md border p-3"
              placeholder="https://example.com/product-image.jpg"
            />
          </div>

          {form.image && (
            <div>
              <p className="mb-2 text-sm font-medium">Image Preview</p>

              <img
                src={form.image}
                alt="Product preview"
                className="h-40 w-40 rounded-md border object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:bg-gray-400"
            >
              {saving
                ? "Saving..."
                : id
                  ? "Update Product"
                  : "Create Product"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/seller/products")}
              className="rounded-md border px-6 py-3 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default SellerProductForm;