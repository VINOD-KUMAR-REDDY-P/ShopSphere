import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getAdminDashboard,
} from "../../services/adminService";

const StatCard = ({ title, value, description }) => {
  return (
    <div className="bg-white border rounded-lg p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>

      <h2 className="text-2xl font-bold mt-2">
        {value}
      </h2>

      <p className="text-xs text-gray-500 mt-2">
        {description}
      </p>
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getAdminDashboard();
        setStats(data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  if (error) {
    return (
      <p className="p-6 text-red-600">{error}</p>
    );
  }

  if (!stats) return null;

  const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-2">
        Admin Dashboard
      </h1>

      <p className="text-gray-500 mb-8">
        Monitor and manage your ShopSphere marketplace.
      </p>

      {/* User statistics */}
      <h2 className="text-lg font-semibold mb-4">
        Users
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          description="All registered accounts"
        />

        <StatCard
          title="Customers"
          value={stats.totalCustomers}
          description="Registered customers"
        />

        <StatCard
          title="Sellers"
          value={stats.totalSellers}
          description="Registered sellers"
        />

        <StatCard
          title="Pending Sellers"
          value={stats.pendingSellers}
          description="Awaiting approval"
        />

      </div>

      {/* Product statistics */}
      <h2 className="text-lg font-semibold mb-4">
        Products
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          description="All marketplace products"
        />

        <StatCard
          title="Active Products"
          value={stats.activeProducts}
          description="Visible in marketplace"
        />

        <StatCard
          title="Inactive Products"
          value={stats.inactiveProducts}
          description="Hidden from customers"
        />

      </div>

      {/* Order statistics */}
      <h2 className="text-lg font-semibold mb-4">
        Orders and Revenue
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          description="All orders"
        />

        <StatCard
          title="Paid Orders"
          value={stats.paidOrders}
          description="Successfully paid"
        />

        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          description="Awaiting confirmation"
        />

        <StatCard
          title="Delivered Orders"
          value={stats.deliveredOrders}
          description="Successfully delivered"
        />

      </div>

      <div className="bg-white border rounded-lg p-6 mb-8">
        <p className="text-gray-500 text-sm">
          Total Paid Order Revenue
        </p>

        <h2 className="text-3xl font-bold mt-2">
          {currency.format(stats.totalRevenue || 0)}
        </h2>

        <p className="text-xs text-gray-500 mt-2">
          Calculated from orders with paid payment status.
        </p>
      </div>

      {/* Quick links */}
      <h2 className="text-lg font-semibold mb-4">
        Management
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <Link
          to="/admin/users"
          className="border bg-white p-5 rounded-lg hover:bg-gray-50"
        >
          <h3 className="font-semibold">Manage Users</h3>
          <p className="text-sm text-gray-500 mt-2">
            View and manage accounts.
          </p>
        </Link>

        <Link
          to="/admin/sellers"
          className="border bg-white p-5 rounded-lg hover:bg-gray-50"
        >
          <h3 className="font-semibold">Seller Approvals</h3>
          <p className="text-sm text-gray-500 mt-2">
            Approve or reject sellers.
          </p>
        </Link>

        <Link
          to="/admin/products"
          className="border bg-white p-5 rounded-lg hover:bg-gray-50"
        >
          <h3 className="font-semibold">Manage Products</h3>
          <p className="text-sm text-gray-500 mt-2">
            Control product visibility.
          </p>
        </Link>

        <Link
          to="/admin/orders"
          className="border bg-white p-5 rounded-lg hover:bg-gray-50"
        >
          <h3 className="font-semibold">Manage Orders</h3>
          <p className="text-sm text-gray-500 mt-2">
            View and manage orders.
          </p>
        </Link>

      </div>

    </div>
  );
};

export default AdminDashboard;