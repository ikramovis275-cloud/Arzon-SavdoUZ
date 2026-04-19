import React, { useState, useEffect } from 'react';
import { Eye, Clock, CheckCircle, Truck, PackageCheck, XCircle } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data.data);
    } catch (error) {
      toast.error("Buyurtmalarni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <span className="badge badge-pending"><Clock size={12}/> Kutilmoqda</span>;
      case 'confirmed': return <span className="badge badge-confirmed"><CheckCircle size={12}/> Tasdiqlangan</span>;
      case 'delivering': return <span className="badge badge-delivering"><Truck size={12}/> Yetkazilmoqda</span>;
      case 'delivered': return <span className="badge badge-delivered"><PackageCheck size={12}/> Yetkazildi</span>;
      case 'cancelled': return <span className="badge badge-cancelled"><XCircle size={12}/> Bekor qilingan</span>;
      default: return <span className="badge badge-pending">{status}</span>;
    }
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success("Status o'zgartirildi");
      fetchOrders();
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder({ ...selectedOrder, status });
      }
    } catch (error) {
      toast.error("Xatolik yuz berdi");
    }
  };

  const viewOrder = async (id) => {
    try {
      const res = await api.get(`/orders/${id}`);
      setSelectedOrder(res.data.data);
      setModalOpen(true);
    } catch (error) {
      toast.error("Buyurtma ma'lumotlari topilmadi");
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Buyurtmalar</h1>
        <p className="page-subtitle">Sotuvlarni va yetkazib berishni boshqarish</p>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Mijoz</th>
              <th>Manzil</th>
              <th>Summa</th>
              <th>Status</th>
              <th>Sana</th>
              <th style={{ textAlign: 'right' }}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td style={{ fontWeight: 600 }}>#{order.id}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{order.user_name || 'Ismsiz'}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{order.phone}</div>
                </td>
                <td>
                  <div style={{ maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {order.address}
                  </div>
                </td>
                <td style={{ fontWeight: 600 }}>{formatMoney(order.total_price)}</td>
                <td>{getStatusBadge(order.status)}</td>
                <td>{new Date(order.created_at).toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-icon" style={{ background: 'var(--dark-3)' }} onClick={() => viewOrder(order.id)}>
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Buyurtma #{selectedOrder.id}</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)}><XCircle size={20}/></button>
            </div>
            <div className="modal-body">
              <div className="grid-2" style={{ marginBottom: '24px' }}>
                <div className="card" style={{ padding: '16px' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '10px' }}>Mijoz</h4>
                  <div><b>Ism:</b> {selectedOrder.user_name || 'Ismsiz'}</div>
                  <div><b>Username:</b> @{selectedOrder.user_username || '-'}</div>
                  <div><b>Telefon:</b> {selectedOrder.phone}</div>
                </div>
                <div className="card" style={{ padding: '16px' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '10px' }}>Yetkazib berish</h4>
                  <div><b>Manzil:</b> {selectedOrder.address}</div>
                  <div style={{ marginTop: '10px' }}>
                    <b>Status:</b> 
                    <select 
                      value={selectedOrder.status} 
                      onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                      style={{ marginTop: '5px' }}
                    >
                      <option value="pending">Kutilmoqda</option>
                      <option value="confirmed">Tasdiqlangan</option>
                      <option value="delivering">Yetkazilmoqda</option>
                      <option value="delivered">Yetkazildi</option>
                      <option value="cancelled">Bekor qilingan</option>
                    </select>
                  </div>
                </div>
              </div>

              <h4 style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase', marginBottom: '10px' }}>Mahsulotlar</h4>
              <div className="table-container" style={{ marginBottom: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Mahsulot</th>
                      <th>Narxi</th>
                      <th>Soni</th>
                      <th>Jami</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items?.map(item => (
                      <tr key={item.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {item.product_image ? (
                               <img src={api.defaults.baseURL.replace('/api', '') + item.product_image} style={{ width: 30, height: 30, borderRadius: 5, objectFit: 'cover' }} alt=""/>
                            ) : (
                               <div style={{ width: 30, height: 30, borderRadius: 5, background: 'var(--dark-3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>📦</div>
                            )}
                            <div>{item.product_name}</div>
                          </div>
                        </td>
                        <td>{formatMoney(item.price)}</td>
                        <td>{item.quantity} quti</td>
                        <td style={{ fontWeight: 600 }}>{formatMoney(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td colSpan="3" style={{ textAlign: 'right' }}><b>Umumiy summa:</b></td>
                      <td style={{ color: 'var(--success)', fontWeight: 800 }}>{formatMoney(selectedOrder.total_price)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
