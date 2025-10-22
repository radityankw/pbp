import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from './services/api'; // gunakan instance api (sesuaikan path)
import './LoginForm.css';

const RegisterForm = () => {
  const [name, setName] = useState(''); // tambah name
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // endpoint backend: POST /api/auth/register
      const response = await api.post('/auth/register', {
        name,
        email,
        password
      });

      setMessage(response.data.message);
      setMessageType('success');

      // Redirect setelah sukses registrasi (bisa langsung navigate)
      setTimeout(() => {
        navigate('/login');
      }, 1200);
    } catch (error) {
      const errorMessage = error.response 
        ? error.response.data.message 
        : 'Terjadi kesalahan pada server atau jaringan.';
      setMessage(errorMessage);
      setMessageType('error');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Registrasi Akun E-Commerce</h2>

        {message && <div className={`message ${messageType}`}>{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nama</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password (min. 6 karakter)</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button type="submit" className="login-button">Daftar</button>
        </form>

        <p className="register-link">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;
