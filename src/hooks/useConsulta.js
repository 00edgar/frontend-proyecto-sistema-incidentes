import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ejecuta una función asíncrona que lee datos y expone { datos, error, cargando, recargar }.
 * Las dependencias deben ser valores serializables (ids, filtros). Cancela la petición
 * anterior cuando cambian o se desmonta el componente, y conserva los datos previos
 * mientras llega la nueva respuesta para evitar parpadeos.
 */
export default function useConsulta(funcion, dependencias = []) {
  const [resultado, setResultado] = useState({ clave: null, datos: null, error: null });
  const [version, setVersion] = useState(0);
  const funcionRef = useRef(funcion);
  const clave = JSON.stringify([...dependencias, version]);

  useEffect(() => {
    funcionRef.current = funcion;
  });

  useEffect(() => {
    const controlador = new AbortController();
    funcionRef
      .current(controlador.signal)
      .then((datos) => {
        if (!controlador.signal.aborted) setResultado({ clave, datos, error: null });
      })
      .catch((error) => {
        if (!controlador.signal.aborted) setResultado((anterior) => ({ clave, datos: anterior.datos, error }));
      });
    return () => controlador.abort();
  }, [clave]);

  const recargar = useCallback(() => setVersion((valor) => valor + 1), []);
  const cargando = resultado.clave !== clave;

  return { datos: resultado.datos, error: cargando ? null : resultado.error, cargando, recargar };
}
