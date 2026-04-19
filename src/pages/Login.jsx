import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, ShoppingCart } from 'lucide-react';

const Login = () => {
  const { admin, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (admin) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await login(username, password);
    setIsLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-circle">🛒</div>
          <h1>Arzon Savdo</h1>
          <p>Admin Paneliga Xush Kelibsiz</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Login</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
            />
          </div>

          <div className="form-group">
            <label>Parol</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '20px' }}
            disabled={isLoading}
          >
            {isLoading ? <div className="spinner" style={{width: 20, height: 20, margin: 0, borderWidth: 2}}></div> : (
              <>
                <LogIn size={20} /> Kirish
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
