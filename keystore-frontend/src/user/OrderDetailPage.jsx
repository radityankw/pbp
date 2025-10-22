import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import './index.css';

const OrderDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const localNumber = location.state?.localNumber;  

  // Cek apakah data order dikirim dari navigate (state)
  const initialOrder = location.state || null;
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);

  useEffect(() => {
    // Kalau data belum ada di state, ambil dari API
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data);
      } catch (err) {
        console.error('Gagal mengambil detail pesanan:', err);
        alert('Gagal memuat detail pesanan.');
      } finally {
        setLoading(false);
      }
    };

    if (!order) fetchOrder();
  }, [id, order]);

  if (loading) {
    return <div className="checkout-container"><h2>Memuat detail pesanan...</h2></div>;
  }

  if (!order) {
    return (
      <div className="checkout-container" style={{ textAlign: 'center' }}>
        <h2>Pesanan tidak ditemukan</h2>
        <button className="link-button" onClick={() => navigate('/orders')}>
          ← Kembali ke Riwayat
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Detail Pesanan</h1>

      <div className="order-details">
        <p><strong>Tanggal:</strong> {new Date(order.createdAt).toLocaleString('id-ID')}</p>
        <p><strong>Total:</strong> Rp {order.total?.toLocaleString('id-ID')}</p>
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Alamat Pengiriman:</strong> {order.address}</p>
      </div>

      <h2>Daftar Produk</h2>
      {order.items && order.items.length > 0 ? (
        <table className="order-history-table">
          <thead>
            <tr>
              <th>Nama Produk</th>
              <th>Jumlah</th>
              <th>Harga</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index}>
                <td>{item.name}</td>
                <td>{item.quantity}</td>
                <td>Rp {item.price.toLocaleString('id-ID')}</td>
                <td>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Tidak ada item dalam pesanan ini.</p>
      )}

      <button
        className="link-button"
        style={{ marginTop: '20px' }}
        onClick={() => navigate('/orders')}
      >
        ← Kembali ke Riwayat
      </button>
    </div>
  );
};

export default OrderDetailPage;
