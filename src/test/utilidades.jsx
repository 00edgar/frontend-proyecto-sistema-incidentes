import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { ProveedorNotificaciones } from '../components/ui/Notificaciones.jsx';
import { ProveedorCatalogos } from '../context/Catalogos.jsx';

export const CATEGORIAS = [
  { id: 1, nombre: 'Conectividad y Redes', descripcion: 'Wi-Fi, VPN' },
  { id: 2, nombre: 'Software y Aplicaciones', descripcion: 'Errores' },
];

export const USUARIOS = [
  { id: 1, nombre: 'Carlos Méndez', area: 'Soporte Nivel 1' },
  { id: 2, nombre: 'Sofía Ramírez', area: 'Infraestructura y Redes' },
];

function json(status, cuerpo) {
  return new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json' } });
}

/**
 * Simula el backend: `rutas` asocia "MÉTODO /ruta" (sin /api/v1 ni query) con una
 * respuesta { status, cuerpo } o una función (url, opciones) que la devuelve.
 * Los catálogos responden por defecto.
 */
export function simularApi(rutas = {}) {
  const todas = {
    'GET /categorias': { status: 200, cuerpo: { data: CATEGORIAS } },
    'GET /usuarios': { status: 200, cuerpo: { data: USUARIOS } },
    'GET /health': { status: 200, cuerpo: { estado: 'ok', baseDatos: 'ok' } },
    ...rutas,
  };
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (url, opciones = {}) => {
    const ruta = new URL(url, 'http://localhost').pathname.replace('/api/v1', '');
    const llave = `${opciones.method || 'GET'} ${ruta}`;
    const definicion = todas[llave];
    if (!definicion) return json(404, { error: 'Ruta no encontrada.' });
    const { status, cuerpo } = typeof definicion === 'function' ? definicion(url, opciones) : definicion;
    return json(status, cuerpo);
  });
}

/** Renderiza con router, notificaciones y catálogos. `ruta` y `patron` permiten leer parámetros. */
export function renderizar(elemento, { ruta = '/', patron = '*' } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorNotificaciones>
        <ProveedorCatalogos>
          <Routes>
            <Route path={patron} element={elemento} />
          </Routes>
        </ProveedorCatalogos>
      </ProveedorNotificaciones>
    </MemoryRouter>,
  );
}
