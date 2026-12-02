import { api, peticion } from './cliente.js';

/** Endpoints del backend agrupados por recurso. Cada función devuelve el JSON de la respuesta. */

export const saludApi = {
  /** GET /health responde 503 cuando la base de datos no contesta; aquí se trata como dato, no como error. */
  async consultar() {
    try {
      return await peticion('GET', '/health');
    } catch (error) {
      if (error.status === 503) return { estado: 'degradado', baseDatos: 'sin conexión' };
      throw error;
    }
  },
};

export const catalogosApi = {
  categorias: (opciones) => api.get('/categorias', opciones),
  usuarios: (opciones) => api.get('/usuarios', opciones),
};

export const incidentesApi = {
  /** filtros: estado, prioridad, categoria_id, usuario_id, desde, hasta, page, limit */
  listar: (filtros, opciones) => api.get('/incidentes', { ...opciones, query: filtros }),
  obtener: (id, opciones) => api.get(`/incidentes/${id}`, opciones),
  crear: (datos) => api.post('/incidentes', datos),
  cambiarEstado: (id, estado) => api.patch(`/incidentes/${id}/estado`, { estado }),
};

export const consultasApi = {
  historial: (incidenteId, opciones) => api.get(`/incidentes/${incidenteId}/consultas-ia`, opciones),
  crear: (incidenteId, pregunta) => api.post(`/incidentes/${incidenteId}/consultas-ia`, { pregunta }),
  calificar: (consultaId, datos) => api.post(`/consultas-ia/${consultaId}/calificaciones`, datos),
};

export const articulosApi = {
  /** filtros: estado (ACTIVO | INACTIVO), verificado ('true' | 'false') */
  listar: (filtros, opciones) => api.get('/articulos', { ...opciones, query: filtros }),
  obtener: (id, opciones) => api.get(`/articulos/${id}`, opciones),
  crear: (datos) => api.post('/articulos', datos),
  reemplazar: (id, datos) => api.put(`/articulos/${id}`, datos),
  cambiarEstado: (id, cambios) => api.patch(`/articulos/${id}/estado`, cambios),
};
