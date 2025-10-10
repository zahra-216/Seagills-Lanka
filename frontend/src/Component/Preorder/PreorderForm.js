import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './PreorderForm.css';

function PreorderForm() {
  const location = useLocation();
  const navigate = useNavigate();

  // Get order total and order date from location state
  const { totalAmount, orderDate } = location.state || {};

  // Local form state
  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [paymentOption, setPaymentOption] = useState('cash');
  const [error, setError] = useState('');

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!address || !deliveryDate || !paymentOption) {
      setError('Please fill out all fields');
      return;
    }

    // Redirect to a confirmation page, passing order info in state
    navigate('/preorder', {
      state: {
        totalAmount,
        orderDate,
        address,
        deliveryDate,
        paymentOption
      }
    });
  };

  return (
    <div className="preorder-form-container">
      <h2>Confirm Your Preorder</h2>
      <div className="preorder-summary">
        <div>
          <strong>Total Amount:</strong> Rs.{totalAmount || 'N/A'}
        </div>
        <div>
          <strong>Order Date:</strong> {orderDate || new Date().toLocaleDateString()}
        </div>
      </div>
      <form onSubmit={handleSubmit} className="preorder-form">
        <div className="form-group">
          <label>Delivery Address</label>
          <input 
            type="text" 
            value={address} 
            onChange={e => setAddress(e.target.value)} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Expected Delivery Date</label>
          <input 
            type="date" 
            value={deliveryDate} 
            onChange={e => setDeliveryDate(e.target.value)} 
            required 
          />
        </div>
        <div className="form-group">
          <label>Payment Option</label>
          <div>
            <label>
              <input 
                type="radio" 
                value="card"
                checked={paymentOption === "card"}
                onChange={e => setPaymentOption(e.target.value)}
              /> Card
            </label>
            <label style={{marginLeft: "14px"}}>
              <input 
                type="radio" 
                value="cash"
                checked={paymentOption === "cash"}
                onChange={e => setPaymentOption(e.target.value)}
              /> Cash
            </label>
          </div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <button type="submit" className="confirm-btn">Confirm Preorder</button>
      </form>
    </div>
  );
}

export default PreorderForm;
