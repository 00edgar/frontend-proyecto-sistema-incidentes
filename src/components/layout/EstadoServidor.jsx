import { useEffect } from 'react';
import { saludApi } from '../../api/servicios.js';
import useConsulta from '../../hooks/useConsulta.js';

const INTERVALO_MS = 60000;

/** Punto de color con el estado de GET /health. Se consulta cada minuto. */
export default function EstadoServidor() {
  const { datos, error, cargando, recargar } = useConsulta((signal) => saludApi.consultar({ signal }));

  useEffect(() => {
    const id = setInterval(recargar, INTERVALO_MS);
    return () => clearInterval(id);
  }, [recargar]);

  let tono = 'aviso';
  let texto = 'Comprobando…';
  if (!cargando || datos || error) {
    if (error) {
      tono = 'peligro';
      texto = 'API sin conexión';
    } else if (datos?.estado === 'ok') {
      tono = 'exito';
      texto = 'API en línea';
    } else if (datos) {
      tono = 'aviso';
      texto = 'Base de datos sin conexión';
    }
  }

  return (
    <button
      type="button"
      className="chip-estado"
      onClick={recargar}
      title="Estado de la API y de la base de datos. Clic para comprobar de nuevo."
    >
      <span className={`punto punto--${tono}`} aria-hidden="true" />
      <span className="ocultar-movil">{texto}</span>
      <span className="solo-lectores">{texto}</span>
    </button>
  );
}
