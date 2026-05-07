import api from './api';

export const productoService = {
  // traer todas las subastas
  obtenerProductos: async () => {
    const res = await api.get('/productos');
    return res.data;
  },

  // traer una subasta especifica
  obtenerProducto: async (id) => {
    const res = await api.get(`/productos/${id}`);
    return res.data;
  },

  // crear subasta nueva (necesita estar logueado)
  crearProducto: async (formData) => {
    const res = await api.post('/productos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  },

  // actualizar subasta (necesita estar logueado)
  actualizarProducto: async (id, datos) => {
    const res = await api.put(`/productos/${id}`, datos);
    return res.data;
  },

  // borrar subasta (necesita estar logueado)
  eliminarProducto: async (id) => {
    const res = await api.delete(`/productos/${id}`);
    return res.data;
  },

  // finalizar subasta cuando el timer llega a 0
  finalizarSubasta: async (id) => {
    const res = await api.post(`/productos/finalizar/${id}`);
    return res.data;
  }
};
