import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { billeteraService } from '../services/billeteraService';

const BilleteraPage = () => {
  const { usuario, actualizarSaldo } = useContext(AuthContext);
  const [monto, setMonto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  // sincronizar el saldo cada vez que entramos
  useEffect(() => {
    const fetchSaldo = async () => {
      try {
        const data = await billeteraService.obtenerSaldo();
        actualizarSaldo(data.saldo);
      } catch (err) {
        console.error('error al sincronizar saldo');
      }
    };
    fetchSaldo();
    // eslint-disable-next-line
  }, []);

  const handleRecarga = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    
    try {
      const data = await billeteraService.recargar(monto);
      actualizarSaldo(data.nuevoSaldo);
      setMensaje(`¡listo! recargaste ${monto} ganacoins a tu cuenta.`);
      setMonto('');
    } catch (err) {
      setError(err.response?.data?.mensaje || 'error al procesar la tarjeta');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '40px' }}>
      <div className="glass-panel text-center">
        <h2 style={{ color: '#14b8a6', marginBottom: '20px' }}>Tu billetera virtual</h2>
        
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '30px', borderRadius: '16px', marginBottom: '30px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <p style={{ color: '#64748b', margin: 0, textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.9rem' }}>Saldo disponible</p>
          <h1 style={{ color: 'white', margin: '15px 0', fontSize: '3.5rem', fontWeight: '800' }}>
            {Number(usuario.saldo_ganacoins).toFixed(2)}
          </h1>
          <p style={{ color: '#14b8a6', margin: 0, fontWeight: 'bold' }}>GanaCoins</p>
        </div>

        <h3 className="mb-4">Recargar con tarjeta</h3>
        {mensaje && <p style={{ color: '#34d399', marginBottom: '15px' }}>{mensaje}</p>}
        {error && <p style={{ color: '#ef4444', marginBottom: '15px' }}>{error}</p>}

        <form onSubmit={handleRecarga}>
          <input 
            type="number" 
            placeholder="Monto a recargar (ej. 100)" 
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            required
            min="1"
          />
          <button type="submit" className="btn-primary">
            Pagar y recargar
          </button>
        </form>
      </div>
    </div>
  );
};

export default BilleteraPage;
