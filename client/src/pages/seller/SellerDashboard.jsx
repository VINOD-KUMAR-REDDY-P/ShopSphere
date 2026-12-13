import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSellerDashboard } from "../../services/sellerService";

function SellerDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    outOfStockProducts: 0,
    inventoryValue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getSellerDashboard();
        setStats(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
    },
    {
      title: "Total Stock",
      value: stats.totalStock,
    },
    {
      title: "Out of Stock",
      value: stats.outOfStockProducts,
    },
    {
      title: "Inventory Value",
      value: `₹${Number(stats.inventoryValue).toLocaleString("en-IN")}`,
    },
  ];

  if (loading) {
    return <p className="p-10 text-center">Loading dashboard...</p>;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Seller Dashboard
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your ShopSphere products and inventory.
          </p>
        </div>

        <Link
          to="/seller/products/new"
          className="rounded-md bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
        >
          + Add Product
        </Link>
      </div>

      {error && (
        <p className="mt-6 rounded-md bg-red-50 p-3 text-red-600">
          {error}
        </p>
      )}

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="rounded-lg border bg-white p-6 shadow-sm"
          >
            <p className="text-sm text-gray-500">{card.title}</p>

            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg border bg-white p-6">
        <h2 className="text-xl font-semibold">Quick Actions</h2>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            to="/seller/products"
            className="rounded-md border px-5 py-3 hover:bg-gray-50"
          >
            Manage Products
          </Link>

          <Link
            to="/seller/products/new"
            className="rounded-md border px-5 py-3 hover:bg-gray-50"
          >
            Add New Product
          </Link>
          <Link
            to="/seller/inventory"
            className="rounded-md border px-5 py-3 hover:bg-gray-50"
          >
            Manage Inventory
          </Link>
        </div>
      </div>
    </main>
  );
}

export default SellerDashboard;