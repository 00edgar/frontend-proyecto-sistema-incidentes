/** La API devuelve fechas ISO en UTC; aquí se muestran en la zona horaria del navegador. */
const FORMATO_FECHA_HORA = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
const FORMATO_FECHA = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });
const RELATIVO = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });

function aFecha(valor) {
  if (!valor) return null;
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

export function fechaHora(valor) {
  const fecha = aFecha(valor);
  return fecha ? FORMATO_FECHA_HORA.format(fecha) : '—';
}

export function soloFecha(valor) {
  const fecha = aFecha(valor);
  return fecha ? FORMATO_FECHA.format(fecha) : '—';
}

const UNIDADES = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "hace 3 horas", "ayer", ... */
export function tiempoRelativo(valor, ahora = Date.now()) {
  const fecha = aFecha(valor);
  if (!fecha) return '—';
  const segundos = Math.round((fecha.getTime() - ahora) / 1000);
  for (const [unidad, tamano] of UNIDADES) {
    if (Math.abs(segundos) >= tamano) return RELATIVO.format(Math.round(segundos / tamano), unidad);
  }
  return 'justo ahora';
}

/** Duración legible entre dos fechas, p. ej. "2 d 4 h". */
export function duracion(inicio, fin) {
  const a = aFecha(inicio);
  const b = aFecha(fin);
  if (!a || !b) return '—';
  const minutos = Math.max(0, Math.round((b - a) / 60000));
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  const resto = minutos % 60;
  if (dias) return `${dias} d ${horas} h`;
  if (horas) return `${horas} h ${resto} min`;
  return `${resto} min`;
}

/** Bytes UTF-8 de un texto (el backend limita las columnas TEXT a 65 535 bytes). */
export function bytesUtf8(texto) {
  return new TextEncoder().encode(texto ?? '').length;
}
