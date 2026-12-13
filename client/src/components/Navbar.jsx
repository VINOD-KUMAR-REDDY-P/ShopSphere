import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { resetCart } from "../redux/cartSlice";
import NotificationBell from "./NotificationBell";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const { cart } = useSelector((state) => state.cart);
  
  const handleLogout = () => {
    dispatch(logout());

    dispatch(resetCart());

    navigate("/login");
  };

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link to="/" className="text-2xl font-bold text-blue-700">
          ShopSphere
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link to="/" className="text-gray-700 hover:text-blue-600">
            Home
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="text-gray-700 hover:text-blue-600"
              >
                {user?.name || "Profile"}
              </Link>

              {user?.role === "seller" &&
                user?.sellerStatus === "approved" && (
                  <>
                    <Link to="/seller" className="text-gray-700 hover:text-blue-600">
                      Dashboard
                    </Link>

                    <Link
                      to="/seller/products"
                      className="text-gray-700 hover:text-blue-600"
                    >
                      My Products
                    </Link>

                    <Link
                      to="/seller/inventory"
                      className="text-gray-700 hover:text-blue-600"
                    >
                      Inventory
                    </Link>
                  </>
              )}

              {isAuthenticated && user?.role === "customer" && (
                <Link
                  to="/cart"
                  className="font-medium text-gray-700 hover:text-black"
                >
                  Cart ({cart.totalItems || 0})
                </Link>
              )}

              {isAuthenticated && user?.role === "customer" && (
                <Link
                  to="/my-orders"
                  className="text-gray-700 hover:text-black"
                >
                  My Orders
                </Link>
              )}

              {user && <NotificationBell user={user} />}

              {isAuthenticated && user?.role === "seller" && (
                <Link
                  to="/seller/orders"
                  className="text-gray-700 hover:text-black"
                >
                  Orders
                </Link>
              )}

              {user?.role === "admin" && (
                <div className="flex items-center gap-4">

                  <Link to="/admin">
                    Dashboard
                  </Link>

                  <Link to="/admin/users">
                    Users
                  </Link>

                  <Link to="/admin/sellers">
                    Sellers
                  </Link>

                  <Link to="/admin/products">
                    Products
                  </Link>

                  <Link to="/admin/orders">
                    Orders
                  </Link>

                </div>
              )}

              <button
                onClick={handleLogout}
                className="rounded-md bg-gray-800 px-4 py-2 text-white hover:bg-gray-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-blue-600">
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;