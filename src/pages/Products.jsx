import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', category_id: '', stock: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories')
      ]);
      setProducts(prodRes.data.data);
      setCategories(catRes.data.data);
    } catch (error) {
      toast.error("Ma'lumotlarni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const form = new FormData();
      Object.keys(formData).forEach(key => form.append(key, formData[key]));
      if (imageFile) form.append('image', imageFile);

      if (editingId) {
        await api.put(`/products/${editingId}`, form, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Mahsulot yangilandi");
      } else {
        await api.post('/products', form, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success("Yangi mahsulot qo'shildi");
      }
      setModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Xatolik yuz berdi");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Rostdan ham o'chirmoqchimisiz?")) {
      try {
        await api.delete(`/products/${id}`);
        toast.success("Mahsulot past holatga tushirildi (o'chirildi)");
        fetchData();
      } catch (error) {
        toast.error("Xatolik");
      }
    }
  };

  const openModal = (product = null) => {
    setEditingId(product ? product.id : null);
    setImageFile(null);
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price,
        category_id: product.category_id || '',
        stock: product.stock
      });
      setImagePreview(product.image ? api.defaults.baseURL.replace('/api', '') + product.image : null);
    } else {
      setFormData({ name: '', description: '', price: '', category_id: categories[0]?.id || '', stock: '0' });
      setImagePreview(null);
    }
    setModalOpen(true);
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('uz-UZ').format(amount) + " so'm";
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Mahsulotlar</h1>
          <p className="page-subtitle">Katalog va omborni boshqarish</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Yangi qo'shish
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Mahsulot</th>
              <th>Kategoriya</th>
              <th>Narxi</th>
              <th>Omborda</th>
              <th>Reyting</th>
              <th style={{ textAlign: 'right' }}>Amallar</th>
            </tr>
          </thead>
          <tbody>
            {products.map((prod) => (
              <tr key={prod.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    {prod.image ? (
                      <img src={api.defaults.baseURL.replace('/api', '') + prod.image} alt={prod.name} className="product-img" />
                    ) : (
                      <div className="product-img-placeholder"><ImageIcon size={20}/></div>
                    )}
                    <div>
                      <div style={{ fontWeight: 600 }}>{prod.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: {prod.id}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="badge" style={{ background: 'var(--dark-3)', color: 'var(--text)' }}>
                    {prod.category_icon} {prod.category_name}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{formatMoney(prod.price)}</td>
                <td>
                  <span className={`badge ${prod.stock > 0 ? 'badge-delivered' : 'badge-cancelled'}`}>
                    {prod.stock > 0 ? `${prod.stock} ta` : 'Tugagan'}
                  </span>
                </td>
                <td>⭐ {prod.rating} ({prod.rating_count})</td>
                <td style={{ textAlign: 'right' }}>
                  <button className="btn-icon" style={{ color: 'var(--secondary)' }} onClick={() => openModal(prod)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="btn-icon" style={{ color: 'var(--danger)', marginLeft: 8 }} onClick={() => handleDelete(prod.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h2>
              <button className="btn-icon" onClick={() => setModalOpen(false)}><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body grid-2">
                <div>
                  <div className="form-group">
                    <label>Rasm</label>
                    <div 
                      className="upload-area" 
                      onClick={() => fileInputRef.current.click()}
                      style={{ padding: imagePreview ? '0' : '32px', overflow: 'hidden' }}
                    >
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                      ) : (
                        <div>
                          <ImageIcon size={32} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
                          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Rasm yuklash uchun bosing</div>
                        </div>
                      )}
                      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Kategoriya</label>
                    <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
                      <option value="">Tanlang...</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                    </select>
                  </div>
                </div>
                
                <div>
                  <div className="form-group">
                    <label>Nom</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Narxi (so'm)</label>
                    <input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Ombordagi soni (stock)</label>
                    <input type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} required />
                  </div>
                </div>
                
                <div style={{ gridColumn: '1 / -1' }}>
                  <div className="form-group">
                    <label>Tavsif</label>
                    <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="4"></textarea>
                  </div>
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

export default Products;
