import React, { useState, useEffect } from 'react';
import { productoService } from '../services/productoService';
import ProductoLista from '../components/ProductoLista';

const SubastasPage = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const data = await productoService.obtenerProductos();
        setProductos(data);
      } catch (error) {
        console.error('error al cargar subastas', error);
      } finally {
        setCargando(false);
      }
    };
    cargarProductos();
  }, []);

  return (
    <div className="container">
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ color: '#14b8a6', fontWeight: '800', fontSize: '2.5rem', marginBottom: '10px' }}>Catálogo de Subastas</h1>
        <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>Encuentra los mejores productos y participa en tiempo real.</p>
      </div>

      {cargando ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '50px' }}>
          <div className="loader"></div>
          <p style={{ color: '#94a3b8', marginTop: '20px' }}>Sincronizando subastas...</p>
        </div>
      ) : (
        <ProductoLista productos={productos} />
      )}

      <style>{`
        .loader {
          border: 4px solid rgba(255, 255, 255, 0.1);
          border-left-color: #14b8a6;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default SubastasPage;
