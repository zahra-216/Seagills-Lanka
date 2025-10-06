import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Register from "./Component/Register/Register";
import Preorder from "./Component/Preorder/Preorder";
import Products from "./Component/Products/Products";


function App() {
  return (
    <div>
      <React.Fragment>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />  
          <Route path="/preorder" element={<Preorder />} />
          <Route path="/Products" element={<Products />} />  
          

           
          {/* Redirect unknown paths to Home */}
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </React.Fragment>
    </div>
  );
}

export default App;

