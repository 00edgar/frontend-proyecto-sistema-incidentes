import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Icono from './Icono.jsx';

const ContextoNotificaciones = createContext(null);
const DURACION_MS = 4500;

/** Mensajes temporales en la esquina inferior derecha (éxito, error o información). */
export function ProveedorNotificaciones({ children }) {
  const [lista, setLista] = useState([]);
  const siguienteId = useRef(1);

  const cerrar = useCallback((id) => setLista((actual) => actual.filter((item) => item.id !== id)), []);

  const notificar = useCallback(
    (mensaje, tipo = 'exito') => {
      const id = siguienteId.current++;
      setLista((actual) => [...actual.slice(-3), { id, mensaje, tipo }]);
      setTimeout(() => cerrar(id), DURACION_MS);
    },
    [cerrar],
  );

  const valor = useMemo(
    () => ({
      exito: (mensaje) => notificar(mensaje, 'exito'),
      error: (mensaje) => notificar(mensaje, 'peligro'),
      info: (mensaje) => notificar(mensaje, 'info'),
    }),
    [notificar],
  );

  return (
    <ContextoNotificaciones.Provider value={valor}>
      {children}
      <div className="notificaciones" aria-live="polite">
        {lista.map((item) => (
          <div key={item.id} className={`notificacion notificacion--${item.tipo}`} role="status">
            <Icono nombre={item.tipo === 'exito' ? 'check' : item.tipo === 'peligro' ? 'alerta' : 'info'} />
            <p>{item.mensaje}</p>
            <button
              type="button"
              className="boton boton--fantasma boton--pequeno"
              onClick={() => cerrar(item.id)}
              aria-label="Cerrar notificación"
            >
              <Icono nombre="cerrar" tamano={16} />
            </button>
          </div>
        ))}
      </div>
    </ContextoNotificaciones.Provider>
  );
}

export function useNotificaciones() {
  const contexto = useContext(ContextoNotificaciones);
  if (!contexto) throw new Error('useNotificaciones debe usarse dentro de ProveedorNotificaciones.');
  return contexto;
}
