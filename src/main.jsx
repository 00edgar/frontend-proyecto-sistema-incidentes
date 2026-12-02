import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ProveedorCatalogos } from './context/Catalogos.jsx';
import { ProveedorNotificaciones } from './components/ui/Notificaciones.jsx';
import './styles/variables.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/componentes.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorNotificaciones>
        <ProveedorCatalogos>
          <App />
        </ProveedorCatalogos>
      </ProveedorNotificaciones>
    </BrowserRouter>
  </StrictMode>,
);
