import React, { useState, useEffect } from 'react';
import { productoService } from '../services/productoService';
import ProductoLista from '../components/ProductoLista';

const ProductosPage = () => {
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
      <h1 className="text-center mb-4" style={{ color: '#14b8a6', fontWeight: '800' }}>Subastas activas</h1>
      {cargando ? (
        <p className="text-center">Cargando subastas...</p>
      ) : (
        <ProductoLista productos={productos} />
      )}
    </div>
  );
};

export default ProductosPage;
