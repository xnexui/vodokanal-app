import React, { useState } from 'react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Здесь можно сменить пароль (сделай свой)
  const ADMIN_PASSWORD = 'vd123'; // ⚠️ ЗАМЕНИ НА СВОЙ ПАРОЛЬ!

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password === ADMIN_PASSWORD) {
      // Сохраняем в localStorage, что админ залогинился
      localStorage.setItem('isAdminAuthenticated', 'true');
      onLogin();
    } else {
      setError('Неверный пароль!');
      setPassword('');
    }
  };

  const styles = {
    container: {
      background: 'white',
      padding: '2rem',
      borderRadius: '20px',
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      maxWidth: '400px',
      margin: '2rem auto'
    },
    title: {
      color: '#0284c7',
      fontSize: '1.8rem',
      marginBottom: '2rem',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '1.5rem'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '0.5rem'
    },
    label: {
      color: '#334155',
      fontWeight: 600,
      fontSize: '1rem'
    },
    input: {
      padding: '12px',
      borderWidth: '2px',
      borderStyle: 'solid',
      borderColor: '#e2e8f0',
      borderRadius: '10px',
      fontSize: '1rem',
      transition: '0.3s'
    },
    button: {
      background: '#0284c7',
      color: 'white',
      border: 'none',
      padding: '1rem',
      borderRadius: '10px',
      fontSize: '1.1rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: '0.3s',
      marginTop: '1rem'
    },
    error: {
      color: '#ef4444',
      fontSize: '0.9rem',
      marginTop: '0.5rem',
      textAlign: 'center' as const
    },
    infoBox: {
      background: '#e0f2fe',
      padding: '1rem',
      borderRadius: '10px',
      marginTop: '2rem',
      color: '#0369a1',
      fontSize: '0.9rem',
      textAlign: 'center' as const
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>
        <span>🔐</span> Вход для сотрудников
      </h1>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label style={styles.label}>Введите пароль</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={styles.input}
            autoFocus
          />
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button type="submit" style={styles.button}>
          Войти в админ-панель
        </button>
      </form>

     
    </div>
  );
};

export default Login;