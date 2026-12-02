import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderizar, simularApi } from '../test/utilidades.jsx';
import Panel from './Panel.jsx';

const TOTALES = { ABIERTO: 3, EN_PROGRESO: 2, RESUELTO: 4, CERRADO: 1 };

describe('Panel', () => {
  it('resume incidentes por estado y artículos disponibles', async () => {
    simularApi({
      'GET /incidentes': (url) => {
        const query = new URL(url, 'http://localhost').searchParams;
        const estado = query.get('estado');
        let total = 10;
        if (query.get('prioridad') === 'CRITICA') total = 1;
        else if (estado) total = TOTALES[estado];
        return { status: 200, cuerpo: { data: [], pagination: { page: 1, limit: 1, total, total_pages: total } } };
      },
      'GET /articulos': {
        status: 200,
        cuerpo: {
          data: [
            { id: 1, estado: 'ACTIVO', verificado: true },
            { id: 2, estado: 'ACTIVO', verificado: false },
            { id: 3, estado: 'INACTIVO', verificado: true },
          ],
        },
      },
    });
    renderizar(<Panel />);
    expect(await screen.findByText('Incidentes totales')).toBeInTheDocument();
    expect(screen.getByText('Críticos sin resolver').previousSibling).toHaveTextContent('2');
    expect(screen.getByText('Disponibles para el asistente').nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Activos por verificar').closest('div')).toHaveTextContent('1');
  });
});
