import React from 'react';
import ProductoCard from './ProductoCard';

const ProductoLista = ({ productos, onEliminar, usuarioActual }) => {
  if (productos.length === 0) {
    return <p className="text-center" style={{ color: '#94a3b8' }}>No hay subastas disponibles todavía</p>;
  }

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
      gap: '25px',
      justifyContent: 'center' 
    }}>
      {productos.map(prod => (
        <ProductoCard 
          key={prod.id} 
          producto={prod} 
          onEliminar={onEliminar}
          esDuenio={usuarioActual && usuarioActual.id === prod.usuario_id}
        />
      ))}
    </div>
  );
};

export default ProductoLista;
