// src/user/UserDropdown.jsx

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import profile from '../assets/profile.png';

const UserDropdown = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleLogoutClick = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  // 🧠 Cek role user (pastikan properti user.role tersedia di context Auth)
  const isAdmin = user?.role === 'admin';

  return (
    <div className="user-dropdown" ref={dropdownRef}>
      <button className="user-icon-btn" onClick={toggleDropdown}>
        <img src={profile} alt="Profile" className="icon-img" />
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          {isAdmin ? (
            <>
              <button
                className="dropdown-item"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/admin/orders');
                }}
              >
                Manajemen Pesanan
              </button>
            </>
          ) : (
            <>
              <button
                className="dropdown-item"
                onClick={() => {
                  setIsOpen(false);
                  alert('Halaman Profil (Fitur akan segera hadir)');
                }}
              >
                Profil
              </button>
              <button
                className="dropdown-item"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/orders');
                }}
              >
                Riwayat Pesanan
              </button>
            </>
          )}

          <button className="dropdown-item logout" onClick={handleLogoutClick}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default UserDropdown;
