import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Home from "./Component/Home/Home";
import Login from "./Component/Login/Login";
import Preorder from "./Component/Preorder/Preorder";
import Register from "./Component/Register/Register";


function App() {
  return (
    <div>
      <React.Fragment>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/preorder" element={<Preorder />} />
          {/* Redirect unknown paths to Home */}
          <Route path="*" element={<Navigate to="/" />} />

            <Route path="/register" element={<Register />} />  

        </Routes>
      </React.Fragment>
    </div>
  );
}

export default App;

