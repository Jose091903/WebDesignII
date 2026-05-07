import api from './api';

export const billeteraService = {
  // obtener saldo actual
  obtenerSaldo: async () => {
    const res = await api.get('/billetera/saldo');
    return res.data;
  },

  // recargar ganacoins
  recargar: async (monto) => {
    const res = await api.post('/billetera/recargar', { monto });
    return res.data;
  }
};
