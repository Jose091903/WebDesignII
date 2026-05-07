import api from './api';

export const authService = {
  // llamar al backend para loguearse
  login: async (email, password) => {
    const res = await api.post('/usuarios/login', { email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('usuario', JSON.stringify(res.data.usuario));
    }
    return res.data;
  },

  // llamar al backend para registrarse
  registro: async (nombre, email, password) => {
    const res = await api.post('/usuarios/registro', { nombre, email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('usuario', JSON.stringify(res.data.usuario));
    }
    return res.data;
  },

  // cerrar sesion borrando todo
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },

  // actualizar correo
  actualizarCorreo: async (nuevoEmail, password) => {
    const res = await api.put('/usuarios/actualizar-correo', { nuevoEmail, password });
    return res.data;
  },

  // actualizar contraseña
  actualizarPassword: async (passwordActual, passwordNueva) => {
    const res = await api.put('/usuarios/actualizar-password', { passwordActual, passwordNueva });
    return res.data;
  }
};
