import { Link } from 'react-router-dom';
import Icono from './Icono.jsx';

/**
 * Botón con variantes de color. Si recibe `a`, se dibuja como enlace de la aplicación.
 * variante: primario | secundario | suave | exito | peligro | fantasma
 */
export default function Boton({
  variante = 'primario',
  tamano,
  icono,
  cargando = false,
  a,
  className = '',
  children,
  disabled,
  type = 'button',
  ...resto
}) {
  const clases = [
    'boton',
    `boton--${variante}`,
    tamano === 'pequeno' && 'boton--pequeno',
    !children && icono && 'boton--icono',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const contenido = (
    <>
      {cargando ? <span className="giro" aria-hidden="true" /> : icono && <Icono nombre={icono} tamano={18} />}
      {children}
    </>
  );

  if (a && (disabled || cargando)) {
    return (
      <span className={clases} aria-disabled="true" style={{ opacity: 0.55, cursor: 'not-allowed' }} {...resto}>
        {contenido}
      </span>
    );
  }

  if (a) {
    return (
      <Link to={a} className={clases} {...resto}>
        {contenido}
      </Link>
    );
  }

  return (
    <button type={type} className={clases} disabled={disabled || cargando} aria-busy={cargando || undefined} {...resto}>
      {contenido}
    </button>
  );
}
