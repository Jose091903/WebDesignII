import React, { useState } from 'react';

const DURACIONES = [
  { label: '1 minuto (test)', value: 1 },
  { label: '5 minutos', value: 5 },
  { label: '15 minutos', value: 15 },
  { label: '30 minutos', value: 30 },
  { label: '1 hora', value: 60 },
  { label: '6 horas', value: 360 },
  { label: '12 horas', value: 720 },
  { label: '24 horas', value: 1440 },
];

const ProductoForm = ({ onSubmit }) => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio_base, setPrecioBase] = useState('');
  const [duracion, setDuracion] = useState(5);
  const [imagen, setImagen] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagen(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);
    formData.append('precio_base', precio_base);
    formData.append('duracion_minutos', duracion);
    if (imagen) {
      formData.append('imagen', imagen);
    }
    
    onSubmit(formData);
    
    // limpiar despues de mandar
    setNombre('');
    setDescripcion('');
    setPrecioBase('');
    setDuracion(5);
    setImagen(null);
    setPreview(null);
  };

  return (
    <div className="glass-panel mb-4">
      <h3 className="mb-4">Crear nueva subasta</h3>
      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Nombre del producto" 
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <textarea 
          placeholder="Descripción y detalles" 
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          rows="3"
        />
        <input 
          type="number" 
          placeholder="Precio base (GanaCoins)" 
          value={precio_base}
          onChange={(e) => setPrecioBase(e.target.value)}
          required
          min="1"
        />
        
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>
            Imagen del producto
          </label>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <label className="btn-secondary" style={{ flex: 1, textAlign: 'center', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Seleccionar archivo
              <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
            <label className="btn-secondary" style={{ flex: 1, textAlign: 'center', cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Usar cámara
              <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
          </div>
          {preview && (
            <div style={{ position: 'relative', width: '100%', height: '150px', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' }}>
              <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button 
                type="button" 
                onClick={() => { setImagen(null); setPreview(null); }}
                style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(239, 68, 68, 0.8)', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                X
              </button>
            </div>
          )}
        </div>

        <div style={{ marginTop: '10px' }}>
          <label style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>
            Duración de la subasta
          </label>
          <select 
            value={duracion} 
            onChange={(e) => setDuracion(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              color: '#e2e8f0',
              fontSize: '1rem',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {DURACIONES.map(d => (
              <option key={d.value} value={d.value} style={{ background: '#1a2332', color: '#e2e8f0' }}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-primary mt-4">Publicar subasta</button>
      </form>
    </div>
  );
};

export default ProductoForm;
