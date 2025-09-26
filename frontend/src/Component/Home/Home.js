import React from 'react';
import "./Home.css";
import NavBar from '../NavBar/NavBar';
import { Link } from "react-router-dom";
import Products from '../Products/Products'; 
 

function Home() {
  return (
    <div>
      {/* NavBar at the top */}
      <NavBar />

      <br></br>

      <div className="home-post-banner">
        <Link to="/Preorder" className="order-now-btn">
          Order Now &gt;&gt;
        </Link>
      </div>


      {/* Products Section */}
      <h2>Products</h2>
      <Products />
    </div>
  );
}

export default Home;
