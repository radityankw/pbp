import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // ✅ tambahkan state loading

  // 🔁 Saat pertama kali aplikasi dijalankan, coba restore data dari sessionStorage
  useEffect(() => {
    const savedToken = sessionStorage.getItem("ecom_token");
    const savedUser = sessionStorage.getItem("ecom_user");

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }

    setLoading(false);
  }, []);

  const login = (token, userData) => {
    // ✅ Simpan ke sessionStorage
    sessionStorage.setItem("ecom_token", token);
    sessionStorage.setItem("ecom_user", JSON.stringify(userData));

    // ✅ Update state
    setToken(token);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    sessionStorage.removeItem("ecom_token");
    sessionStorage.removeItem("ecom_user");
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  if (loading) return null;
  
  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        token,
        login,
        logout,
        loading, // ✅ optional: bisa dipakai di ProtectedRoute
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
