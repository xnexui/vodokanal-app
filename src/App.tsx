import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import AdminPanel from './components/AdminPanel';
import UserForm from './components/UserForm';
import Login from './components/Login';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Проверяем при загрузке, был ли админ уже залогинен
  useEffect(() => {
    const auth = localStorage.getItem('isAdminAuthenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <div className="app">
        <header className="header">
          <div className="logo">
            <span className="logo-icon">💧</span>
            <h1>Водоканал - прием обращений</h1>
          </div>
          <nav className="main-nav">
            <Link to="/" className="nav-link">📝 Подать обращение</Link>
            {isAuthenticated ? (
              <Link to="/admin" className="nav-link">⚙️ Админ панель</Link>
            ) : (
              <Link to="/login" className="nav-link">🔐 Вход для сотрудников</Link>
            )}
          </nav>
        </header>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<UserForm />} />
            <Route 
              path="/login" 
              element={
                isAuthenticated ? 
                  <Navigate to="/admin" /> : 
                  <Login onLogin={handleLogin} />
              } 
            />
            <Route 
              path="/admin" 
              element={
                isAuthenticated ? 
                  <AdminPanel onLogout={handleLogout} /> : 
                  <Navigate to="/login" />
              } 
            />
          </Routes>
        </main>

        <footer className="footer">
          <p>© Водоканал - мы всегда рядом</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;