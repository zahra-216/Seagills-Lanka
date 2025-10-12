import React from 'react';
import "./Home.css";
import {useNavigate } from "react-router-dom";
import Products from '../Products/Products'; 
import CategoryBar from '../Products/CategoryBar';

function Home() {
  const navigate = useNavigate();

  // Handler for category selection - navigates to /products?category=SelectedCategory
  const handleCategorySelect = (category) => {
    navigate(`/products?category=${encodeURIComponent(category)}`);
  };

  return (
    <div>
      {/* Post Banner */}
      <div className="home-post-banner"></div>
      <br></br><br></br>

      {/* Categories Section */}
      <h2 style={{ textAlign: "center" }}>Categories</h2>
      <CategoryBar onSelect={handleCategorySelect} />
      <br></br>
      
      {/* Products Section */}
      <h2>Products</h2>
      <Products /> 

    </div>
  );
}

export default Home;
