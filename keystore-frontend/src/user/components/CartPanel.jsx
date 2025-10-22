import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 

export default function CartPanel({ isOpen, onClose, cart, onUpdateQuantity, onRemoveItem }) {
  const navigate = useNavigate(); 
  const [quantityInputs, setQuantityInputs] = useState({});
  
  // Initialize quantity inputs
  React.useEffect(() => {
    const inputs = {};
    cart.forEach(item => {
      inputs[item.id] = item.quantity.toString();
    });
    setQuantityInputs(inputs);
  }, [cart]);

  const totalPrice = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout', { state: { cartItems: cart } });
  };

  const handleQuantityInputChange = (id, value) => {
    // Only allow numbers
    if (/^\d*$/.test(value)) {
      setQuantityInputs(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleQuantityInputBlur = (id) => {
    const value = parseInt(quantityInputs[id] || '1', 10);
    if (value > 0) {
      onUpdateQuantity(id, value);
    } else {
      // Reset to original quantity if invalid
      const item = cart.find(item => item.id === id);
      setQuantityInputs(prev => ({ ...prev, [id]: item.quantity.toString() }));
    }
  };

  const handleQuantityKeyDown = (id, e) => {
    if (e.key === 'Enter') {
      handleQuantityInputBlur(id);
    }
  };

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={onClose}></div>}
      <div className={`cart-panel ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Keranjang Belanja</h2>
          <button className="close-cart-btn" onClick={onClose}>✕</button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? <p>Keranjang Anda kosong.</p> : (
            cart.map((item) => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-details">
                  <h4>{item.name}</h4>
                  <p>Rp {item.price.toLocaleString('id-ID')}</p>
                </div>
                <div className="cart-item-controls">
                  <div className="quantity-controls">
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}>-</button>
                    <input
                      type="text"
                      value={quantityInputs[item.id] || item.quantity}
                      onChange={(e) => handleQuantityInputChange(item.id, e.target.value)}
                      onBlur={() => handleQuantityInputBlur(item.id)}
                      onKeyDown={(e) => handleQuantityKeyDown(item.id, e)}
                      className="quantity-input"
                    />
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                  <button className="remove-item-btn" onClick={() => onRemoveItem(item.id)}>Hapus</button>
                </div>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <div className="cart-footer">
            <h3>Total: Rp {totalPrice.toLocaleString('id-ID')}</h3>
            <button className="checkout-btn" onClick={handleCheckout}>
              Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}