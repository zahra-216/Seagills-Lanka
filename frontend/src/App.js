// frontend/src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CustomerRequestForm from './components/customer/CustomerRequestForm';
import AddDeliveryNote from './components/customer/AddDeliveryNote';
import "./App.css";
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Register from "./Component/Register/Register";
import Products from "./Component/Products/Products";
import CoordinatorDashboard from "./pages/CoordinatorDashboard";
import DailyLoading from "./pages/DailyLoading";
import VerifyOrders from "./pages/VerifyOrders";
import AdminDashboard from "./pages/AdminDashboard";
import TruckAssignment from "./pages/TruckAssignment";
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
import CoordinatorDashboard_Enroute from './components/coordinator/CoordinatorDashboard_Enroute';
import AcceptRejectRequests from './components/coordinator/AcceptRejectRequests';
import CoordinatorNotifications from './components/coordinator/CoordinatorNotifications';
import RequestStatusCheck from './components/customer/RequestStatusCheck';
import AdminReports from './components/admin/AdminReports';
import PaymentIntegration from './components/pos/PaymentIntegration';

// Protected Route Component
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
    // <CartProvider> is the outermost wrapper
    <CartProvider>
      
      {/* 2. <Router> tag REMOVED. This component is now wrapped by <BrowserRouter> in index.js */}
      <div className="App">
        <main className="main-content">
          
          {/* <Routes> is the container for all <Route> elements */}
          <Routes>

            {/* === Group 1: Public/Layout Routes === */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/login" element={<Layout><Login /></Layout>} />
            <Route path="/register" element={<Layout><Register /></Layout>} />
            <Route path="/products" element={<Layout><Products /></Layout>} />
            <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} />
            <Route path="/preorder-form" element={<Layout><PreorderForm /></Layout>} />
            <Route path="/preorder" element={<Layout><Preorder /></Layout>} />
            <Route path="/cart" element={<Layout><Cart /></Layout>} />
            <Route path="/profile" element={<Layout><Profile /></Layout>} />

            {/* === Group 2: Protected Admin Routes === */}
            <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/assign-truck" element={<ProtectedRoute allowedRoles={["Admin"]}><TruckAssignment /></ProtectedRoute>} />
            <Route path="/admin/schedules" element={<ProtectedRoute allowedRoles={["Admin"]}><SetSchedules /></ProtectedRoute>} />
            <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["Admin"]}><AdminReports /></ProtectedRoute>} />


            {/* === Group 3: Protected Coordinator Routes === */}
            <Route path="/coordinator-dashboard" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><CoordinatorDashboard /></ProtectedRoute>} />
            <Route path="/daily-loading" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><DailyLoading /></ProtectedRoute>} />
            <Route path="/verify-orders" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><VerifyOrders /></ProtectedRoute>} />
            <Route path="/en-route-orders" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><EnRouteOrders /></ProtectedRoute>} />
            <Route path="/update-payments" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><UpdatePayments /></ProtectedRoute>} />
            <Route path="/coordinator/dashboard_enroute" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><CoordinatorDashboard_Enroute /></ProtectedRoute>} />
            <Route path="/coordinator/requests" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><AcceptRejectRequests /></ProtectedRoute>} />
            <Route path="/coordinator/notifications" element={<ProtectedRoute allowedRoles={["DeliveryCoordinator"]}><CoordinatorNotifications /></ProtectedRoute>} />

            {/* === Group 4: Customer/POS Utility Routes === */}
            <Route path="/customer/request" element={<CustomerRequestForm />} />
            <Route path="/customer/add-note/:orderId" element={<AddDeliveryNote />} />
            <Route path="/customer/status/:orderId" element={<RequestStatusCheck />} />
            <Route path="/pos/payment/:orderId" element={<PaymentIntegration />} />

            {/* === Catch-all/Redirect === */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        
        {/* Toast notifications */}
        <ToastContainer
          position="top-right"
          autoClose={3000} 
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </div>
      {/* 2. </Router> tag REMOVED */}
    </CartProvider>
  );
}

export default App;