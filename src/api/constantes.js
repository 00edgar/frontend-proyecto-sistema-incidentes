/** Valores de los ENUM del esquema del backend, con etiqueta y tono visual. */

export const ESTADOS_INCIDENTE = [
  { valor: 'ABIERTO', etiqueta: 'Abierto', tono: 'info' },
  { valor: 'EN_PROGRESO', etiqueta: 'En progreso', tono: 'aviso' },
  { valor: 'RESUELTO', etiqueta: 'Resuelto', tono: 'exito' },
  { valor: 'CERRADO', etiqueta: 'Cerrado', tono: 'neutro' },
];

export const PRIORIDADES = [
  { valor: 'BAJA', etiqueta: 'Baja', tono: 'exito' },
  { valor: 'MEDIA', etiqueta: 'Media', tono: 'info' },
  { valor: 'ALTA', etiqueta: 'Alta', tono: 'aviso' },
  { valor: 'CRITICA', etiqueta: 'Crítica', tono: 'peligro' },
];

export const ESTADOS_ARTICULO = [
  { valor: 'ACTIVO', etiqueta: 'Activo', tono: 'exito' },
  { valor: 'INACTIVO', etiqueta: 'Inactivo', tono: 'neutro' },
];

export const ESTADOS_CONSULTA = [
  { valor: 'PENDIENTE', etiqueta: 'Pendiente', tono: 'aviso' },
  { valor: 'RESPONDIDA', etiqueta: 'Respondida', tono: 'exito' },
  { valor: 'SIN_RESULTADOS', etiqueta: 'Sin resultados', tono: 'neutro' },
  { valor: 'ERROR', etiqueta: 'Error', tono: 'peligro' },
];

/** Límites que valida el backend. */
export const LIMITES = {
  tituloIncidente: 180,
  tituloArticulo: 200,
  comentario: 500,
  bytesTexto: 65535,
};

export function buscarOpcion(lista, valor) {
  return lista.find((opcion) => opcion.valor === valor) || { valor, etiqueta: valor ?? '—', tono: 'neutro' };
}
