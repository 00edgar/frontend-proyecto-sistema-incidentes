import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { guardarClave } from '../../api/sesion.js';
import { renderizar, simularApi } from '../../test/utilidades.jsx';
import IncidentesLista from './IncidentesLista.jsx';
import IncidenteNuevo from './IncidenteNuevo.jsx';
import { validarIncidente } from './validaciones.js';
import IncidenteDetalle from './IncidenteDetalle.jsx';

const INCIDENTE = {
  id: 12,
  titulo: 'No conecta la VPN',
  descripcion: 'La conexión expira al iniciar sesión.',
  categoria_id: 1,
  prioridad: 'ALTA',
  estado: 'ABIERTO',
  fecha_creacion: '2026-10-19T08:20:04.000Z',
  fecha_resolucion: null,
  usuario_id: 2,
};

describe('IncidentesLista', () => {
  it('muestra incidentes con nombres de categoría y usuario', async () => {
    simularApi({
      'GET /incidentes': {
        status: 200,
        cuerpo: { data: [INCIDENTE], pagination: { page: 1, limit: 10, total: 1, total_pages: 1 } },
      },
    });
    renderizar(<IncidentesLista />);
    expect(await screen.findByRole('link', { name: 'No conecta la VPN' })).toHaveAttribute('href', '/incidentes/12');
    expect(await screen.findByRole('cell', { name: 'Sofía Ramírez' })).toBeInTheDocument();
    expect(screen.getByText('1 registro · Página 1 de 1')).toBeInTheDocument();
  });

  it('envía los filtros de la URL al backend', async () => {
    const fetchMock = simularApi({
      'GET /incidentes': {
        status: 200,
        cuerpo: { data: [], pagination: { page: 1, limit: 10, total: 0, total_pages: 0 } },
      },
    });
    renderizar(<IncidentesLista />, { ruta: '/incidentes?estado=RESUELTO&prioridad=ALTA' });
    expect(await screen.findByText('Sin coincidencias')).toBeInTheDocument();
    const url = fetchMock.mock.calls.map(([u]) => u).find((u) => u.startsWith('/api/v1/incidentes'));
    expect(url).toContain('estado=RESUELTO');
    expect(url).toContain('prioridad=ALTA');
    expect(url).toContain('limit=10');
  });
});

describe('IncidenteNuevo', () => {
  it('valida igual que el backend', () => {
    expect(validarIncidente({ titulo: ' ', descripcion: '', categoria_id: '', usuario_id: '' })).toEqual({
      titulo: 'Escribe un título.',
      descripcion: 'Describe qué está pasando.',
      categoria_id: 'Elige una categoría.',
      usuario_id: 'Indica quién reporta.',
    });
    expect(
      validarIncidente({ titulo: 'a'.repeat(181), descripcion: 'x', categoria_id: '1', usuario_id: '1' }),
    ).toHaveProperty('titulo');
  });

  it('registra el incidente con la clave', async () => {
    guardarClave('clave-de-prueba-123456');
    let cuerpo;
    simularApi({
      'POST /incidentes': (url, opciones) => {
        cuerpo = JSON.parse(opciones.body);
        return { status: 201, cuerpo: { data: { ...INCIDENTE, id: 30 } } };
      },
    });
    renderizar(<IncidenteNuevo />);
    await screen.findByRole('option', { name: /Sofía Ramírez/ });
    await userEvent.type(screen.getByLabelText(/título/i), 'No conecta la VPN');
    await userEvent.type(screen.getByLabelText(/descripción/i), 'Expira la conexión');
    await userEvent.selectOptions(screen.getByLabelText(/categoría/i), '1');
    await userEvent.selectOptions(screen.getByLabelText(/reportado por/i), '2');
    await userEvent.click(screen.getByRole('button', { name: /registrar incidente/i }));
    await waitFor(() =>
      expect(cuerpo).toEqual({
        titulo: 'No conecta la VPN',
        descripcion: 'Expira la conexión',
        categoria_id: 1,
        usuario_id: 2,
        prioridad: 'MEDIA',
      }),
    );
  });
});

describe('IncidenteDetalle', () => {
  it('cambia el estado al siguiente paso', async () => {
    guardarClave('clave-de-prueba-123456');
    simularApi({
      'GET /incidentes/12': { status: 200, cuerpo: { data: INCIDENTE } },
      'GET /incidentes/12/consultas-ia': { status: 200, cuerpo: { data: [] } },
      'PATCH /incidentes/12/estado': { status: 200, cuerpo: { data: { ...INCIDENTE, estado: 'EN_PROGRESO' } } },
    });
    renderizar(<IncidenteDetalle />, { ruta: '/incidentes/12', patron: '/incidentes/:id' });
    await userEvent.click(await screen.findByRole('button', { name: /comenzar atención/i }));
    expect(await screen.findByRole('button', { name: /marcar como resuelto/i })).toBeInTheDocument();
  });

  it('deshabilita los cambios sin clave', async () => {
    simularApi({ 'GET /incidentes/12': { status: 200, cuerpo: { data: INCIDENTE } } });
    renderizar(<IncidenteDetalle />, { ruta: '/incidentes/12', patron: '/incidentes/:id' });
    expect(await screen.findByRole('button', { name: /comenzar atención/i })).toBeDisabled();
  });
});
