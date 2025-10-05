import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <h2>Seagills Lanka</h2>
          <p>Your trusted online grocery source in Sri Lanka</p>
        </div>
        <div className="footer-links">
          <a href="/">Home</a>
          <a href="/products">Products</a>
          <a href="/preorder">Preorder</a>
          <a href="/login">Login</a>
        </div>
        <div className="footer-contact">
          <p>Email: info@seagills.lk</p>
          <p>Phone: +94 77 123 4567</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} Seagills Lanka. All rights reserved.</span>
      </div>
    </footer>
  );
}

export default Footer;
