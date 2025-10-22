const db = require('../db');

const getAllUsers = async (req, res) => {
  try {
    const result = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil data pengguna.' });
  }
};

module.exports = { getAllUsers };