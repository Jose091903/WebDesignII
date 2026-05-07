import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const ProductoCard = ({ producto, onEliminar, esDuenio }) => {
  const [tiempoRestante, setTiempoRestante] = useState(null);

  useEffect(() => {
    if (!producto.fecha_fin || producto.estado === 'finalizada') return;

    const calcular = () => {
      const ahora = new Date().getTime();
      const fin = new Date(producto.fecha_fin).getTime();
      const restante = Math.max(0, Math.floor((fin - ahora) / 1000));
      setTiempoRestante(restante);
    };

    calcular();
    const interval = setInterval(calcular, 1000);
    return () => clearInterval(interval);
  }, [producto.fecha_fin, producto.estado]);

  const formatTiempo = (segs) => {
    if (segs === null) return '';
    const h = Math.floor(segs / 3600);
    const m = Math.floor((segs % 3600) / 60);
    const s = segs % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const esActiva = producto.estado === 'activa' && tiempoRestante > 0;
  const BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');
  const imageUrl = producto.imagen_url ? `${BASE_URL}${producto.imagen_url}` : 'https://via.placeholder.com/300x200?text=Sin+Imagen';

  return (
    <div className="glass-panel card-hover" style={{ 
      marginBottom: '20px', 
      position: 'relative', 
      overflow: 'hidden', 
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease'
    }}>
      {/* imagen del producto con overlay de tiempo si es activa */}
      <div style={{ width: '100%', height: '200px', overflow: 'hidden', position: 'relative' }}>
        <img src={imageUrl} alt={producto.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        
        {/* badge de estado flotante sobre imagen */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '0.7rem',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          background: esActiva ? '#14b8a6' : '#ef4444',
          color: 'white',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          zIndex: 10
        }}>
          {esActiva ? 'Activa' : 'Finalizada'}
        </div>

        {esActiva && tiempoRestante !== null && (
          <div style={{
            position: 'absolute',
            bottom: '0',
            left: '0',
            right: '0',
            background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
            padding: '20px 15px 10px',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>Termina en:</span>
            <span style={{
              color: tiempoRestante > 60 ? '#5eead4' : '#f87171',
              fontWeight: 'bold',
              fontSize: '1rem',
              fontFamily: 'monospace'
            }}>
              {formatTiempo(tiempoRestante)}
            </span>
          </div>
        )}
      </div>

      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ 
          fontSize: '1.25rem', 
          fontWeight: '700', 
          marginBottom: '8px',
          color: '#f8fafc',
          lineHeight: '1.2'
        }}>
          {producto.nombre}
        </h3>
        
        <p style={{ 
          color: '#94a3b8', 
          margin: '0 0 20px', 
          fontSize: '0.9rem', 
          lineHeight: '1.5',
          display: '-webkit-box', 
          WebkitLineClamp: 3, 
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1
        }}>
          {producto.descripcion}
        </p>
        
        <div style={{ 
          background: 'rgba(255,255,255,0.03)', 
          padding: '15px', 
          borderRadius: '12px', 
          border: '1px solid rgba(255,255,255,0.05)',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Oferta actual</p>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#14b8a6' }}>
                {Number(producto.precio_actual).toLocaleString()} <small style={{ fontSize: '0.8rem' }}>GC</small>
              </span>
            </div>
            {producto.ganador && (
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase' }}>Líder</p>
                <span style={{ color: '#f59e0b', fontSize: '0.85rem', fontWeight: '600' }}>
                  {producto.ganador.split(' ')[0]}
                </span>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link
            to={`/subasta/${producto.id}`}
            className="btn-primary"
            style={{ textDecoration: 'none', flex: 1, padding: '14px' }}
          >
            {esActiva ? 'Participar' : 'Ver Detalles'}
          </Link>
          {esDuenio && (
            <button 
              onClick={() => onEliminar(producto.id)} 
              className="btn-secondary" 
              style={{ borderColor: '#f87171', color: '#f87171', width: 'auto', padding: '0 15px' }}
              title="Eliminar subasta"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
};

export default ProductoCard;
