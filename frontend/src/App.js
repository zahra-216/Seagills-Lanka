import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Register from "./Component/Register/Register";
import Products from "./Component/Products/Products";
import ProductDetails from "./Component/Products/ProductDetails";
import { CartProvider } from './Component/Preorder/CartContext';
import Cart from "./Component/Preorder/Cart";
import PreorderForm from "./Component/Preorder/PreorderForm";
import Layout from './Component/Layout/Layout'; 
import Preorder from './Component/Preorder/Preorder';
import Profile from './Component/Profile/Profile';


function App() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Layout><Login /></Layout>} />
        <Route path="/register" element={<Layout><Register/></Layout>} /> 
        <Route path="/products" element={<Layout><Products /></Layout>} /> 
        <Route path="/products/:id" element={<Layout><ProductDetails /></Layout>} /> 
        <Route path="/preorder-form" element={<Layout><PreorderForm/></Layout>} /> 
        <Route path="/preorder" element={<Layout><Preorder/></Layout>} />
        <Route path="/cart" element={<Layout><Cart/></Layout>} />  
        <Route path="/profile" element={<Layout><Profile/></Layout>} />  

        {/* Redirect unknown paths to Home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </CartProvider>
  );
}

export default App;
