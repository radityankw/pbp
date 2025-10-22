const db = require('../db');

const createOrder = async (req, res) => {
  const userId = req.user.id;
  const { items, total, address } = req.body;

  let connection;
  try {
    // Ambil connection manual
    connection = await db.getConnection();

    // Mulai transaksi
    await connection.query('START TRANSACTION');

    // Insert order
    const [orderResult] = await connection.query(
      'INSERT INTO orders (user_id, total, address_text, status) VALUES (?, ?, ?, ?)',
      [userId, total, address, 'DIPROSES']
    );
    const orderId = orderResult.insertId;

    // Insert item order dan update stock
    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, price, qty, subtotal) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.productId, item.price, item.quantity, item.price * item.quantity]
      );
      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    // Commit transaksi
    await connection.query('COMMIT');

    res.status(201).json({
      message: 'Pesanan berhasil dibuat!',
      order: { id: orderId, status: 'DIPROSES' }
    });
  } catch (err) {
    // Rollback jika error
    if (connection) {
      await connection.query('ROLLBACK');
    }
    console.error('Error createOrder:', err);
    res.status(500).json({ message: 'Gagal membuat pesanan.' });
  } finally {
    // Release connection
    if (connection) connection.release();
  }
};

const getUserOrders = async (req, res) => {
  const userId = req.user.id;
  try {
    // --- Query untuk orders (gunakan cara yang sudah terbukti bekerja) ---
    const [rawOrders] = await db.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    let orders;
    if (Array.isArray(rawOrders)) {
      orders = rawOrders;
    } else if (rawOrders) {
      orders = [rawOrders];
    } else {
      orders = [];
    }

    if (orders.length === 0) {
      return res.json([]);
    }

    // --- Query untuk items (GUNAKAN CARA YANG TIDAK MENGGUNAKAN DESTRUCTURING) ---
    const ordersWithItems = await Promise.all(orders.map(async (order) => {
      
      // ⭐️ PERBAIKAN KRUSIAL: HAPUS KURUNG SIKU []
      const rawItems = await db.query(
        `SELECT oi.qty as quantity, oi.price, p.name
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?`,
        [order.id]
      );
      
      // ⭐️ NORMALISASI DATA: Pastikan 'items' selalu berupa array
      let items;
      if (Array.isArray(rawItems)) {
        items = rawItems;
      } else if (rawItems) {
        items = [rawItems];
      } else {
        items = [];
      }

      // Log ini sekarang seharusnya menampilkan 2 item
      console.log(`Items untuk Order ID ${order.id} (setelah perbaikan):`, items);

      return { ...order, items };
    }));

    res.json(ordersWithItems);
  } catch (err) {
    console.error('Error getUserOrders:', err);
    res.status(500).json({ message: 'Gagal mengambil riwayat pesanan.' });
  }
};

const getAllOrdersForAdmin = async (req, res) => {
  try {
    // --- Query untuk orders ---
    let rawOrders = await db.query(`
      SELECT o.id, u.name as buyer, o.total, o.status, o.created_at 
      FROM orders o 
      JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC
    `);

    // ⭐️ NORMALISASI DATA PERTAMA: Pastikan 'orders' selalu array
    let orders;
    if (Array.isArray(rawOrders)) {
      orders = rawOrders;
    } else if (rawOrders) { 
      // Jika hasilnya adalah object tunggal, bungkus dalam array
      orders = [rawOrders];
    } else { 
      // Jika hasilnya null/undefined, buat array kosong
      orders = [];
    }

    // --- Query untuk items ---
    const ordersWithItems = await Promise.all(orders.map(async (order) => {
      
      // Ambil hasil MENTAH dari query items, tanpa destructuring
      const rawItems = await db.query(
        `SELECT oi.qty, oi.price, p.name
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?`,
        [order.id]
      );
      
      // ⭐️ NORMALISASI DATA KEDUA: Pastikan 'items' selalu array
      let items;
      if (Array.isArray(rawItems)) {
        items = rawItems;
      } else if (rawItems) { 
        // Jika hasilnya adalah object tunggal, bungkus dalam array
        items = [rawItems];
      } else { 
        // Jika tidak ada item sama sekali, buat array kosong
        items = [];
      }

      return { ...order, items };
    }));

    console.log("ORDERS AKHIR (dengan items):", JSON.stringify(ordersWithItems, null, 2));
    
    res.json({ orders: ordersWithItems });
  } catch (err) {
    console.error('Error getAllOrdersForAdmin:', err);
    res.status(500).json({ message: 'Gagal mengambil semua pesanan.' });
  }
};

const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { newStatus } = req.body;
  try {
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [newStatus, id]);
    res.json({ message: 'Status pesanan berhasil diperbarui.' });
  } catch (err) {
    console.error('Error updateOrderStatus:', err);
    res.status(500).json({ message: 'Gagal memperbarui status pesanan.' });
  }
};

module.exports = { createOrder, getUserOrders, getAllOrdersForAdmin, updateOrderStatus };
