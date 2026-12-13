
import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const image =
    product.images?.[0] ||
    product.image ||
    product.imageUrl ||
    "https://placehold.co/400x300?text=ShopSphere";

  const name = product.name || product.title || "Unnamed Product";

  return (
    <div className="overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md">
      <Link to={`/products/${product._id}`}>
        <img
          src={image}
          alt={name}
          className="h-52 w-full object-cover"
          onError={(event) => {
            console.error("Product image failed:", image);
            event.currentTarget.src =
              "https://placehold.co/400x300?text=No+Image";
          }}
        />
      </Link>

      <div className="p-4">
        <h3 className="truncate text-lg font-semibold text-gray-800">
          {name}
        </h3>

        <p className="mt-2 text-xl font-bold text-blue-700">
          ₹{Number(product.price || 0).toLocaleString("en-IN")}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          {Number(product.stock ?? 0) > 0
            ? "In stock"
            : "Out of stock"}
        </p>

        <Link
          to={`/products/${product._id}`}
          className="mt-4 block rounded-md bg-blue-600 px-4 py-2 text-center text-white hover:bg-blue-700"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

export default ProductCard;
