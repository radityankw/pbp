import React, { useState } from 'react';

const RecipientInfoModal = ({ onClose, onSubmit, initialData = {} }) => {
  const [recipientInfo, setRecipientInfo] = useState({
    name: initialData.name || '',
    address: initialData.address || '',
    phone: initialData.phone || '',
  });

  const handleChange = (e) => {
    setRecipientInfo({ ...recipientInfo, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(recipientInfo);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Informasi Penerima</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nama Lengkap</label>
            <input 
              type="text" 
              name="name" 
              value={recipientInfo.name} 
              onChange={handleChange} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Nomor Telepon</label>
            <input 
              type="tel" 
              name="phone" 
              value={recipientInfo.phone} 
              onChange={handleChange} 
              required 
            />
          </div>

          <div className="modal-actions">
            <button type="submit">Simpan</button>
            <button type="button" onClick={onClose}>Batal</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecipientInfoModal;