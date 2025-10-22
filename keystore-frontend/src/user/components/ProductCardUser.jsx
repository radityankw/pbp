import React from "react";

export default function ProductCardUser({ product, onAddToCart }) {
  return (
    <div className="product-card">
      <img src={product.image} alt={product.name} />

      <h3>{product.name}</h3>

      <p className="product-desc">
        {typeof product.category === "object"
          ? product.category?.name
          : product.category || "Tidak ada kategori"}
      </p>

      <p className="product-price">
        Rp {product.price?.toLocaleString("id-ID")}
      </p>

      <button
        className="add-to-cart-btn"
        onClick={() => onAddToCart(product)}
      >
        Tambah ke Keranjang
      </button>
    </div>
  );
}
