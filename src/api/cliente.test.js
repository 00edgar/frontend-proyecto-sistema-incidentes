import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, construirUrl, peticion } from './cliente.js';
import { guardarClave } from './sesion.js';
import { incidentesApi, saludApi } from './servicios.js';

function responder(status, cuerpo) {
  return Promise.resolve(
    new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
      status,
      headers: { 'content-type': 'application/json' },
    }),
  );
}

afterEach(() => vi.restoreAllMocks());

describe('construirUrl', () => {
  it('omite filtros vacíos', () => {
    expect(construirUrl('/incidentes', { estado: 'ABIERTO', prioridad: '', page: 2, usuario_id: undefined })).toBe(
      '/api/v1/incidentes?estado=ABIERTO&page=2',
    );
  });
});

describe('peticion', () => {
  it('devuelve el JSON de una respuesta exitosa', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(responder(200, { data: [{ id: 1 }] }));
    await expect(peticion('GET', '/categorias')).resolves.toEqual({ data: [{ id: 1 }] });
  });

  it('envía x-api-key en escrituras', async () => {
    guardarClave('clave-de-prueba-123456');
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockReturnValue(responder(201, { data: { id: 5 } }));
    await incidentesApi.crear({ titulo: 'x' });
    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/incidentes');
    expect(opciones.method).toBe('POST');
    expect(opciones.headers['x-api-key']).toBe('clave-de-prueba-123456');
    expect(JSON.parse(opciones.body)).toEqual({ titulo: 'x' });
  });

  it('no envía escrituras sin clave', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    await expect(incidentesApi.cambiarEstado(1, 'CERRADO')).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('expone el mensaje y los detalles de validación del backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(
      responder(400, { error: 'Validación fallida.', detalles: ['descripcion es obligatoria.'] }),
    );
    const error = await peticion('GET', '/incidentes').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Validación fallida.');
    expect(error.detalles).toEqual(['descripcion es obligatoria.']);
  });

  it('traduce un fallo de red a un mensaje claro', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(peticion('GET', '/categorias')).rejects.toMatchObject({ status: 0 });
  });
});

describe('mensajes', () => {
  it('trata el 502 del proxy como backend sin conexión', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Bad Gateway', { status: 502 }));
    await expect(peticion('GET', '/incidentes')).rejects.toThrow(/No se pudo conectar/);
  });
});

describe('saludApi', () => {
  it('trata el 503 como estado degradado', async () => {
    vi.spyOn(globalThis, 'fetch').mockReturnValue(responder(503, { estado: 'degradado', baseDatos: 'sin conexión' }));
    await expect(saludApi.consultar()).resolves.toEqual({ estado: 'degradado', baseDatos: 'sin conexión' });
  });
});
