import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form state
  const [formData, setFormData] = useState({ name: '', icon: '📦' });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data);
    } catch (error) {
      toast.error("Kategoriyalarni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, formData);
        toast.success("Kategoriya yangilandi");
      } else {
        await api.post('/categories', formData);
        toast.success("Yangi kategoriya qo'shildi");
      }
      setModalOpen(false);
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || "Xatolik yuz berdi");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Rostdan ham o'chirmoqchimisiz?")) {
      try {
        await api.delete(`/categories/${id}`);
        toast.success("Kategoriya o'chirildi");
        fetchCategories();
      } catch (error) {
        toast.error("Xatolik");
      }
    }
  };

  const openModal = (category = null) => {
    if (category) {
      setFormData({ name: category.name, icon: category.icon });
      setEditingId(category.id);
    } else {
      setFormData({ name: '', icon: '📦' });
      setEditingId(null);
    }
    setModalOpen(true);
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Kategoriyalar</h1>
          <p className="page-subtitle">Mahsulotlar guruhini boshqarish</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Yangi qo'shish
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Ikon</th>
              <th>Nom</th>
              <th>Sana</th>
              <th style={{ textAlign: 'right' }}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td>{cat.id}</td>
                <td style={{ fontSize: '20px' }}>{cat.icon}</td>
                <td style={{ fontWeight: 600 }}>{cat.name}</td>
                <td>{new Date(cat.created_at).toLocaleDateString()}</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-icon" style={{ color: 'var(--secondary)' }} onClick={() => openModal(cat)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="btn-icon" style={{ color: 'var(--danger)', marginLeft: 8 }} onClick={() => handleDelete(cat.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-state">
                  <div className="empty-icon">📂</div>
                  <h3>Kategoriyalar yo'q</h3>
                  <p>Yangi kategoriya qo'shish bilan boshlang</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya'}</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Ikon (Emoji)</label>
                  <input type="text" value={formData.icon} onChange={(e) => setFormData({...formData, icon: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Kategoriya nomi</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Bekor qilish</button>
                <button type="submit" className="btn btn-primary">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
