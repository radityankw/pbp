const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = {
  // Query biasa menggunakan prepared statement
  query: async (sql, params) => {
    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  // Query "raw" untuk transaksi (START TRANSACTION, COMMIT, ROLLBACK)
  raw: async (sql) => {
    const [rows] = await pool.query(sql);
    return rows;
  },

  // Ambil connection manual untuk transaksi kompleks
  getConnection: async () => {
    return await pool.getConnection();
  }
};
