import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { authService } from '../services/authService';

const Navbar = () => {
  const { usuario, logout } = useContext(AuthContext);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel navbar">
      <div className="navbar-container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h2 style={{ margin: 0 }}>
            <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: '800', letterSpacing: '-1.5px', textTransform: 'uppercase' }}>
              Ganatelo<span style={{ color: '#14b8a6' }}>.com</span>
            </Link>
          </h2>
          <Link to="/subastas" className="nav-link-item" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600' }}>Subastas</Link>
        </div>

        {/* boton hamburguesa movil */}
        <button 
          className="menu-toggle" 
          onClick={() => setMenuAbierto(!menuAbierto)}
          style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer', display: 'none' }}
        >
          {menuAbierto ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${menuAbierto ? 'open' : ''}`} style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          {usuario ? (
            <>
              <div className="user-balance" style={{ display: 'flex', gap: '10px' }}>
                <span style={{ color: '#34d399', fontWeight: 'bold' }}>
                  {Number(usuario.saldo_ganacoins).toFixed(2)} GC
                </span>
              </div>
              <span className="welcome-text">Hola, {usuario.nombre}</span>
              <Link to="/billetera" className="btn-secondary" style={{ textDecoration: 'none', borderColor: '#14b8a6', color: '#14b8a6' }}>Recargar</Link>
              <Link to="/dashboard" className="btn-secondary" style={{ textDecoration: 'none' }}>Mi panel</Link>
              <button onClick={handleLogout} className="btn-primary" style={{ width: 'auto' }}>Salir</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none' }}>Iniciar sesión</Link>
              <Link to="/registro" className="btn-primary" style={{ textDecoration: 'none', width: 'auto' }}>Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
