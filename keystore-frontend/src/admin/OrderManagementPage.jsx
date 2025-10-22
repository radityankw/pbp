import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; // ✅ gunakan AuthContext

const OrderManagementPage = () => {
  const { isAuthenticated } = useAuth(); // ✅ ambil status login dari context
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validStatuses = ["DIPROSES", "DIKIRIM", "SELESAI"];

  // ✅ fetchOrders pakai useCallback supaya stabil
  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return; // ❌ jangan navigate di sini (ProtectedRoute udah handle)

    const token = sessionStorage.getItem('ecom_token');
    setLoading(true);
    setError('');

    try {
      const response = await axios.get('http://localhost:5000/api/admin/orders', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log("📦 Data pesanan dari backend:", response.data);
      response.data.orders.forEach(order => {
        console.log(`Order ID: ${order.id}, Items:`, order.items);
      });
      setOrders(response.data.orders);
    } catch (err) {
      const errorMessage = err.response
        ? err.response.data.message
        : 'Gagal mengambil data pesanan. Periksa koneksi server.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // 🔁 Ambil data pesanan saat komponen mount
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ----------------------------------------------------
  // FUNGSI UPDATE STATUS
  // ----------------------------------------------------
  const handleStatusChange = async (orderId, newStatus) => {
    const token = sessionStorage.getItem('ecom_token');

    // Optimistic update
    setOrders(prevOrders =>
      prevOrders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );

    try {
      await axios.put(
        `http://localhost:5000/api/admin/orders/${orderId}`,
        { newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log(`✅ Status pesanan ${orderId} diubah ke ${newStatus}`);
    } catch (err) {
      setError(`Gagal mengubah status: ${err.response?.data?.message || 'Kesalahan jaringan.'}`);
      fetchOrders(); // rollback ke data server
    }
  };

  // Fungsi format mata uang
  const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);

  // Warna status
  const getStatusStyle = (status) => {
    const baseStyle = {
      padding: '4px 8px',
      borderRadius: '4px',
      fontWeight: 'bold',
      color: 'white',
      backgroundColor: '#6c757d',
    };

    switch (status) {
      case 'DIPROSES': return { ...baseStyle, backgroundColor: '#ffc107', color: '#333' };
      case 'DIKIRIM': return { ...baseStyle, backgroundColor: '#007bff' };
      case 'SELESAI': return { ...baseStyle, backgroundColor: '#17a2b8' };
      default: return baseStyle;
    }
  };

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------
  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Memuat Data Pesanan...</div>;
  if (error) return <div style={{ padding: '50px', textAlign: 'center', color: 'red' }}>Error: {error}</div>;

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>📋 Manajemen Pesanan Admin</h2>
      <p>Ubah status pesanan menggunakan dropdown di kolom Status.</p>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>ID Pesanan</th>
            <th style={styles.th}>Pembeli</th>
            <th style={styles.th}>Total</th>
            <th style={styles.th}>Status</th>
            <th style={styles.th}>Tanggal Pesanan</th>
            <th style={styles.th}>Rincian Pesanan</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} style={styles.tr}>
              <td style={styles.td}>{order.id}</td>
              <td style={styles.td}>{order.buyer}</td>
              <td style={styles.td}>{formatCurrency(order.total)}</td>
              <td style={styles.td}>
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  style={{
                    ...getStatusStyle(order.status),
                    cursor: 'pointer',
                    border: 'none',
                    padding: '6px 10px',
                    outline: 'none',
                    minWidth: '120px',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                    appearance: 'none',
                  }}
                >
                  {validStatuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </td>
              <td style={styles.td}>{new Date(order.created_at).toLocaleString('id-ID')}</td>
              <td style={styles.td}>
                {console.log("Rendering order:", order)}
                {order.items && order.items.length > 0
                  ? order.items.map((item) => `${item.name} x${item.qty}`).join(', ')
                  : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={() => navigate('/')} style={styles.button}>
        Kembali ke Home
      </button>
    </div>
  );
};

// ----------------------------------------------------
// STYLES
// ----------------------------------------------------
const styles = {
  container: {
    padding: '40px',
    backgroundColor: '#f8f9fa',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    borderBottom: '3px solid #007bff',
    paddingBottom: '10px',
    color: '#343a40',
  },
  table: {
    width: '100%',
    borderCollapse: 'separate',
    borderSpacing: '0',
    marginTop: '25px',
    backgroundColor: 'white',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  },
  th: {
    backgroundColor: '#007bff',
    color: 'white',
    padding: '15px',
    textAlign: 'left',
    textTransform: 'uppercase',
    fontSize: '0.9em',
  },
  td: {
    padding: '15px',
    borderBottom: '1px solid #e9ecef',
    textAlign: 'left',
  },
  tr: {
    transition: 'background-color 0.2s',
    '&:hover': { backgroundColor: '#f1f1f1' },
  },
  button: {
    marginTop: '30px',
    padding: '12px 25px',
    cursor: 'pointer',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '1em',
    transition: 'background-color 0.2s',
  },
};

export default OrderManagementPage;
