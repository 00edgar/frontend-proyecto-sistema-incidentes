import Icono from './Icono.jsx';

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="cargando" role="status" aria-live="polite">
      <span className="giro" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}

export function EstadoVacio({ icono = 'buscar', titulo, children, accion }) {
  return (
    <div className="vacio">
      <div className="vacio__icono">
        <Icono nombre={icono} tamano={28} />
      </div>
      <h3>{titulo}</h3>
      {children && <p>{children}</p>}
      {accion}
    </div>
  );
}
