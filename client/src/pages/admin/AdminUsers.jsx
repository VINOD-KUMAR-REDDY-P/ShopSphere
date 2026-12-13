import { useEffect, useState } from "react";

import {
  getAdminUsers,
  updateAdminUserStatus,
} from "../../services/adminService";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminUsers({
        search,
        role,
        status,
        page,
        limit: 10,
      });

      setUsers(data.users);
      setPagination(data.pagination);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, role, status, page]);

  const handleStatusChange = async (user) => {
    const nextStatus = user.isActive === false;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } this account?`
    );

    if (!confirmed) return;

    try {
      await updateAdminUserStatus(
        user._id,
        nextStatus
      );

      await loadUsers();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update user."
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        Manage Users
      </h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        <input
          type="text"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-4 py-2"
        />

        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="seller">Seller</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p className="text-gray-500">No users found.</p>
      ) : (

        <div className="overflow-x-auto bg-white border rounded-lg">

          <table className="w-full text-sm text-left">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Seller Status</th>
                <th className="p-4">Account</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t">

                  <td className="p-4 font-medium">
                    {user.name}
                  </td>

                  <td className="p-4">
                    {user.email}
                  </td>

                  <td className="p-4 capitalize">
                    {user.role}
                  </td>

                  <td className="p-4 capitalize">
                    {user.role === "seller"
                      ? user.sellerStatus
                      : "-"}
                  </td>

                  <td className="p-4">
                    {user.isActive === false
                      ? "Inactive"
                      : "Active"}
                  </td>

                  <td className="p-4">
                    {user.role !== "admin" ? (
                      <button
                        onClick={() => handleStatusChange(user)}
                        className="text-blue-600 hover:underline"
                      >
                        {user.isActive === false
                          ? "Activate"
                          : "Deactivate"}
                      </button>
                    ) : (
                      <span className="text-gray-400">
                        Protected
                      </span>
                    )}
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
          Total users: {pagination.totalUsers || 0}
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

export default AdminUsers;