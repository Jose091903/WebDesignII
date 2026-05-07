import api from './api';

export const pujaService = {
  // enviar una apuesta (puja)
  apostar: async (producto_id, monto) => {
    const res = await api.post('/pujas', { producto_id, monto });
    return res.data;
  },

  // ver historial de apuestas de un artefacto
  obtenerHistorial: async (producto_id) => {
    const res = await api.get(`/pujas/${producto_id}`);
    return res.data;
  }
};
