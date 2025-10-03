// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import your components
import CustomerRequestForm from './components/customer/CustomerRequestForm';
import AddDeliveryNote from './components/customer/AddDeliveryNote';
import CoordinatorDashboard from './components/coordinator/CoordinatorDashboard';
import AcceptRejectRequests from './components/coordinator/AcceptRejectRequests';
import CoordinatorNotifications from './components/coordinator/CoordinatorNotifications';
import RequestStatusCheck from './components/customer/RequestStatusCheck';
import AdminReports from './components/admin/AdminReports';
import PaymentIntegration from './components/pos/PaymentIntegration';

function App() {
  return (
    <Router>
      <div className="App">
        <main className="main-content">
          <Routes>
            {/* Default route redirects to customer request form */}
            <Route path="/" element={<Navigate to="/customer/request" />} />

            {/* Customer Request Form */}
            <Route path="/customer/request" element={<CustomerRequestForm />} />
         
            {/* Add Delivery Note - with orderId parameter */}
            <Route path="/customer/add-note/:orderId" element={<AddDeliveryNote />} />

            {/* Coordinator Dashboard */}
            <Route path="/coordinator/dashboard" element={<CoordinatorDashboard />} />

             {/* Accept/Reject Requests */}
            <Route path="/coordinator/requests" element={<AcceptRejectRequests />} />
          
              {/* Coordinator Notifications */}
            <Route path="/coordinator/notifications" element={<CoordinatorNotifications />} />

            {/* Customer Status Check */}
            <Route path="/customer/status/:orderId" element={<RequestStatusCheck />} />
            
            {/* Admin Reports */}
            <Route path="/admin/reports" element={<AdminReports />} />
          
            {/* Payment Integration */}
            <Route path="/pos/payment/:orderId" element={<PaymentIntegration />} />
          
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
          pauseOnHover/>
      </div>
    </Router>
  );
}

export default App;
