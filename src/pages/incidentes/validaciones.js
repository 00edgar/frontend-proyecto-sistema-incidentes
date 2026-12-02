import { LIMITES } from '../../api/constantes.js';
import { bytesUtf8 } from '../../utils/formato.js';

/** Mismas reglas que el validador del backend, para avisar antes de enviar. */
export function validarIncidente(datos) {
  const errores = {};
  const titulo = datos.titulo.trim();
  if (!titulo) errores.titulo = 'Escribe un título.';
  else if (titulo.length > LIMITES.tituloIncidente) errores.titulo = `Máximo ${LIMITES.tituloIncidente} caracteres.`;
  if (!datos.descripcion.trim()) errores.descripcion = 'Describe qué está pasando.';
  else if (bytesUtf8(datos.descripcion.trim()) > LIMITES.bytesTexto)
    errores.descripcion = 'La descripción es demasiado larga.';
  if (!datos.categoria_id) errores.categoria_id = 'Elige una categoría.';
  if (!datos.usuario_id) errores.usuario_id = 'Indica quién reporta.';
  return errores;
}
