import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { productoService } from '../services/productoService';
import { authService } from '../services/authService';
import ProductoForm from '../components/ProductoForm';
import ProductoLista from '../components/ProductoLista';

const DashboardPage = () => {
  const { usuario } = useContext(AuthContext);
  const [misProductos, setMisProductos] = useState([]);
  const [cargando, setCargando] = useState(true);

  // perfil states
  const [nuevoEmail, setNuevoEmail] = useState('');
  const [passParaEmail, setPassParaEmail] = useState('');
  const [passActual, setPassActual] = useState('');
  const [passNueva, setPassNueva] = useState('');
  const [passNueva2, setPassNueva2] = useState('');
  const [msgEmail, setMsgEmail] = useState({ texto: '', tipo: '' });
  const [msgPass, setMsgPass] = useState({ texto: '', tipo: '' });
  const [msgSubasta, setMsgSubasta] = useState({ texto: '', tipo: '' });
  const [tabActivo, setTabActivo] = useState('subastas'); // subastas | perfil

  const cargarMisProductos = async () => {
    try {
      const todos = await productoService.obtenerProductos();
      // filtramos solo los del usuario actual
      const mios = todos.filter(p => p.usuario_id === usuario.id);
      setMisProductos(mios);
    } catch (error) {
      console.error('error', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarMisProductos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario]);

  const handleCrearProducto = async (datos) => {
    setMsgSubasta({ texto: '', tipo: '' });
    try {
      await productoService.crearProducto(datos);
      cargarMisProductos(); // recargamos la lista
      setMsgSubasta({ texto: '¡Subasta creada con éxito! Ya puedes verla en el catálogo.', tipo: 'exito' });
      // limpiar mensaje despues de 5 segundos
      setTimeout(() => setMsgSubasta({ texto: '', tipo: '' }), 5000);
    } catch (error) {
      setMsgSubasta({ texto: 'Error al crear la subasta. Revisa los datos e inténtalo de nuevo.', tipo: 'error' });
    }
  };

  const handleEliminarProducto = async (id) => {
    if (window.confirm('¿seguro que queres borrar esta subasta?')) {
      try {
        await productoService.eliminarProducto(id);
        cargarMisProductos();
      } catch (error) {
        alert('error al borrar');
      }
    }
  };

  const handleCambiarEmail = async (e) => {
    e.preventDefault();
    setMsgEmail({ texto: '', tipo: '' });
    try {
      const res = await authService.actualizarCorreo(nuevoEmail, passParaEmail);
      setMsgEmail({ texto: res.mensaje, tipo: 'exito' });
      setNuevoEmail('');
      setPassParaEmail('');
      // actualizar localmente
      const usr = JSON.parse(localStorage.getItem('usuario'));
      usr.email = nuevoEmail;
      localStorage.setItem('usuario', JSON.stringify(usr));
    } catch (err) {
      setMsgEmail({ texto: err.response?.data?.mensaje || 'error al cambiar correo', tipo: 'error' });
    }
  };

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    setMsgPass({ texto: '', tipo: '' });
    if (passNueva !== passNueva2) {
      return setMsgPass({ texto: 'las contraseñas no coinciden', tipo: 'error' });
    }
    try {
      const res = await authService.actualizarPassword(passActual, passNueva);
      setMsgPass({ texto: res.mensaje, tipo: 'exito' });
      setPassActual('');
      setPassNueva('');
      setPassNueva2('');
    } catch (err) {
      setMsgPass({ texto: err.response?.data?.mensaje || 'error al cambiar contraseña', tipo: 'error' });
    }
  };

  const tabStyle = (tab) => ({
    padding: '12px 28px',
    background: tabActivo === tab ? 'linear-gradient(135deg, #0d9488, #14b8a6)' : 'rgba(255,255,255,0.05)',
    border: tabActivo === tab ? 'none' : '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    color: tabActivo === tab ? 'white' : '#94a3b8',
    cursor: 'pointer',
    fontWeight: tabActivo === tab ? 'bold' : 'normal',
    fontSize: '0.95rem',
    transition: 'all 0.2s ease'
  });

  const msgStyle = (tipo) => ({
    padding: '10px 15px',
    borderRadius: '8px',
    marginBottom: '15px',
    textAlign: 'center',
    background: tipo === 'exito' ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)',
    color: tipo === 'exito' ? '#34d399' : '#ef4444',
    border: `1px solid ${tipo === 'exito' ? 'rgba(52,211,153,0.3)' : 'rgba(239,68,68,0.3)'}`
  });

  return (
    <div className="container" style={{ paddingBottom: '40px' }}>
      <h2 className="mb-4" style={{ color: '#14b8a6' }}>Mi panel de control</h2>
      
      {/* tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '25px' }}>
        <button style={tabStyle('subastas')} onClick={() => setTabActivo('subastas')}>
          Mis subastas
        </button>
        <button style={tabStyle('perfil')} onClick={() => setTabActivo('perfil')}>
          Mi perfil
        </button>
      </div>

      {tabActivo === 'subastas' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          <div>
            {msgSubasta.texto && <div style={msgStyle(msgSubasta.tipo)}>{msgSubasta.texto}</div>}
            <ProductoForm onSubmit={handleCrearProducto} />
          </div>
          
          <div>
            <h3 className="mb-4">Mis subastas activas</h3>
            {cargando ? (
              <p>Cargando tus cosas...</p>
            ) : (
              <ProductoLista 
                productos={misProductos} 
                onEliminar={handleEliminarProducto} 
                usuarioActual={usuario} 
              />
            )}
          </div>
        </div>
      )}

      {tabActivo === 'perfil' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px', maxWidth: '1000px', margin: '0 auto' }}>
          {/* info actual */}
          <div className="glass-panel" style={{ gridColumn: '1 / -1' }}>
            <h3 style={{ marginBottom: '20px' }}>Información de la cuenta</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div style={{ padding: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Nombre</p>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#e2e8f0', fontSize: '1.1rem' }}>{usuario.nombre}</p>
              </div>
              <div style={{ padding: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Correo</p>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#e2e8f0', fontSize: '1.1rem' }}>{usuario.email}</p>
              </div>
              <div style={{ padding: '20px', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#64748b', fontSize: '0.8rem', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Saldo disponible</p>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#34d399', fontSize: '1.1rem' }}>
                  {(Number(usuario.saldo_ganacoins) - Number(usuario.saldo_bloqueado || 0)).toFixed(2)} GC
                </p>
              </div>
            </div>
          </div>

          {/* cambiar correo */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '20px' }}>Cambiar correo</h3>
            {msgEmail.texto && <div style={msgStyle(msgEmail.tipo)}>{msgEmail.texto}</div>}
            <form onSubmit={handleCambiarEmail}>
              <input
                type="email"
                placeholder="Nuevo correo"
                value={nuevoEmail}
                onChange={(e) => setNuevoEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Tu contraseña actual"
                value={passParaEmail}
                onChange={(e) => setPassParaEmail(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                Actualizar correo
              </button>
            </form>
          </div>

          {/* cambiar contraseña */}
          <div className="glass-panel">
            <h3 style={{ marginBottom: '20px' }}>Cambiar contraseña</h3>
            {msgPass.texto && <div style={msgStyle(msgPass.tipo)}>{msgPass.texto}</div>}
            <form onSubmit={handleCambiarPassword}>
              <input
                type="password"
                placeholder="Contraseña actual"
                value={passActual}
                onChange={(e) => setPassActual(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Nueva contraseña"
                value={passNueva}
                onChange={(e) => setPassNueva(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Confirmar nueva contraseña"
                value={passNueva2}
                onChange={(e) => setPassNueva2(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                Actualizar contraseña
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
