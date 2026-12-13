
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { fetchProductById } from "../services/productService";
import { useDispatch, useSelector } from "react-redux";
import { addCartItem } from "../redux/cartSlice";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const { loading: cartLoading } = useSelector(
    (state) => state.cart
  );

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await fetchProductById(id);
        setProduct(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (user?.role !== "customer") {
      alert("Only customer accounts can add products to cart.");
      return;
    }

    if (!product || product.stock < 1) {
      alert("This product is currently out of stock.");
      return;
    }

    const result = await dispatch(
      addCartItem({
        productId: product._id,
        quantity: 1,
      })
    );

    if (addCartItem.fulfilled.match(result)) {
      alert("Product added to cart successfully!");
    } else {
      alert(result.payload || "Unable to add product to cart.");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-600">
          {error || "Product not found."}
        </p>

        <Link to="/" className="mt-4 inline-block text-blue-600">
          Back to Home
        </Link>
      </div>
    );
  }

  const name = product.name || product.title || "Product";

  const image =
    product.images?.[0] ||
    product.image ||
    product.imageUrl ||
    "https://placehold.co/600x450?text=ShopSphere";

  const inStock = Number(product.stock ?? 0) > 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/" className="text-sm text-blue-600 hover:underline">
        ← Back to Products
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 rounded-lg border bg-white p-5 md:grid-cols-2 md:p-8">
        <div>
          <img
            src={image}
            alt={name}
            className="h-80 w-full rounded-lg object-contain"
            onError={(event) => {
              console.error("Product image failed:", image);
              event.currentTarget.src =
                "https://placehold.co/600x450?text=No+Image";
            }}
          />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            {name}
          </h1>

          <p className="mt-4 text-2xl font-bold text-blue-700">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </p>

          <p className="mt-5 leading-7 text-gray-600">
            {product.description || "No description available."}
          </p>

          <div className="mt-6 space-y-3 border-t pt-5 text-sm">
            <p>
              <span className="font-semibold">Category: </span>
              {product.category?.name ||
                product.categoryName ||
                "General"}
            </p>

            <p>
              <span className="font-semibold">Availability: </span>
              <span
                className={
                  inStock ? "text-green-600" : "text-red-600"
                }
              >
                {inStock ? "In Stock" : "Out of Stock"}
              </span>
            </p>

            <p>
              <span className="font-semibold">
                Available Quantity:{" "}
              </span>
              {product.stock ?? 0}
            </p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!inStock || cartLoading}
            className="rounded bg-gray-900 px-6 py-3 text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cartLoading
              ? "Adding..."
              : !inStock
                ? "Out of Stock"
                : "Add to Cart"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
