const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const register = async (req, res) => {
  const { name, email, password, role = 'customer' } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );
    res.status(201).json({ message: 'User berhasil didaftarkan!', user: { id: newUser.insertId, name, email, role } });
  } catch (err) {
      console.error('Register error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(400).json({ message: 'Email sudah terdaftar.' });
      } else {
        res.status(500).json({ message: 'Terjadi kesalahan pada server.', error: err.message });
      }
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const userResult = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    console.log('User query result:', userResult); // 🧩 Tambahkan log ini

    if (userResult.length === 0) {
      console.log('Email tidak ditemukan');
      return res.status(400).json({ message: 'Email atau password salah.' });
    }

    const user = userResult[0];
    console.log('User ditemukan:', user);

    const isMatch = await bcrypt.compare(password, user.password_hash);
    console.log('Password cocok?', isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: 'Email atau password salah.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Login berhasil!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('Error saat login:', err);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  }
};

const verifyToken = (req, res) => {
  res.status(200).json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
};

module.exports = { register, login, verifyToken };