import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { guardarClave } from '../../api/sesion.js';
import { renderizar, simularApi } from '../../test/utilidades.jsx';
import ArticulosLista from './ArticulosLista.jsx';
import ArticuloDetalle from './ArticuloDetalle.jsx';
import ArticuloFormulario from './ArticuloFormulario.jsx';
import { validarArticulo } from './validaciones.js';

const ARTICULO = {
  id: 2,
  titulo: 'Error de timeout al conectar a la VPN corporativa',
  problema: 'El cliente VPN no completa la conexión remota.',
  sintomas: 'Queda en Conectando.',
  causa: 'Certificado vencido.',
  solucion: '1. Actualizar perfil VPN.',
  fecha_creacion: '2026-10-01T09:00:00.000Z',
  estado: 'ACTIVO',
  verificado: true,
};

const OTRO = { ...ARTICULO, id: 3, titulo: 'Impresora sin conexión', problema: 'No imprime', verificado: false };

describe('ArticulosLista', () => {
  it('filtra en el cliente sin importar acentos ni mayúsculas', async () => {
    simularApi({ 'GET /articulos': { status: 200, cuerpo: { data: [ARTICULO, OTRO] } } });
    renderizar(<ArticulosLista />, { ruta: '/articulos?q=IMPRESORA%20sin%20conexion' });
    expect(await screen.findByText('Impresora sin conexión')).toBeInTheDocument();
    expect(screen.queryByText(ARTICULO.titulo)).not.toBeInTheDocument();
  });

  it('envía estado y verificado al backend', async () => {
    const fetchMock = simularApi({ 'GET /articulos': { status: 200, cuerpo: { data: [] } } });
    renderizar(<ArticulosLista />, { ruta: '/articulos?estado=ACTIVO&verificado=true' });
    expect(await screen.findByText('Sin coincidencias')).toBeInTheDocument();
    const url = fetchMock.mock.calls.map(([u]) => u).find((u) => u.startsWith('/api/v1/articulos'));
    expect(url).toBe('/api/v1/articulos?estado=ACTIVO&verificado=true');
  });
});

describe('ArticuloDetalle', () => {
  it('cambia solo la verificación', async () => {
    guardarClave('clave-de-prueba-123456');
    let cuerpo;
    simularApi({
      'GET /articulos/2': { status: 200, cuerpo: { data: ARTICULO } },
      'PATCH /articulos/2/estado': (url, opciones) => {
        cuerpo = JSON.parse(opciones.body);
        return { status: 200, cuerpo: { data: { ...ARTICULO, verificado: false } } };
      },
    });
    renderizar(<ArticuloDetalle />, { ruta: '/articulos/2', patron: '/articulos/:id' });
    await userEvent.click(await screen.findByRole('button', { name: /quitar verificación/i }));
    await waitFor(() => expect(cuerpo).toEqual({ verificado: false }));
  });
});

describe('ArticuloFormulario', () => {
  it('valida campos obligatorios', () => {
    const errores = validarArticulo({ titulo: '', problema: '', sintomas: 'x', causa: 'x', solucion: '' });
    expect(Object.keys(errores)).toEqual(['titulo', 'problema', 'solucion']);
  });

  it('reemplaza un artículo existente con PUT', async () => {
    guardarClave('clave-de-prueba-123456');
    let peticion;
    simularApi({
      'GET /articulos/2': { status: 200, cuerpo: { data: ARTICULO } },
      'PUT /articulos/2': (url, opciones) => {
        peticion = JSON.parse(opciones.body);
        return { status: 200, cuerpo: { data: ARTICULO } };
      },
    });
    renderizar(<ArticuloFormulario />, { ruta: '/articulos/2/editar', patron: '/articulos/:id/editar' });
    const titulo = await screen.findByDisplayValue(ARTICULO.titulo);
    await userEvent.clear(titulo);
    await userEvent.type(titulo, 'VPN: timeout');
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));
    await waitFor(() =>
      expect(peticion).toEqual({
        titulo: 'VPN: timeout',
        problema: ARTICULO.problema,
        sintomas: ARTICULO.sintomas,
        causa: ARTICULO.causa,
        solucion: ARTICULO.solucion,
        estado: 'ACTIVO',
        verificado: true,
      }),
    );
  });
});
