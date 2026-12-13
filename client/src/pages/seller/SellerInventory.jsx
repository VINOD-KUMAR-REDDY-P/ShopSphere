import { useEffect, useState } from "react";

import {
  getInventoryDashboard,
  getInventoryProducts,
  updateInventory,
  getInventoryHistory,
} from "../../services/inventoryService";

function SellerInventory() {
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  const [stockInputs, setStockInputs] = useState({});

  const loadInventory = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardData, productData, historyData] =
        await Promise.all([
          getInventoryDashboard(),
          getInventoryProducts(),
          getInventoryHistory(),
        ]);

      setDashboard(dashboardData);
      setProducts(productData);
      setHistory(historyData);

      const inputs = {};

      productData.forEach((product) => {
        inputs[product._id] = {
          newStock: String(product.stock ?? 0),
          reason: "restock",
          note: "",
        };
      });

      setStockInputs(inputs);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load inventory information"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleInputChange = (productId, field, value) => {
    setStockInputs((current) => ({
      ...current,
      [productId]: {
        ...current[productId],
        [field]: value,
      },
    }));
  };

  
const handleStockUpdate = async (productId) => {
  console.log("HANDLE STOCK UPDATE FUNCTION CALLED");
  const input = stockInputs[productId];

  if (!input || input.newStock.trim() === "") {
    alert("Please enter a stock quantity.");
    return;
  }

  const newStock = Number(input.newStock);

  console.log("PRODUCT ID:", productId);
  console.log("INPUT STATE:", input);
  console.log("VALUE BEING SENT:", newStock);

  if (!Number.isInteger(newStock) || newStock < 0) {
    alert("Enter a valid stock quantity.");
    return;
  }

  try {
    setSavingId(productId);
    setError("");

    const response = await updateInventory(productId, {
      newStock,
      reason: input.reason,
      note: input.note,
    });

    console.log("UPDATE RESPONSE:", response);

    // Fetch updated products
    const updatedProducts = await getInventoryProducts();

    console.log("UPDATED PRODUCTS:", updatedProducts);

    setProducts(updatedProducts);

    setStockInputs((current) => ({
      ...current,
      [productId]: {
        ...current[productId],
        newStock: String(
          updatedProducts.find(
            (product) => product._id === productId
          )?.stock ?? newStock
        ),
      },
    }));

    // Refresh dashboard and history
    const [dashboardData, historyData] = await Promise.all([
      getInventoryDashboard(),
      getInventoryHistory(),
    ]);

    setDashboard(dashboardData);
    setHistory(historyData);

    alert("Inventory updated successfully.");
  } catch (err) {
    console.error("Stock update error:", err);

    setError(
      err.response?.data?.message ||
      err.message ||
      "Unable to update inventory"
    );
  } finally {
    setSavingId("");
  }
};


  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading inventory...
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="p-10 text-center text-red-600">
        {error}
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? 0,
    },
    {
      title: "Total Units",
      value: dashboard?.totalStock ?? 0,
    },
    {
      title: "Low Stock",
      value: dashboard?.lowStockCount ?? 0,
    },
    {
      title: "Out of Stock",
      value: dashboard?.outOfStockCount ?? 0,
    },
    {
      title: "Inventory Value",
      value: `₹${Number(
        dashboard?.inventoryValue ?? 0
      ).toLocaleString("en-IN")}`,
    },
  ];

  const getStatusStyle = (status) => {
    if (status === "Out of Stock") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Low Stock") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Inventory Management
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor stock levels and manage product quantities.
        </p>
      </div>

      {error && (
        <div className="mt-5 rounded-md bg-red-50 p-3 text-red-600">
          {error}
        </div>
      )}

      {/* Inventory summary */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-lg border bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{card.title}</p>

            <h2 className="mt-3 text-2xl font-bold text-gray-800">
              {card.value}
            </h2>
          </div>
        ))}
      </section>

      {/* Stock alerts */}
      <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-5">
          <h2 className="font-semibold text-yellow-800">
            Low Stock Alerts
          </h2>

          <p className="mt-2 text-3xl font-bold text-yellow-800">
            {dashboard?.lowStockCount ?? 0}
          </p>

          <p className="mt-1 text-sm text-yellow-700">
            Products with 1–5 units remaining.
          </p>
        </div>

        <div className="rounded-lg border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Out of Stock Alerts
          </h2>

          <p className="mt-2 text-3xl font-bold text-red-800">
            {dashboard?.outOfStockCount ?? 0}
          </p>

          <p className="mt-1 text-sm text-red-700">
            Products that need restocking.
          </p>
        </div>
      </section>

      {/* Inventory table */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-gray-800">
          Manage Stock
        </h2>

        {products.length === 0 ? (
          <div className="mt-5 rounded-lg border bg-white p-8 text-center text-gray-500">
            You haven't added any products yet.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-lg border bg-white">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Current Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">New Quantity</th>
                  <th className="p-4">Reason</th>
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
                            "https://placehold.co/80x80?text=Product"
                          }
                          alt={product.name}
                          className="h-12 w-12 rounded object-cover"
                        />

                        <div>
                          <p className="font-medium">
                            {product.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            {product.category?.name || "General"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-semibold">
                      {product.stock}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                          product.stockStatus
                        )}`}
                      >
                        {product.stockStatus}
                      </span>
                    </td>

                    <td className="p-4">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={
                          stockInputs[product._id]?.newStock ?? ""
                        }
                        onChange={(event) =>
                          handleInputChange(
                            product._id,
                            "newStock",
                            event.target.value
                          )
                        }
                        className="w-24 rounded-md border p-2"
                      />
                    </td>

                    <td className="p-4">
                      <select
                        value={
                          stockInputs[product._id]?.reason ||
                          "restock"
                        }
                        onChange={(event) =>
                          handleInputChange(
                            product._id,
                            "reason",
                            event.target.value
                          )
                        }
                        className="rounded-md border p-2"
                      >
                        <option value="restock">Restock</option>
                        <option value="manual_adjustment">
                          Manual Adjustment
                        </option>
                        <option value="correction">Correction</option>
                      </select>

                      <input
                        type="text"
                        maxLength="300"
                        placeholder="Optional note"
                        value={
                          stockInputs[product._id]?.note || ""
                        }
                        onChange={(event) =>
                          handleInputChange(
                            product._id,
                            "note",
                            event.target.value
                          )
                        }
                        className="mt-2 w-36 rounded-md border p-2 text-xs"
                      />
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() =>
                          handleStockUpdate(product._id)
                        }
                        disabled={savingId === product._id}
                        className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
                      >
                        {savingId === product._id
                          ? "Saving..."
                          : "Update"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Inventory history */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-gray-800">
          Recent Inventory History
        </h2>

        <div className="mt-5 overflow-x-auto rounded-lg border bg-white">
          {history.length === 0 ? (
            <p className="p-6 text-center text-gray-500">
              No inventory changes recorded yet.
            </p>
          ) : (
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Previous</th>
                  <th className="p-4">New</th>
                  <th className="p-4">Change</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="p-4">
                      {item.product?.name || "Deleted product"}
                    </td>

                    <td className="p-4">{item.previousStock}</td>

                    <td className="p-4">{item.newStock}</td>

                    <td
                      className={`p-4 font-semibold ${
                        item.change >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.change > 0 ? "+" : ""}
                      {item.change}
                    </td>

                    <td className="p-4">
                      {item.reason.replaceAll("_", " ")}
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString(
                        "en-IN"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}

export default SellerInventory;