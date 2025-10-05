import React from 'react';
import "./Home.css";
import NavBar from '../NavBar/NavBar';
import { Link, useNavigate } from "react-router-dom";
import Products from '../Products/Products'; 
import CategoryBar from '../Products/CategoryBar';
import Footer from '../Footer/Footer';

function Home() {
  const navigate = useNavigate();

  // Handler for category selection - navigates to /products?category=SelectedCategory
  const handleCategorySelect = (category) => {
    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  return (
    <div>
      {/* NavBar at the top */}
      <NavBar />

      <br/>

      <div className="home-post-banner">
        <Link to="/Preorder" className="order-now-btn">
          Order Now &gt;&gt;
        </Link>
      </div>

      {/* Categories Section */}
      <h2 style={{ textAlign: "center" }}>Categories</h2>
      <CategoryBar onSelect={handleCategorySelect} />

      {/* Products Section (always shows ALL products on homepage) */}
      <h2>Products</h2>
      <Products /> 

      <br/>
      <Footer/>
    </div>
  );
}

export default Home;
