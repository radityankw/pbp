import { useState } from "react";
import userIcon from "../assets/profile.png"; 

export default function ProfileButton({ onLogout }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="profile-container">
      <button className="profile-btn" onClick={() => setOpen(!open)}>
        <img src={userIcon} alt="Profile" />
      </button>
      {open && (
        <div className="logout-popup">
          <button onClick={onLogout}>Logout</button>
        </div>
      )}
    </div>
  );
}