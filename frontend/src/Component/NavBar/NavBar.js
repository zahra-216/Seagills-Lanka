import React from "react";
import { Link } from "react-router-dom";
import "./NavBar.css";


function NavBar() {
  return (
    <div>
      <h1 className="home-title">Seagills Lanka Delivery System</h1>
      <ul className="home-ul">
        <li className="home-li">
          <Link to="/" className="home-a"><h1>Home</h1></Link>
        </li>
        <li className="home-li">
          <Link to="/login" className="home-a"><h1>Login</h1></Link>
        </li>
        <li className="home-li">
          <Link to="/preorder" className="home-a"><h1>Preorder</h1></Link>
        </li>
        <li className="home-li">
          <Link to="/preorder" className="home-a"><h1>Cart</h1></Link>
        </li>
      </ul>
    </div>
  );
}

export default NavBar;
