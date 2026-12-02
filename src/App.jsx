import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Acceso from './pages/Acceso.jsx';
import Panel from './pages/Panel.jsx';
import Ayuda from './pages/Ayuda.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';
import IncidentesLista from './pages/incidentes/IncidentesLista.jsx';
import IncidenteNuevo from './pages/incidentes/IncidenteNuevo.jsx';
import IncidenteDetalle from './pages/incidentes/IncidenteDetalle.jsx';
import ArticulosLista from './pages/articulos/ArticulosLista.jsx';
import ArticuloDetalle from './pages/articulos/ArticuloDetalle.jsx';
import ArticuloFormulario from './pages/articulos/ArticuloFormulario.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Panel />} />
        <Route path="incidentes" element={<IncidentesLista />} />
        <Route path="incidentes/nuevo" element={<IncidenteNuevo />} />
        <Route path="incidentes/:id" element={<IncidenteDetalle />} />
        <Route path="articulos" element={<ArticulosLista />} />
        <Route path="articulos/nuevo" element={<ArticuloFormulario />} />
        <Route path="articulos/:id" element={<ArticuloDetalle />} />
        <Route path="articulos/:id/editar" element={<ArticuloFormulario />} />
        <Route path="acceso" element={<Acceso />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
