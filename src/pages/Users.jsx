import React, { useState, useEffect } from 'react';
import { Ban, Gift, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [bonusAmount, setBonusAmount] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data.data);
    } catch (error) {
      toast.error("Xatolik");
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (id, is_blocked) => {
    try {
      await api.put(`/users/${id}/block`, { is_blocked });
      toast.success(is_blocked ? "Bloklandi" : "Blokdan chiqarildi");
      fetchUsers();
    } catch (error) {
      toast.error("Xatolik");
    }
  };

  const openBonusModal = (user) => {
    setSelectedUser(user);
    setBonusAmount('');
    setModalOpen(true);
  };

  const handleAddBonus = async (e) => {
    e.preventDefault();
    if (!bonusAmount || isNaN(bonusAmount) || parseFloat(bonusAmount) <= 0) {
      return toast.error("Musbat son kiriting");
    }
    
    try {
      await api.post(`/users/${selectedUser.id}/bonus`, { amount: parseFloat(bonusAmount) });
      toast.success("Bonus berildi!");
      setModalOpen(false);
      fetchUsers();
    } catch (error) {
      toast.error("Xatolik");
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Foydalanuvchilar</h1>
        <p className="page-subtitle">Bot a'zolari va ularning bonuslari</p>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Foydalanuvchi</th>
              <th>Referral kod</th>
              <th>Bonus</th>
              <th>Qo'shilgan sana</th>
              <th style={{ textAlign: 'right' }}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} style={{ opacity: user.is_blocked ? 0.5 : 1 }}>
                <td>{user.telegram_id}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{user.name}</div>
                  {user.username && <div style={{ fontSize: '12px', color: 'var(--primary)' }}>@{user.username}</div>}
                  {user.phone && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.phone}</div>}
                </td>
                <td><span className="badge badge-confirmed">{user.referral_code || '-'}</span></td>
                <td style={{ color: 'var(--warning)', fontWeight: 700 }}>
                  {new Intl.NumberFormat('uz-UZ').format(user.bonus)} so'm
                </td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-icon" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', marginRight: 8 }} onClick={() => openBonusModal(user)} title="Bonus berish">
                    <Gift size={16} />
                  </button>
                  {user.is_blocked ? (
                    <button className="btn-icon" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }} onClick={() => handleBlock(user.id, false)} title="Blokdan chiqarish">
                      <ShieldCheck size={16} />
                    </button>
                  ) : (
                    <button className="btn-icon" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--danger)' }} onClick={() => handleBlock(user.id, true)} title="Bloklash">
                      <Ban size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Bonus taqdim etish</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleAddBonus}>
              <div className="modal-body">
                <p style={{ marginBottom: '15px' }}><b>{selectedUser.name}</b> uchun qancha bonus berasiz?</p>
                <div className="form-group">
                  <label>Mablag' (so'm)</label>
                  <input type="number" value={bonusAmount} onChange={(e) => setBonusAmount(e.target.value)} required placeholder="5000" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--warning)' }}>Bonus berish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
