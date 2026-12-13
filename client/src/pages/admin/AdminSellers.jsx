import { useEffect, useState } from "react";

import {
  getPendingSellers,
  updateSellerApproval,
} from "../../services/adminService";

const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSellers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingSellers();
      setSellers(data.sellers);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load sellers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellers();
  }, []);

  const handleApproval = async (sellerId, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${status} this seller?`
    );

    if (!confirmed) return;

    try {
      await updateSellerApproval(sellerId, status);
      await loadSellers();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update seller."
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-2">
        Seller Approvals
      </h1>

      <p className="text-gray-500 mb-6">
        Review seller registrations before allowing them to sell.
      </p>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {loading ? (
        <p>Loading sellers...</p>
      ) : sellers.length === 0 ? (
        <div className="bg-white border rounded-lg p-6">
          <p className="text-gray-500">
            No pending seller applications.
          </p>
        </div>
      ) : (

        <div className="bg-white border rounded-lg overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-gray-100">
              <tr>
                <th className="p-4">Seller Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Registration Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {sellers.map((seller) => (
                <tr key={seller._id} className="border-t">

                  <td className="p-4 font-medium">
                    {seller.name}
                  </td>

                  <td className="p-4">
                    {seller.email}
                  </td>

                  <td className="p-4">
                    {seller.createdAt
                      ? new Date(seller.createdAt).toLocaleDateString()
                      : "-"}
                  </td>

                  <td className="p-4 capitalize">
                    {seller.sellerStatus}
                  </td>

                  <td className="p-4">
                    <div className="flex gap-3">

                      <button
                        onClick={() =>
                          handleApproval(seller._id, "approved")
                        }
                        className="text-green-600 hover:underline"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          handleApproval(seller._id, "rejected")
                        }
                        className="text-red-600 hover:underline"
                      >
                        Reject
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>

        </div>
      )}

    </div>
  );
};

export default AdminSellers;