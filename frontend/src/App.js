// frontend/src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

// Pages / Components
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Register from "./Component/Register/Register";
import Products from "./Component/Products/Products";
import CoordinatorDashboard from "./pages/CoordinatorDashboard";
import DailyLoading from "./pages/DailyLoading";
import VerifyOrders from "./pages/VerifyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import TruckAssignment from "./pages/TruckAssignment";
import TruckManagement from "./pages/TruckManagement"; 
import SetSchedules from "./pages/SetSchedules";
import EnRouteOrders from "./pages/EnRouteOrders";
import UpdatePayments from "./pages/UpdatePayments";
import ProductDetails from "./Component/Products/ProductDetails";
import { CartProvider } from "./Component/Preorder/CartContext";
import Cart from "./Component/Preorder/Cart";
import PreorderForm from "./Component/Preorder/PreorderForm";
import Layout from "./Component/Layout/Layout";
import Preorder from "./Component/Preorder/Preorder";
import Profile from "./Component/Profile/Profile";
import RouteManagement from "./pages/RouteManagement"; // <-- import it

// Maps
import DriverMap from "./components/DriverMap";
import AdminMap from "./components/AdminMap";

// ------------------------
// Protected Route Component
// ------------------------
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  if (!token || !userStr) return <Navigate to="/login" replace />;

  if (allowedRoles) {
    const user = JSON.parse(userStr);
    if (!allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  }

  return children;
};

// ------------------------
// Role-based Route
// ------------------------
const RoleRoute = ({ children, role }) => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return <Navigate to="/login" replace />;

  const user = JSON.parse(userStr);
  if (user.role !== role) return <Navigate to="/" replace />;

  return children;
};

// ------------------------
// App Component
// ------------------------
function App() {
  return (
    <CartProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/register" element={<Layout><Register /></Layout>} />
        <Route path="/products" element={<Layout><Products /></Layout>} />
        <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} />
        <Route path="/preorder-form" element={<Layout><PreorderForm /></Layout>} />
        <Route path="/preorder" element={<Layout><Preorder /></Layout>} />
        <Route path="/cart" element={<Layout><Cart /></Layout>} />
        <Route path="/profile" element={<Layout><Profile /></Layout>} />

        {/* Admin Routes */}
        <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/assign-truck" element={<ProtectedRoute allowedRoles={["Admin"]}><TruckAssignment /></ProtectedRoute>} />
        <Route path="/admin/schedules" element={<ProtectedRoute allowedRoles={["Admin"]}><SetSchedules /></ProtectedRoute>} />
        <Route path="/admin/trucks" element={<ProtectedRoute allowedRoles={["Admin"]}><TruckManagement /></ProtectedRoute>} />

        {/* Admin Map (No Layout, no navbar) */}
        <Route path="/admin-map" element={<RoleRoute role="Admin"><AdminMap /></RoleRoute>} />

        {/* Delivery Coordinator Routes */}
        <Route path="/coordinator-dashboard" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><CoordinatorDashboard /></ProtectedRoute>} />
        <Route path="/daily-loading" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><DailyLoading /></ProtectedRoute>} />
        <Route path="/verify-orders" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><VerifyOrders /></ProtectedRoute>} />
        <Route path="/en-route-orders" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><EnRouteOrders /></ProtectedRoute>} />
        <Route path="/update-payments" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><UpdatePayments /></ProtectedRoute>} />

        {/* Driver Map (No Layout, no navbar) */}
        {/* Optional: driverID param can be used if you want to filter trucks */}
       <Route
  path="/driver-map/:driverID"
  element={
    <RoleRoute role="TruckDriver">
      <DriverMap />
    </RoleRoute>
  }
/>

        {/* Route Management */}
        <Route
  path="/admin/routes"
  element={
    <ProtectedRoute allowedRoles={["Admin", "DeliveryCoordinator"]}>
      <RouteManagement />
    </ProtectedRoute>
  }
/>

        {/* Redirect unknown paths */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </CartProvider>
  );
}

export default App;
