
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

function Profile() {
  const { user, loading, initialized } = useSelector(
    (state) => state.auth
  );

  if (loading || !initialized) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold">
          Unable to load profile
        </h2>
        <p className="text-gray-500 mt-2">
          Please log in again.
        </p>
        <Link
          to="/login"
          className="inline-block mt-5 bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Login
        </Link>
      </div>
    );
  }

  const role = user.role || "customer";

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="bg-white shadow-sm rounded-xl p-8">

        <h1 className="text-3xl font-bold mb-6">
          My Profile
        </h1>

        <div className="space-y-4">

          <div>
            <p className="text-gray-500">Full Name</p>
            <p className="font-semibold text-lg">
              {user.name || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Email Address</p>
            <p className="font-semibold text-lg">
              {user.email || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Account Role</p>
            <p className="font-semibold text-lg capitalize">
              {role}
            </p>
          </div>

          {role === "seller" && (
            <div>
              <p className="text-gray-500">
                Seller Approval Status
              </p>
              <p className="font-semibold text-lg capitalize">
                {user.sellerStatus || "Pending"}
              </p>
            </div>
          )}

        </div>

        <div className="mt-8 border-t pt-6">

          {role === "customer" && (
            <p className="text-blue-600">
              Welcome! You can explore and purchase products.
            </p>
          )}

          {role === "seller" && (
            <p className="text-blue-600">
              {user.sellerStatus === "approved"
                ? "Your seller account is approved."
                : "Your seller account is awaiting admin approval."}
            </p>
          )}

          {role === "admin" && (
            <p className="text-blue-600">
              Welcome to the ShopSphere administration system.
            </p>
          )}

        </div>

        <Link
          to="/"
          className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Profile;
