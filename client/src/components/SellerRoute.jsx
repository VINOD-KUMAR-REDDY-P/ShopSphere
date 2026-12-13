import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

function SellerRoute() {
  const { user, isAuthenticated, initialized } = useSelector(
    (state) => state.auth
  );

  if (!initialized) {
    return (
      <div className="p-10 text-center">
        Checking your account...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== "seller") {
    return <Navigate to="/" replace />;
  }

  if (user?.sellerStatus !== "approved") {
    return <Navigate to="/profile" replace />;
  }

  return <Outlet />;
}

export default SellerRoute;