const express = require('express');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORS konfigurasi yang benar
app.use(
  cors({
    origin: "http://localhost:3000", // asal React kamu
    credentials: true, // penting biar cookie session dikirim
  })
);

app.use(express.json());

// ✅ Session (pastikan express-session sudah diinstall)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "rahasia-super-aman",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // set true kalau pakai HTTPS
      sameSite: "lax", // bisa juga 'none' kalau kamu pakai https di frontend
    },
  })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
