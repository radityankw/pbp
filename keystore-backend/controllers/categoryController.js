const db = require('../db');

const getCategories = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM categories ORDER BY name');
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Gagal mengambil kategori.' });
  }
};

const addCategory = async (req, res) => {
  const { name } = req.body;
  try {
    const result = await db.query('INSERT INTO categories (name) VALUES (?)', [name]);
    res.status(201).json({ id: result.insertId, name });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ message: 'Kategori sudah ada.' });
    } else {
      res.status(500).json({ message: 'Gagal menambah kategori.' });
    }
  }
};

const deleteCategory = async (req, res) => {
  const { name } = req.params;
  try {
    const productCheck = await db.query('SELECT 1 FROM products WHERE category_id = (SELECT id FROM categories WHERE name = ?) LIMIT 1', [name]);
    if (productCheck.length > 0) {
      return res.status(400).json({ message: 'Kategori tidak bisa dihapus karena masih digunakan oleh produk.' });
    }
    
    await db.query('DELETE FROM categories WHERE name = ?', [name]);
    res.json({ message: 'Kategori berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Gagal menghapus kategori.' });
  }
};

module.exports = { getCategories, addCategory, deleteCategory };