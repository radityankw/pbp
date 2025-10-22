import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import '../user/index.css';

const OrderHistoryPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get('/orders/my-orders');
        setOrders(response.data);
      } catch (err) {
        console.error('Gagal mengambil riwayat pesanan:', err);
        alert('Gagal mengambil riwayat pesanan. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <div className="checkout-container"><h2>Memuat riwayat pesanan...</h2></div>;
  }

  if (orders.length === 0) {
    return (
      <div className="checkout-container" style={{ textAlign: 'center' }}>
        <h2>Riwayat Pesanan</h2>
        <p>Belum ada pesanan.</p>
        <button className="link-button" onClick={() => navigate('/')}>← Kembali ke Beranda</button>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <button className="link-button" onClick={() => navigate('/')}>← Kembali ke Beranda</button>
      <h1>Riwayat Pesanan</h1>
      <table className="order-history-table">
        <thead>
          <tr>
            <th>ID Pesanan</th>
            <th>Tanggal</th>
            <th>Total</th>
            <th>Status</th>
            <th>Rincian Pesanan</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order, index) => (
            <tr key={order.id}>
              <td>{index + 1}</td> {/* order number lokal mulai dari 1 */}
              <td>{new Date(order.created_at).toLocaleString('id-ID')}</td>
              <td>Rp {order.total.toLocaleString('id-ID')}</td>
              <td>{order.status}</td>
              <td>
                {order.items && order.items.length > 0
                  ? order.items.map((item) => `${item.name} x${item.quantity}`).join(', ')
                  : '-'}
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
};

export default OrderHistoryPage;
