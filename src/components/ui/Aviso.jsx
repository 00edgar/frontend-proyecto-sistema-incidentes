import Icono from './Icono.jsx';

const ICONOS = { info: 'info', exito: 'check', aviso: 'alerta', peligro: 'alerta' };

/** Mensaje en línea. `detalles` muestra la lista de errores de validación del backend. */
export default function Aviso({ tipo = 'info', titulo, detalles = [], children, acciones }) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'peligro' ? 'alert' : 'status'}>
      <Icono nombre={ICONOS[tipo]} className="aviso__icono" tamano={18} />
      <div style={{ flex: 1 }}>
        {titulo && <strong>{titulo}</strong>}
        {children && <div>{children}</div>}
        {detalles.length > 0 && (
          <ul>
            {detalles.map((detalle) => (
              <li key={detalle}>{detalle}</li>
            ))}
          </ul>
        )}
        {acciones && (
          <div className="fila" style={{ marginTop: 8 }}>
            {acciones}
          </div>
        )}
      </div>
    </div>
  );
}

/** Muestra un ApiError (o cualquier Error) con opción de reintentar. */
export function AvisoError({ error, alReintentar }) {
  if (!error) return null;
  return (
    <Aviso
      tipo="peligro"
      titulo={error.message || 'Ocurrió un error.'}
      detalles={error.detalles || []}
      acciones={
        alReintentar && (
          <button type="button" className="boton boton--secundario boton--pequeno" onClick={alReintentar}>
            Reintentar
          </button>
        )
      }
    />
  );
}
