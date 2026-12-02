import config from '../config/entorno.js';
import { obtenerClave } from './sesion.js';

/** Error de la API con el código HTTP y los detalles de validación que envía el backend. */
export class ApiError extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.detalles = detalles;
  }
}

const SIN_CONEXION = 'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.';

const MENSAJES_POR_ESTADO = {
  0: SIN_CONEXION,
  401: 'La clave de acceso no es válida o no se ha configurado. Revísala en la sección Acceso.',
  404: 'El recurso solicitado no existe.',
  408: 'El servidor tardó demasiado en responder. Intenta de nuevo.',
  413: 'La información enviada es demasiado grande.',
  429: 'Se alcanzó el límite de peticiones. Espera unos minutos e intenta de nuevo.',
  500: 'Ocurrió un error inesperado en el servidor.',
  // 502 y 504 los devuelve el proxy (Vite o nginx) cuando el backend no responde.
  502: SIN_CONEXION,
  503: 'El servicio no está disponible en este momento.',
  504: SIN_CONEXION,
};

export function mensajePorEstado(status) {
  return MENSAJES_POR_ESTADO[status] || 'No se pudo completar la operación.';
}

/** Construye la URL con los parámetros de consulta, omitiendo los vacíos. */
export function construirUrl(ruta, query = {}) {
  const parametros = new URLSearchParams();
  for (const [clave, valor] of Object.entries(query)) {
    if (valor !== undefined && valor !== null && valor !== '') parametros.append(clave, String(valor));
  }
  const texto = parametros.toString();
  return `${config.apiBaseUrl}${ruta}${texto ? `?${texto}` : ''}`;
}

async function leerCuerpo(respuesta) {
  const tipo = respuesta.headers.get('content-type') || '';
  if (!tipo.includes('application/json')) return null;
  try {
    return await respuesta.json();
  } catch {
    return null;
  }
}

/**
 * Realiza una petición al backend.
 * - Las escrituras (`conClave: true`) agregan el encabezado `x-api-key`.
 * - Las respuestas exitosas devuelven el JSON completo (`{ data }` o `{ data, pagination }`).
 * - Los errores se lanzan como ApiError con el mensaje del backend (`{ error, detalles }`).
 */
export async function peticion(metodo, ruta, { query, cuerpo, conClave = false, signal } = {}) {
  const encabezados = { Accept: 'application/json' };
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json';
  if (conClave) {
    const clave = obtenerClave();
    if (!clave) throw new ApiError(401, 'Configura la clave de acceso en la sección Acceso para guardar cambios.');
    encabezados['x-api-key'] = clave;
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort('timeout'), config.apiTimeoutMs);
  const cancelarExterno = () => controlador.abort('cancelada');
  signal?.addEventListener('abort', cancelarExterno);

  let respuesta;
  try {
    respuesta = await fetch(construirUrl(ruta, query), {
      method: metodo,
      headers: encabezados,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
    });
  } catch (error) {
    if (controlador.signal.reason === 'cancelada') throw error;
    const status = controlador.signal.reason === 'timeout' ? 408 : 0;
    throw new ApiError(status, mensajePorEstado(status));
  } finally {
    clearTimeout(temporizador);
    signal?.removeEventListener('abort', cancelarExterno);
  }

  const datos = await leerCuerpo(respuesta);
  if (!respuesta.ok) {
    const mensaje =
      respuesta.status === 401 ? mensajePorEstado(401) : datos?.error || mensajePorEstado(respuesta.status);
    throw new ApiError(respuesta.status, mensaje, Array.isArray(datos?.detalles) ? datos.detalles : []);
  }
  return datos;
}

export const api = {
  get: (ruta, opciones) => peticion('GET', ruta, opciones),
  post: (ruta, cuerpo, opciones) => peticion('POST', ruta, { ...opciones, cuerpo, conClave: true }),
  put: (ruta, cuerpo, opciones) => peticion('PUT', ruta, { ...opciones, cuerpo, conClave: true }),
  patch: (ruta, cuerpo, opciones) => peticion('PATCH', ruta, { ...opciones, cuerpo, conClave: true }),
};
