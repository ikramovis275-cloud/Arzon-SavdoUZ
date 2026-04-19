import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, ShoppingCart, Package, DollarSign, Activity 
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/stats/dashboard');
      setStats(res.data.data);
    } catch (error) {
      console.error('Stats loading error', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS' }).format(amount || 0);
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  // Format daily revenue data for chart
  const chartData = stats?.dailyRevenue ? [...stats.dailyRevenue].reverse().map(d => ({
    name: new Date(d.date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' }),
    Daromad: parseFloat(d.revenue)
  })) : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Umumiy statistika va ko'rsatkichlar</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-icon purple"><DollarSign /></div>
          <div className="stat-value">{formatMoney(stats?.today?.revenue)}</div>
          <div className="stat-label">Bugungi tushum</div>
          <div className="stat-change up"><TrendingUp size={14}/> +12.5%</div>
        </div>

        <div className="stat-card cyan">
          <div className="stat-icon cyan"><ShoppingCart /></div>
          <div className="stat-value">{stats?.totals?.orders || 0}</div>
          <div className="stat-label">Jami buyurtmalar</div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon green"><Users /></div>
          <div className="stat-value">{stats?.totals?.users || 0}</div>
          <div className="stat-label">Foydalanuvchilar</div>
        </div>

        <div className="stat-card orange">
          <div className="stat-icon orange"><Activity /></div>
          <div className="stat-value">{stats?.totals?.pendingOrders || 0}</div>
          <div className="stat-label">Kutilayotgan buyurtmalar</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="table-title mb-4" style={{ marginBottom: 20 }}>Daromad statistikasi (Oxirgi 30 kun)</h3>
          <div style={{ height: 300, width: '100%' }}>
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => v/1000 + 'k'} />
                <Tooltip 
                  contentStyle={{ background: 'var(--dark-2)', border: '1px solid var(--border)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text)' }}
                  formatter={(value) => formatMoney(value)}
                />
                <Area type="monotone" dataKey="Daromad" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="table-container">
          <div className="table-header">
            <h3 className="table-title">Eng ko'p sotilgan mahsulotlar</h3>
          </div>
          <table>
            <thead>
              <tr>
                <th>Mahsulot</th>
                <th>Narxi</th>
                <th>Sotildi</th>
              </tr>
            </thead>
            <tbody>
              {stats?.topProducts?.map(product => (
                <tr key={product.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {product.image ? (
                        <img src={api.defaults.baseURL.replace('/api', '') + product.image} alt="" className="product-img" style={{ width: 40, height: 40 }} />
                      ) : (
                        <div className="product-img-placeholder" style={{ width: 40, height: 40, fontSize: 16 }}>📦</div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{product.name}</div>
                      </div>
                    </div>
                  </td>
                  <td>{formatMoney(product.price)}</td>
                  <td style={{ fontWeight: 600, color: 'var(--secondary)' }}>{product.total_sold} ta</td>
                </tr>
              ))}
              {(!stats?.topProducts || stats.topProducts.length === 0) && (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>Ma'lumot yo'q</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
