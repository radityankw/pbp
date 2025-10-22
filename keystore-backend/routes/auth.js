const express = require('express');
const router = express.Router();
const { register, login, verifyToken } = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/verify', require('../middleware/auth'), verifyToken);

router.get('/session', authMiddleware, (req, res) => {
  res.json({
    loggedIn: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      name: req.user.name, // opsional kalau mau tampil di frontend
    },
  });
});

module.exports = router;