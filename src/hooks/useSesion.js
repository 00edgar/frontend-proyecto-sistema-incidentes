import { useSyncExternalStore } from 'react';
import { obtenerClave, suscribirse } from '../api/sesion.js';

/** Indica si hay una clave de escritura guardada en la sesión y se actualiza al cambiar. */
export default function useSesion() {
  const clave = useSyncExternalStore(suscribirse, obtenerClave, () => '');
  return { tieneClave: clave.length > 0 };
}
