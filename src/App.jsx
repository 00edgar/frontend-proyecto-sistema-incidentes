import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import NoEncontrado from './pages/NoEncontrado.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  );
}
