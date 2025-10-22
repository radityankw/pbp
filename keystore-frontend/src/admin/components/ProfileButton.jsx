import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import userIcon from "../assets/profile.png";

export default function ProfileButton() {
  const [open, setOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Logout gagal:", err);
    }
  };

  const handleOrderManagement = () => {
    // Pastikan hanya admin yang diarahkan ke halaman manajemen pesanan
    if (user?.role === "admin") {
      navigate("/admin/orders");
    } else {
      navigate("/orders"); // kalau user biasa, ke riwayat pesanan mereka
    }
    setOpen(false);
  };

  return (
    <div className="profile-container">
      <button className="profile-btn" onClick={() => setOpen(!open)}>
        <img src={userIcon} alt="Profile" />
      </button>

      {open && (
        <div className="profile-dropdown">
          <button onClick={handleOrderManagement} className="dropdown-item">
            Manajemen Pesanan
          </button>
          <button onClick={handleLogout} className="dropdown-item logout">
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
