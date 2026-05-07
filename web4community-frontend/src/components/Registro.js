import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { AuthContext } from '../contexts/AuthContext';

const Registro = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await authService.registro(nombre, email, password);
      login(data.usuario);
      navigate('/dashboard'); // despues del registro lo mandamos a su panel
    } catch (err) {
      setError(err.response?.data?.mensaje || 'error al registrarse');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <h2 className="text-center mb-4">crear cuenta nueva</h2>
      {error && <p style={{ color: '#ef4444', marginBottom: '15px' }}>{error}</p>}
      
      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="tu nombre completo" 
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <input 
          type="email" 
          placeholder="tu correo" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input 
          type="password" 
          placeholder="tu contraseña" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary">registrarse</button>
      </form>
      
      <p className="text-center mt-4">
        ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#2dd4bf' }}>Inicia sesión aquí</Link>
      </p>
    </div>
  );
};

export default Registro;
