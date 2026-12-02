import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Acceso from './pages/Acceso.jsx';
import Ayuda from './pages/Ayuda.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';
import IncidentesLista from './pages/incidentes/IncidentesLista.jsx';
import IncidenteNuevo from './pages/incidentes/IncidenteNuevo.jsx';
import IncidenteDetalle from './pages/incidentes/IncidenteDetalle.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="incidentes" element={<IncidentesLista />} />
        <Route path="incidentes/nuevo" element={<IncidenteNuevo />} />
        <Route path="incidentes/:id" element={<IncidenteDetalle />} />
        <Route path="acceso" element={<Acceso />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
