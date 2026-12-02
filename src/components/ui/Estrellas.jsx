import Icono from './Icono.jsx';

/** Puntuación de 1 a 5. Sin `alCambiar` solo muestra el valor. */
export default function Estrellas({ valor = 0, alCambiar, tamano = 20 }) {
  const editable = typeof alCambiar === 'function';
  return (
    <div
      className="estrellas"
      role={editable ? 'radiogroup' : 'img'}
      aria-label={editable ? 'Puntuación' : `${valor} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((numero) => (
        <button
          key={numero}
          type="button"
          className={`estrella${numero <= valor ? ' estrella--llena' : ''}`}
          disabled={!editable}
          onClick={() => alCambiar?.(numero)}
          role={editable ? 'radio' : undefined}
          aria-checked={editable ? numero === valor : undefined}
          aria-label={editable ? `${numero} ${numero === 1 ? 'estrella' : 'estrellas'}` : undefined}
          tabIndex={editable ? 0 : -1}
        >
          <Icono nombre="estrella" tamano={tamano} relleno={numero <= valor} />
        </button>
      ))}
    </div>
  );
}
