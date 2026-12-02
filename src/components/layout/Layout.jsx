import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import config from '../../config/entorno.js';
import useSesion from '../../hooks/useSesion.js';
import useTema from '../../hooks/useTema.js';
import Icono from '../ui/Icono.jsx';
import Insignia from '../ui/Insignia.jsx';
import EstadoServidor from './EstadoServidor.jsx';

const SECCIONES = [
  {
    titulo: 'General',
    enlaces: [{ a: '/', etiqueta: 'Panel', icono: 'panel', fin: true }],
  },
  {
    titulo: 'Gestión',
    enlaces: [
      { a: '/incidentes', etiqueta: 'Incidentes', icono: 'incidente' },
      { a: '/articulos', etiqueta: 'Base de conocimiento', icono: 'libro' },
    ],
  },
  {
    titulo: 'Configuración',
    enlaces: [
      { a: '/acceso', etiqueta: 'Acceso', icono: 'llave' },
      { a: '/ayuda', etiqueta: 'Ayuda', icono: 'ayuda' },
    ],
  },
];

const TONO_ENTORNO = { development: 'info', test: 'neutro', staging: 'aviso', production: 'exito' };

export default function Layout() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { tieneClave } = useSesion();
  const { tema, alternar } = useTema();

  return (
    <div className={`aplicacion${menuAbierto ? ' aplicacion--menu-abierto' : ''}`}>
      <aside className="barra-lateral" aria-label="Menú principal">
        <Link to="/" className="marca">
          <span className="marca__logo">
            <Icono nombre="incidente" />
          </span>
          <span>
            Sistema de Incidentes
            <small>Soporte tecnológico</small>
          </span>
        </Link>
        <nav className="navegacion" onClick={() => setMenuAbierto(false)}>
          {SECCIONES.map((seccion) => (
            <div key={seccion.titulo}>
              <div className="navegacion__titulo">{seccion.titulo}</div>
              {seccion.enlaces.map((enlace) => (
                <NavLink key={enlace.a} to={enlace.a} end={enlace.fin} className="navegacion__enlace">
                  <Icono nombre={enlace.icono} />
                  {enlace.etiqueta}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="barra-lateral__pie">Versión {__APP_VERSION__}</div>
      </aside>
      <div className="fondo-menu" onClick={() => setMenuAbierto(false)} aria-hidden="true" />

      <div className="principal">
        <header className="cabecera">
          <button
            type="button"
            className="boton boton--fantasma boton--icono cabecera__menu"
            onClick={() => setMenuAbierto((valor) => !valor)}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
          >
            <Icono nombre="menu" />
          </button>
          {!config.esProduccion && (
            <Insignia tono={TONO_ENTORNO[config.entorno] || 'neutro'} sinPunto>
              {config.entorno}
            </Insignia>
          )}
          <div className="cabecera__espacio" />
          <EstadoServidor />
          <Link to="/acceso" className="chip-estado" title="Clave para registrar y editar información">
            <Icono nombre={tieneClave ? 'escudo' : 'candado'} tamano={16} />
            <span className="ocultar-movil">{tieneClave ? 'Edición habilitada' : 'Solo lectura'}</span>
          </Link>
          <button
            type="button"
            className="boton boton--fantasma boton--icono"
            onClick={alternar}
            aria-label={tema === 'oscuro' ? 'Usar tema claro' : 'Usar tema oscuro'}
          >
            <Icono nombre={tema === 'oscuro' ? 'sol' : 'luna'} />
          </button>
        </header>
        <main className="contenido" id="contenido">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
