import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import Acceso from './pages/Acceso.jsx';
import Ayuda from './pages/Ayuda.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="acceso" element={<Acceso />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
