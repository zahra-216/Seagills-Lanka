import React from "react";
import "./productCard.css";

export default function ProductCard({ imgSrc, name, price }) {
  return (
    <div className="product-card">
      <img src={imgSrc} alt={name} className="product-img"/>
      <div className="product-info">
        <div className="product-name">{name}</div>
        <div className="product-price">{price}</div>
      </div>
    </div>
  );
}
