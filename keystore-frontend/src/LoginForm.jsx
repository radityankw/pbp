import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import api from './services/api';
import './LoginForm.css'; 

const LoginForm = () => { 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            const response = await api.post('/auth/login', { email, password });
            console.log("Response dari backend:", response.data);

            setMessage(response.data.message);
            setMessageType('success');
            login(response.data.token, response.data.user);
            if (response.data.user.role === "admin") {
                navigate("/admin/dashboard");
            } else {
                navigate("/");
            }
            setTimeout(() => navigate('/'), 500); 
        } catch (error) {
            setMessage(error.response?.data?.message || 'Terjadi kesalahan pada server.');
            setMessageType('error');
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>Login E-Commerce</h2>
                {message && <div className={`message ${messageType}`}>{message}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="login-button">Masuk</button>
                </form>
                <p className="register-link">Belum punya akun? <Link to="/register">Daftar di sini</Link></p>
                <p className="info-text">Admin: admin@keystore.com | Password: password123</p>
            </div>
        </div>
    );
};

export default LoginForm;