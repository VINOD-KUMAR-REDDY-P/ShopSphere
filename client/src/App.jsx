import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import SellerRoute from "./components/SellerRoute";

import Home from "./pages/Home";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";

import SellerDashboard from "./pages/seller/SellerDashboard";
import SellerProducts from "./pages/seller/SellerProducts";
import SellerProductForm from "./pages/seller/SellerProductForm";
import SellerInventory from "./pages/seller/SellerInventory";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import SellerOrders from "./pages/seller/SellerOrders";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSellers from "./pages/admin/AdminSellers";
import AdminProducts from "./pages/admin/AdminProducts";

function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2 text-gray-600">Page not found.</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        {/* Customer pages */}
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        {/* Authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User profile */}
        <Route element={<ProtectedRoute allowedRoles={["customer", "seller", "admin"]} />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Seller pages: approved sellers only */}
        <Route element={<SellerRoute />}>
          <Route path="/seller" element={<SellerDashboard />} />
          <Route path="/seller/products" element={<SellerProducts />} />
          <Route
            path="/seller/products/new"
            element={<SellerProductForm />}
          />
          <Route
            path="/seller/products/edit/:id"
            element={<SellerProductForm />}
          />
          <Route
            path="/seller/inventory"
            element={<SellerInventory />}
          />
          <Route
            path="/seller/orders"
            element={<SellerOrders />}
          />
        </Route>

        {/*Cart Routes*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<Cart />} />
        </Route>

        {/*Razor Pay routes*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
        </Route>

        {/*Order Management Routes*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/orders/:orderId" element={<OrderDetails />} />
        </Route>

        {/* Admin placeholder */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/users" element={<AdminUsers />} />

          <Route path="/admin/sellers" element={<AdminSellers />} />

          <Route path="/admin/products" element={<AdminProducts />} />

          <Route path="/admin/orders" element={<AdminOrders />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;