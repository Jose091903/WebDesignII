import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import ProductosPage from './pages/ProductosPage';
import DashboardPage from './pages/DashboardPage';
import BilleteraPage from './pages/BilleteraPage';
import SubastaDetallePage from './pages/SubastaDetallePage';
import SubastasPage from './pages/SubastasPage';
import './index.css';

// componente para proteger rutas (solo entras si estas logueado)
const RutaPrivada = ({ children }) => {
  const { usuario, cargando } = useContext(AuthContext);
  if (cargando) return <p className="text-center mt-4">cargando bro...</p>;
  return usuario ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProductosPage />} />
        <Route path="/subastas" element={<SubastasPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />
        <Route path="/subasta/:id" element={<SubastaDetallePage />} />
        
        {/* rutas privadas */}
        <Route 
          path="/dashboard" 
          element={
            <RutaPrivada>
              <DashboardPage />
            </RutaPrivada>
          } 
        />
        <Route 
          path="/billetera" 
          element={
            <RutaPrivada>
              <BilleteraPage />
            </RutaPrivada>
          } 
        />
        
        {/* si ponen una url fantasma los mandamos al inicio */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <footer style={{ textAlign: 'center', padding: '40px 0', color: '#64748b', fontSize: '0.9rem' }}>
        &copy; {new Date().getFullYear()} <span style={{ color: '#14b8a6', fontWeight: 'bold' }}>GANATELO.COM</span> - Todos los derechos reservados.
      </footer>
    </>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
};

export default App;
