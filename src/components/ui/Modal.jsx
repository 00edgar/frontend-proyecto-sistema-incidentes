import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icono from './Icono.jsx';

/** Diálogo modal: se cierra con Escape o al hacer clic fuera; enfoca el contenido al abrir. */
export default function Modal({ abierto, titulo, alCerrar, children }) {
  const idTitulo = useId();
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const anterior = document.activeElement;
    ref.current?.focus();
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') alCerrar();
    };
    document.addEventListener('keydown', alPresionar);
    return () => {
      document.removeEventListener('keydown', alPresionar);
      anterior?.focus?.();
    };
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return createPortal(
    <div className="modal-fondo" onMouseDown={(evento) => evento.target === evento.currentTarget && alCerrar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={idTitulo} tabIndex={-1} ref={ref}>
        <div className="modal__cabecera">
          <h2 id={idTitulo}>{titulo}</h2>
          <button type="button" className="boton boton--fantasma boton--icono" onClick={alCerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
