import { useId } from 'react';

/**
 * Etiqueta, control, ayuda y error accesibles. `como` define el control:
 * input (predeterminado), textarea o select (las opciones van en children).
 */
export default function Campo({
  etiqueta,
  como = 'input',
  error,
  ayuda,
  obligatorio = false,
  maximo,
  value,
  children,
  className = '',
  ...resto
}) {
  const id = useId();
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;
  const Control = como;
  const longitud = typeof value === 'string' ? value.length : 0;
  const describe = [ayuda || maximo ? idAyuda : null, error ? idError : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`campo ${className}`.trim()}>
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
        {obligatorio && (
          <span className="campo__obligatorio" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      <Control
        id={id}
        className="entrada"
        value={value}
        required={obligatorio}
        maxLength={como !== 'select' ? maximo : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describe}
        {...resto}
      >
        {children}
      </Control>
      {(ayuda || maximo) && (
        <div className="campo__ayuda" id={idAyuda}>
          <span>{ayuda}</span>
          {maximo && (
            <span>
              {longitud}/{maximo}
            </span>
          )}
        </div>
      )}
      {error && (
        <span className="campo__error" id={idError} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
