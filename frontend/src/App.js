// frontend/src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Register from "./Component/Register/Register";
import Preorder from "./Component/Preorder/Preorder";
import Products from "./Component/Products/Products";
import CoordinatorDashboard from "./pages/CoordinatorDashboard";
import DailyLoading from "./pages/DailyLoading";
import VerifyOrders from "./pages/VerifyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import TruckAssignment from "./pages/TruckAssignment";
import SetSchedules from "./pages/SetSchedules";
import EnRouteOrders from "./pages/EnRouteOrders";
import UpdatePayments from "./pages/UpdatePayments";

// Protected Route Component for Coordinator pages
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");

  if (!token || !userStr) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    const user = JSON.parse(userStr);
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <div>
      <React.Fragment>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/preorder" element={<Preorder />} />
          <Route path="/Products" element={<Products />} />

          {/* Admin Routes - Protected */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/assign-truck"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <TruckAssignment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/schedules"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <SetSchedules />
              </ProtectedRoute>
            }
          />

          {/* Delivery Coordinator Routes - Protected */}
          <Route
            path="/coordinator-dashboard"
            element={
              <ProtectedRoute allowedRoles={["DeliveryCoordinator"]}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/daily-loading"
            element={
              <ProtectedRoute allowedRoles={["DeliveryCoordinator"]}>
                <DailyLoading />
              </ProtectedRoute>
            }
          />
          <Route
            path="/verify-orders"
            element={
              <ProtectedRoute allowedRoles={["DeliveryCoordinator"]}>
                <VerifyOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/en-route-orders"
            element={
              <ProtectedRoute allowedRoles={["DeliveryCoordinator"]}>
                <EnRouteOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/update-payments"
            element={
              <ProtectedRoute allowedRoles={["DeliveryCoordinator"]}>
                <UpdatePayments />
              </ProtectedRoute>
            }
          />

          {/* Redirect unknown paths to Home */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </React.Fragment>
    </div>
  );
}

export default App;
