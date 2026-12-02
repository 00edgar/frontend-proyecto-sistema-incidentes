/**
 * Clave de escritura (encabezado x-api-key del backend). Se guarda en sessionStorage:
 * desaparece al cerrar la pestaña y nunca se incluye en el código compilado.
 */
const CLAVE_ALMACEN = 'sistema-incidentes:api-key';
const EVENTO = 'sistema-incidentes:sesion';
export const LONGITUD_MINIMA_CLAVE = 16;

export function obtenerClave() {
  try {
    return sessionStorage.getItem(CLAVE_ALMACEN) || '';
  } catch {
    return '';
  }
}

function notificar() {
  window.dispatchEvent(new Event(EVENTO));
}

export function guardarClave(clave) {
  const limpia = String(clave ?? '').trim();
  if (limpia.length < LONGITUD_MINIMA_CLAVE) {
    throw new Error(`La clave debe tener al menos ${LONGITUD_MINIMA_CLAVE} caracteres.`);
  }
  try {
    sessionStorage.setItem(CLAVE_ALMACEN, limpia);
  } catch {
    throw new Error('El navegador no permite guardar la clave en esta sesión.');
  }
  notificar();
}

export function borrarClave() {
  try {
    sessionStorage.removeItem(CLAVE_ALMACEN);
  } catch {
    // Sin almacenamiento disponible no hay nada que borrar.
  }
  notificar();
}

/** Ejecuta `alCambiar` cada vez que se guarda o borra la clave. Devuelve la función para cancelar. */
export function suscribirse(alCambiar) {
  window.addEventListener(EVENTO, alCambiar);
  return () => window.removeEventListener(EVENTO, alCambiar);
}
