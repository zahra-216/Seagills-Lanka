import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from './CartContext'; 
import './PreorderForm.css';

function PreorderForm() {
  const location = useLocation();
  const navigate = useNavigate();

  const { totalAmount, orderDate } = location.state || {};

  const [address, setAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [paymentOption, setPaymentOption] = useState('cash');
  const [error, setError] = useState('');
  const [minDate, setMinDate] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  const { cartItems, clearCart } = useCart();

  const products = cartItems.map(item => ({
    productID: item.id,
    quantity: item.quantity
  }));

  // Set min delivery date (tomorrow)
  useEffect(() => {
    const today = new Date();
    today.setDate(today.getDate() + 1); // tomorrow
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setMinDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address || !deliveryDate || !paymentOption) {
      setError('Please fill out all fields.');
      return;
    }

    // Validate delivery date
    const selectedDate = new Date(deliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // reset time
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    if (selectedDate < tomorrow) {
      setError("You can't choose today or a past date. Please select a date at least 1 day in advance.");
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
      registeredCustomerID: user.id,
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

      clearCart();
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
            min={minDate} // user cannot select today or past
          />
        </div>
        <div className="form-group">
          <label>Payment Option</label>
          <div className="payment-options">
            <label>
              <input 
                type="radio" 
                value="card"
                checked={paymentOption === "card"}
                onChange={e => setPaymentOption(e.target.value)}
              /> Card
            </label>
            <label>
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
