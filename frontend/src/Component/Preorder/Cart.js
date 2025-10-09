import React from 'react';
import { useCart } from './CartContext';
import './Cart.css';
import { useNavigate } from "react-router-dom";


function Cart() {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="cart-page-container">
        <div className="cart-container">
          <h2>Your Cart</h2>
          <p>Your cart is empty</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page-container">
      <div className="cart-container">
        <h2>Your Cart</h2>
        {cartItems.map((item) => (
          <div key={item.id} className="cart-item">
            <img src={item.image} alt={item.name} className="cart-item-image" />
            <div className="cart-item-details">
              <h3>{item.name}</h3>
              <p>Price: {item.price}</p>
              <div className="cart-item-controls">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                <button onClick={() => removeFromCart(item.id)} className="remove-btn">
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
        <div className="cart-summary">
          <h3>Total: Rs.{getCartTotal().toFixed(2)}</h3>
          <button onClick={clearCart} className="clear-cart-btn">Clear Cart</button>
          <button className="checkout-btn" 
          onClick={() =>
              navigate('/preorder-form', {
                state: {
                  totalAmount: getCartTotal(),
                  orderDate: new Date().toLocaleDateString()
                }
              })
            }>Make a Preorder</button>
        </div>
      </div>
    </div>
  );
}

export default Cart;
