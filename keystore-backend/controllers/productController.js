const db = require('../db');

const getProducts = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT p.id, p.name, p.price, p.stock, p.is_active, c.name as category, p.created_at 
      FROM products p 
      JOIN categories c ON p.category_id = c.id 
      WHERE p.is_active = true
      ORDER BY p.created_at DESC
    `);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil produk.' });
  }
};

const addProduct = async (req, res) => {
  const { name, price, stock, category } = req.body;
  try {
    const categoryResult = await db.query('SELECT id FROM categories WHERE name = ?', [category]);
    if (categoryResult.length === 0) {
      return res.status(400).json({ message: 'Kategori tidak ditemukan.' });
    }
    const categoryId = categoryResult[0].id;

    const result = await db.query(
      'INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)',
      [name, price, stock, categoryId]
    );
    res.status(201).json({ id: result.insertId, name, price, stock, category });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menambah produk.' });
  }
};

const updateProductStock = async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  try {
    await db.query('UPDATE products SET stock = ? WHERE id = ?', [stock, id]);
    res.json({ message: 'Stok berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal update stok produk.' });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('UPDATE products SET is_active = false WHERE id = ?', [id]);
    res.json({ message: 'Produk berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus produk.' });
  }
};

module.exports = { getProducts, addProduct, updateProductStock, deleteProduct };