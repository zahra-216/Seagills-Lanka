import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from './CartContext'; 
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

  // Get token and userId from localStorage for API use
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  // Get cart items from context
  const { cartItems, clearCart } = useCart();

  // Prepare products array for backend (change item.id to item._id if needed!)
  const products = cartItems.map(item => ({
    productID: item.id,    // use item._id if your cart uses that key
    quantity: item.quantity
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address || !deliveryDate || !paymentOption) {
      setError('Please fill out all fields');
      return;
    }
    if (!products.length) {
      setError('Cart is empty.');
      return;
    }
    if (!user.id) {
      setError('User not found, please log in.');
      return;
    }

    const preorderData = {
      registeredCustomerID: user.id, // use user._id if that's your schema
      address,
      products,
      orderDate: orderDate || new Date(),
      deliveryDate,
      paymentOption
    };

    try {
      const response = await fetch('http://localhost:5000/api/preorders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(preorderData)
      });

      if (!response.ok) {
        const result = await response.json();
        setError(result.message || 'Failed to place preorder.');
        return;
      }

      clearCart(); // optionally clear cart on success
      navigate('/preorder', {
        state: {
          totalAmount,
          orderDate,
          address,
          deliveryDate,
          paymentOption
        }
      });

    } catch (err) {
      setError('Network error.');
    }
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
