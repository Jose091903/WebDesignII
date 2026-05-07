import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthContext } from '../contexts/AuthContext';
import { productoService } from '../services/productoService';
import { pujaService } from '../services/pujaService';

// nos conectamos al websocket
// extraemos la base de la URL de la API (si hay ngrok, la usamos)
const BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');
const socket = io(BASE_URL);

const SubastaDetallePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useContext(AuthContext);
  
  const [producto, setProducto] = useState(null);
  const [pujas, setPujas] = useState([]);
  const [montoPuja, setMontoPuja] = useState('');
  const [error, setError] = useState('');
  const [notificacion, setNotificacion] = useState('');
  const [tiempoRestante, setTiempoRestante] = useState(null); // en segundos
  const [finalizada, setFinalizada] = useState(false);
  const [finalizando, setFinalizando] = useState(false);
  const timerRef = useRef(null);

  const cargarDatos = useCallback(async () => {
    try {
      const prod = await productoService.obtenerProducto(id);
      setProducto(prod);
      const historial = await pujaService.obtenerHistorial(id);
      setPujas(historial);

      // calcular tiempo restante
      if (prod.fecha_fin) {
        const ahora = new Date().getTime();
        const fin = new Date(prod.fecha_fin).getTime();
        const restante = Math.max(0, Math.floor((fin - ahora) / 1000));
        setTiempoRestante(restante);
        if (restante === 0 || prod.estado === 'finalizada') {
          setFinalizada(true);
        }
      }
      if (prod.estado === 'finalizada') {
        setFinalizada(true);
      }
    } catch (err) {
      console.error(err);
    }
  }, [id]);

  useEffect(() => {
    cargarDatos();
    
    // unirse a la sala de esta subasta especifica
    socket.emit('unirse_subasta', id);

    // escuchar en tiempo real si alguien hizo una puja nueva
    socket.on('nueva_puja', (data) => {
      setNotificacion('⚡ ¡alguien acaba de subir la puja!');
      setTimeout(() => setNotificacion(''), 3000);
      cargarDatos();
    });

    // escuchar si la subasta termino
    socket.on('subasta_finalizada', (data) => {
      setFinalizada(true);
      setTiempoRestante(0);
      cargarDatos();
    });

    return () => {
      socket.off('nueva_puja');
      socket.off('subasta_finalizada');
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id, cargarDatos]);

  // timer countdown
  useEffect(() => {
    if (tiempoRestante === null || tiempoRestante <= 0) return;

    timerRef.current = setInterval(() => {
      setTiempoRestante(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setFinalizada(true);
          // intentar finalizar la subasta desde el frontend del dueño
          if (usuario && producto && usuario.id === producto.usuario_id) {
            handleFinalizar();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line
  }, [tiempoRestante !== null && tiempoRestante > 0]);

  const handleFinalizar = async () => {
    if (finalizando) return;
    setFinalizando(true);
    try {
      await productoService.finalizarSubasta(id);
      setFinalizada(true);
      cargarDatos();
    } catch (err) {
      console.error('error al finalizar:', err);
    } finally {
      setFinalizando(false);
    }
  };

  const handlePujar = async (montoDirecto) => {
    setError('');
    const montoNum = montoDirecto || Number(montoPuja);

    if (!montoNum || montoNum <= 0) {
      return setError('ingresa un monto valido');
    }

    if (montoNum <= Number(producto.precio_actual)) {
      return setError('tu oferta debe ser mayor al precio actual');
    }

    try {
      await pujaService.apostar(id, montoNum);
      setMontoPuja('');
      // recargamos datos para ver el saldo actualizado del servidor
      cargarDatos();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'error al pujar');
    }
  };

  // formato del timer
  const formatTiempo = (segs) => {
    if (segs === null) return '--:--:--';
    const h = Math.floor(segs / 3600);
    const m = Math.floor((segs % 3600) / 60);
    const s = segs % 60;
    if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // progreso circular SVG
  const getCircleProgress = () => {
    if (!producto || !producto.fecha_fin || tiempoRestante === null) return 0;
    const ahora = new Date().getTime();
    const inicio = new Date(producto.created_at).getTime();
    const fin = new Date(producto.fecha_fin).getTime();
    const total = fin - inicio;
    if (total <= 0) return 0;
    const transcurrido = ahora - inicio;
    return Math.min(1, Math.max(0, transcurrido / total));
  };

  // quick bid amounts
  const getQuickBids = () => {
    if (!producto) return [];
    const base = Number(producto.precio_actual);
    return [
      { label: '+1 GC', monto: base + 1 },
      { label: '+5 GC', monto: base + 5 },
      { label: '+10 GC', monto: base + 10 },
      { label: '+50 GC', monto: base + 50 },
    ];
  };

  if (!producto) return <p className="text-center mt-4">cargando subasta...</p>;

  const progreso = getCircleProgress();
  const circunferencia = 2 * Math.PI * 90;
  const offset = circunferencia * progreso;
  const timerColor = tiempoRestante > 60 ? '#14b8a6' : tiempoRestante > 10 ? '#f59e0b' : '#ef4444';
  const imageUrl = producto.imagen_url ? `${BASE_URL}${producto.imagen_url}` : 'https://via.placeholder.com/600x400?text=Sin+Imagen';

  return (
    <div className="container" style={{ maxWidth: '1000px', marginTop: '30px', paddingBottom: '40px' }}>
      {/* notificacion en tiempo real */}
      {notificacion && (
        <div style={{
          background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
          color: 'white',
          padding: '14px 20px',
          borderRadius: '12px',
          marginBottom: '20px',
          textAlign: 'center',
          fontWeight: 'bold',
          animation: 'slideDown 0.3s ease-out'
        }}>
          {notificacion.replace('⚡', '')}
        </div>
      )}

      {/* overlay subasta finalizada */}
      {finalizada && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(20,184,166,0.1), rgba(20,184,166,0.05))',
          border: '2px solid #14b8a6',
          padding: '30px',
          borderRadius: '16px',
          marginBottom: '25px',
          textAlign: 'center'
        }}>
          <h2 style={{ color: '#14b8a6', marginBottom: '10px', fontSize: '1.8rem' }}>Subasta finalizada</h2>
          {producto.ganador ? (
            <p style={{ color: '#34d399', fontSize: '1.2rem' }}>
              Ganador: <strong>{producto.ganador}</strong> con <strong>{producto.precio_actual} GC</strong>
            </p>
          ) : (
            <p style={{ color: '#94a3b8' }}>Nadie pujó en esta subasta</p>
          )}
        </div>
      )}

      <div className="glass-panel mb-4" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="subasta-grid-top">
          {/* imagen del producto */}
          <div className="subasta-image-container">
            <img src={imageUrl} alt={producto.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          <div style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            {/* info del producto */}
            <div style={{ flex: '1' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '10px', color: '#14b8a6' }}>{producto.nombre}</h2>
              <p style={{ color: '#e2e8f0', marginBottom: '15px', fontSize: '1.1rem', lineHeight: '1.6' }}>{producto.descripcion}</p>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Vendido por: <span style={{ color: '#2dd4bf', fontWeight: 'bold' }}>{producto.vendedor}</span></p>
              
              <div style={{
                marginTop: '30px',
                padding: '25px',
                background: 'rgba(0,0,0,0.3)',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Precio actual</p>
                <h1 style={{ margin: '0 0 10px', color: '#34d399', fontSize: '2.8rem', fontWeight: '800' }}>
                  {Number(producto.precio_actual).toFixed(2)} <span style={{ fontSize: '0.6em', opacity: 0.7 }}>GC</span>
                </h1>
                {producto.ganador && !finalizada && (
                  <p style={{ margin: 0, color: '#f59e0b', fontSize: '1rem' }}>
                    Líder: <strong>{producto.ganador}</strong>
                  </p>
                )}
                {!producto.ganador && !finalizada && (
                  <p style={{ margin: 0, color: '#64748b', fontSize: '1rem' }}>Sé el primero en pujar</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="subasta-grid-bottom">
        {/* timer circular y controles */}
        <div>
          <div className="glass-panel text-center" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '30px' }}>
            <div style={{ position: 'relative', width: '220px', height: '220px', margin: '0 auto' }}>
              <svg width="220" height="220" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                <circle
                  cx="100" cy="100" r="90"
                  fill="none"
                  stroke={finalizada ? '#64748b' : timerColor}
                  strokeWidth="8"
                  strokeDasharray={circunferencia}
                  strokeDashoffset={circunferencia - offset}
                  strokeLinecap="round"
                  transform="rotate(-90 100 100)"
                  style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
                />
                <circle cx="100" cy="100" r="80" fill="rgba(0,0,0,0.2)" />
              </svg>
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center'
              }}>
                <p style={{ color: '#64748b', fontSize: '0.75rem', margin: '0 0 5px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {finalizada ? 'Finalizada' : 'Tiempo'}
                </p>
                <p style={{
                  color: finalizada ? '#64748b' : timerColor,
                  fontSize: tiempoRestante !== null && tiempoRestante < 3600 ? '2.2rem' : '1.8rem',
                  fontWeight: '800',
                  margin: 0,
                  fontFamily: 'monospace'
                }}>
                  {finalizada ? '00:00' : formatTiempo(tiempoRestante)}
                </p>
              </div>
            </div>
            {!finalizada && tiempoRestante !== null && tiempoRestante <= 10 && tiempoRestante > 0 && (
              <p style={{ color: '#ef4444', marginTop: '15px', fontWeight: 'bold', animation: 'pulse 1s infinite' }}>
                ¡Últimos segundos!
              </p>
            )}
          </div>
        </div>

        {/* seccion de pujas */}
        {!finalizada && (
          <div className="glass-panel">
            {usuario ? (
              usuario.id === producto.usuario_id ? (
                <div style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <p style={{ color: '#f59e0b', marginBottom: '20px', fontSize: '1.1rem' }}>Es tu propia subasta</p>
                  {tiempoRestante === 0 && !finalizada && (
                    <button
                      onClick={handleFinalizar}
                      disabled={finalizando}
                      className="btn-primary"
                    >
                      {finalizando ? 'Finalizando...' : 'Finalizar subasta ahora'}
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>Haz tu oferta</h3>
                  {error && (
                    <p style={{
                      color: '#ef4444',
                      fontSize: '0.9rem',
                      marginBottom: '15px',
                      textAlign: 'center',
                      padding: '10px',
                      background: 'rgba(239,68,68,0.1)',
                      borderRadius: '8px'
                    }}>{error}</p>
                  )}

                  <div className="quick-bids-grid">
                    {getQuickBids().map((qb, i) => (
                      <button
                        key={i}
                        onClick={() => handlePujar(qb.monto)}
                        style={{
                          padding: '12px',
                          background: 'rgba(20,184,166,0.1)',
                          border: '1px solid rgba(20,184,166,0.2)',
                          borderRadius: '12px',
                          color: '#2dd4bf',
                          fontSize: '0.9rem',
                          fontWeight: 'bold',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {qb.label}<br />
                        <span style={{ color: '#34d399', fontSize: '0.8rem' }}>{qb.monto} GC</span>
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <input 
                      type="number" 
                      placeholder="Monto..." 
                      value={montoPuja}
                      onChange={(e) => setMontoPuja(e.target.value)}
                      min={Number(producto.precio_actual) + 1}
                      style={{ marginBottom: 0, flex: 1 }}
                    />
                    <button
                      onClick={() => handlePujar()}
                      className="btn-primary"
                      style={{ width: 'auto', padding: '0 25px', marginBottom: 0 }}
                    >
                      Pujar
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div style={{ textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <p style={{ marginBottom: '20px', color: '#94a3b8' }}>Necesitas una cuenta para participar</p>
                <button onClick={() => navigate('/login')} className="btn-secondary">
                  Iniciar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* historial de pujas */}
      <div style={{ marginTop: '40px' }}>
        <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          Historial de pujas
          <span style={{
            background: 'rgba(20,184,166,0.2)',
            color: '#2dd4bf',
            padding: '2px 12px',
            borderRadius: '20px',
            fontSize: '0.85rem'
          }}>{pujas.length}</span>
        </h3>
        <div className="glass-panel">
          {pujas.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b', padding: '20px' }}>No hay pujas todavía</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {pujas.map((puja, index) => (
                <li key={puja.id} style={{
                  padding: '16px 0',
                  borderBottom: index < pujas.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ color: index === 0 ? '#f59e0b' : '#64748b', fontWeight: 'bold', width: '25px' }}>
                      #{index + 1}
                    </span>
                    <span>
                      <strong style={{ color: index === 0 ? '#f59e0b' : '#e2e8f0' }}>{puja.usuario_nombre}</strong>
                      <span style={{ color: '#64748b' }}> ofertó</span>
                    </span>
                  </div>
                  <span style={{
                    color: index === 0 ? '#34d399' : '#94a3b8',
                    fontWeight: 'bold',
                    fontSize: index === 0 ? '1.2rem' : '1rem'
                  }}>
                    {Number(puja.monto).toFixed(2)} GC
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* animaciones CSS inline */}
      <style>{`
        @keyframes slideDown {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
};

export default SubastaDetallePage;
