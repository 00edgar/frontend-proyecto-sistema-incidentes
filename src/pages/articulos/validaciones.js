import { LIMITES } from '../../api/constantes.js';
import { bytesUtf8 } from '../../utils/formato.js';

export const CAMPOS_TEXTO = [
  { campo: 'problema', etiqueta: 'Problema', ayuda: 'Qué le ocurre a la persona usuaria.' },
  { campo: 'sintomas', etiqueta: 'Síntomas', ayuda: 'Mensajes de error o comportamiento observado.' },
  { campo: 'causa', etiqueta: 'Causa', ayuda: 'Origen técnico identificado.' },
  { campo: 'solucion', etiqueta: 'Solución', ayuda: 'Pasos concretos para resolverlo, uno por línea.' },
];

/** Mismas reglas que el validador del backend para POST y PUT /articulos. */
export function validarArticulo(datos) {
  const errores = {};
  const titulo = datos.titulo.trim();
  if (!titulo) errores.titulo = 'Escribe un título.';
  else if (titulo.length > LIMITES.tituloArticulo) errores.titulo = `Máximo ${LIMITES.tituloArticulo} caracteres.`;
  for (const { campo, etiqueta } of CAMPOS_TEXTO) {
    const texto = datos[campo].trim();
    if (!texto) errores[campo] = `${etiqueta} es obligatorio.`;
    else if (bytesUtf8(texto) > LIMITES.bytesTexto) errores[campo] = `${etiqueta} es demasiado largo.`;
  }
  return errores;
}
