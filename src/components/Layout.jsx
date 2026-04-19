import React, { useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  ShoppingCart, 
  Users, 
  LogOut, 
  Settings,
  Bell
} from 'lucide-react';

const Layout = () => {
  const { admin, loading, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (loading) {
    return <div className="login-page"><div className="spinner"></div></div>;
  }

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Buyurtmalar', path: '/orders', icon: ShoppingCart },
    { name: 'Mahsulotlar', path: '/products', icon: Package },
    { name: 'Kategoriyalar', path: '/categories', icon: Tags },
    { name: 'Foydalanuvchilar', path: '/users', icon: Users },
  ];

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">🛒</div>
          <div>
            <div className="logo-text">Arzon Savdo</div>
            <div className="logo-sub">Admin Panel</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-title">Asosiy Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '20px' }}>
          <button className="nav-item text-danger" onClick={logout}>
            <LogOut size={18} />
            <span>Tizimdan chiqish</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ marginLeft: sidebarOpen ? '260px' : '70px' }}>
        <header className="topbar">
          <div style={{ display: 'flex', gap: '15px' }}>
            <div className="page-title" style={{ fontSize: '18px', margin: 0 }}>
              {navItems.find(item => item.path === location.pathname)?.name || 'Admin Panel'}
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button className="btn-icon" style={{ background: 'var(--glass)', border: '1px solid var(--border)', color: 'white' }}>
              <Bell size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="avatar">
                {admin.username.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>{admin.username}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{admin.role}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
