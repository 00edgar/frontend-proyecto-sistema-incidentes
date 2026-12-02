import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { guardarClave } from '../../api/sesion.js';
import { renderizar, simularApi } from '../../test/utilidades.jsx';
import ConsultasIncidente from './ConsultasIncidente.jsx';

const HISTORIAL = [
  {
    id: 4,
    incidente_id: 12,
    pregunta: '¿Cómo restablezco la VPN?',
    fecha_consulta: '2026-10-19T09:00:00.000Z',
    estado: 'RESPONDIDA',
    respuestas: [
      {
        id: 7,
        respuesta: 'Actualiza el perfil VPN y reinicia el servicio.',
        fecha_respuesta: '2026-10-19T09:00:05.000Z',
        calificaciones: [{ id: 1, puntuacion: 4, comentario: 'Funcionó', creado_en: '2026-10-19T10:00:00.000Z' }],
      },
    ],
  },
];

describe('ConsultasIncidente', () => {
  it('muestra preguntas, respuestas y calificaciones', async () => {
    simularApi({ 'GET /incidentes/12/consultas-ia': { status: 200, cuerpo: { data: HISTORIAL } } });
    renderizar(<ConsultasIncidente incidenteId={12} />);
    expect(await screen.findByText('¿Cómo restablezco la VPN?')).toBeInTheDocument();
    expect(screen.getByText('Actualiza el perfil VPN y reinicia el servicio.')).toBeInTheDocument();
    expect(screen.getByText(/“Funcionó”/)).toBeInTheDocument();
  });

  it('envía una pregunta nueva', async () => {
    guardarClave('clave-de-prueba-123456');
    let cuerpo;
    simularApi({
      'GET /incidentes/12/consultas-ia': { status: 200, cuerpo: { data: [] } },
      'POST /incidentes/12/consultas-ia': (url, opciones) => {
        cuerpo = JSON.parse(opciones.body);
        return { status: 201, cuerpo: { data: { id: 9, estado: 'PENDIENTE' } } };
      },
    });
    renderizar(<ConsultasIncidente incidenteId={12} />);
    await screen.findByText('Aún no hay preguntas');
    await userEvent.type(screen.getByLabelText(/nueva pregunta/i), '  ¿Qué hago?  ');
    await userEvent.click(screen.getByRole('button', { name: /enviar pregunta/i }));
    await waitFor(() => expect(cuerpo).toEqual({ pregunta: '¿Qué hago?' }));
  });

  it('califica una respuesta', async () => {
    guardarClave('clave-de-prueba-123456');
    let cuerpo;
    simularApi({
      'GET /incidentes/12/consultas-ia': { status: 200, cuerpo: { data: HISTORIAL } },
      'POST /consultas-ia/4/calificaciones': (url, opciones) => {
        cuerpo = JSON.parse(opciones.body);
        return { status: 201, cuerpo: { data: { id: 2 } } };
      },
    });
    renderizar(<ConsultasIncidente incidenteId={12} />);
    await userEvent.click(await screen.findByRole('button', { name: /^calificar$/i }));
    await userEvent.click(screen.getByRole('radio', { name: '5 estrellas' }));
    await userEvent.click(screen.getByRole('button', { name: /guardar calificación/i }));
    await waitFor(() => expect(cuerpo).toEqual({ respuesta_id: 7, puntuacion: 5, comentario: null }));
  });
});
