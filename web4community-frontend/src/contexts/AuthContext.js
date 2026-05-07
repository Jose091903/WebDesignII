import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem('token');
          localStorage.removeItem('usuario');
        } else {
          setUsuario(JSON.parse(localStorage.getItem('usuario')));
        }
      } catch (error) {
        console.error('token invalido');
      }
    }
    setCargando(false);
  }, []);

  const login = (userData) => {
    setUsuario(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  };

  const actualizarSaldo = (nuevoSaldo) => {
    const usuarioActualizado = { ...usuario, saldo_ganacoins: nuevoSaldo };
    setUsuario(usuarioActualizado);
    localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarSaldo, cargando }}>
      {children}
    </AuthContext.Provider>
  );
};
