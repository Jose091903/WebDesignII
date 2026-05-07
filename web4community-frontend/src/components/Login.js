import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { AuthContext } from '../contexts/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await authService.login(email, password);
      login(data.usuario);
      navigate('/dashboard'); // despues del login lo mandamos a su panel
    } catch (err) {
      setError(err.response?.data?.mensaje || 'error al iniciar sesion');
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <h2 className="text-center mb-4">iniciar sesion</h2>
      {error && <p style={{ color: '#ef4444', marginBottom: '15px' }}>{error}</p>}
      
      <form onSubmit={handleSubmit}>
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
        <button type="submit" className="btn-primary">entrar</button>
      </form>
      
      <p className="text-center mt-4">
        ¿No tienes cuenta? <Link to="/registro" style={{ color: '#2dd4bf' }}>Regístrate aquí</Link>
      </p>
    </div>
  );
};

export default Login;
