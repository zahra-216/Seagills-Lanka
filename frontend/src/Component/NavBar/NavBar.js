import React from 'react';
import './NavBar.css';


function NavBar() {
  return (
    <div>
      <h1 className="nav-title">Seagills Lanka Delivery System</h1>
      <ul className="nav-list">
        <li className="nav-item">Home</li>
        <li className="nav-item">About</li>
        <li className="nav-item">Products</li>
        <li className="nav-item">Contact</li>
        <li className="nav-item">Login</li>
      </ul>
    </div>
  )
}

export default NavBar
