// src/user/components/Header.jsx
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { User, ShoppingCart, Menu } from "lucide-react";
import "./Header.css";

export default function Header({
  search,
  setSearch,
  onToggleSidebar,
  onCartClick,
  cartCount = 0,
  showCartButton = true,
}) {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const handleProfileClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
    } else {
      setIsUserDropdownOpen(!isUserDropdownOpen);
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserDropdownOpen(false);
    navigate("/login");
  };

  const goToOrderHistory = () => {
    navigate("/orders");
    setIsUserDropdownOpen(false);
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={onToggleSidebar}>
          <Menu size={22} />
        </button>
        <span className="header-title">KeyStore</span>
        <input
          type="text"
          className="search-input"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="header-right">
        {showCartButton && (
          <div className="cart-container">
            <button className="cart-btn" onClick={onCartClick}>
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </button>
          </div>
        )}

        <div className="user-container">
          <button className="profile-btn" onClick={handleProfileClick}>
            <User size={22} />
          </button>

          {isAuthenticated && isUserDropdownOpen && (
            <div className="user-dropdown">
              <p onClick={goToOrderHistory}>Riwayat Pesanan</p>
              <p onClick={handleLogout}>Logout</p>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
