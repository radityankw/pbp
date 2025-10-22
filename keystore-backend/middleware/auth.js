const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  const authHeader = req.header('Authorization');
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.replace('Bearer ', '')
    : null;

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak, token tidak ditemukan.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Pastikan id ada
    if (!decoded.id) {
      console.error('⚠️ Token valid tapi tidak berisi user ID:', decoded);
      return res.status(400).json({ message: 'Token tidak berisi informasi user yang valid.' });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name || 'Pengguna',
    };

    next();
  } catch (err) {
    console.error('❌ Error verifikasi token:', err);
    res.status(400).json({ message: 'Token tidak valid.' });
  }
};
