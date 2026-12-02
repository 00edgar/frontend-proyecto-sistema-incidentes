import { beforeEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Acceso from './Acceso.jsx';
import { renderizar, simularApi } from '../test/utilidades.jsx';
import { obtenerClave } from '../api/sesion.js';

describe('Acceso', () => {
  beforeEach(() => simularApi());

  it('rechaza claves cortas', async () => {
    renderizar(<Acceso />);
    await userEvent.type(screen.getByLabelText(/clave de acceso/i), 'corta');
    await userEvent.click(screen.getByRole('button', { name: /guardar clave/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/al menos 16/);
    expect(obtenerClave()).toBe('');
  });

  it('guarda y quita la clave', async () => {
    renderizar(<Acceso />);
    await userEvent.type(screen.getByLabelText(/clave de acceso/i), 'una-clave-suficientemente-larga');
    await userEvent.click(screen.getByRole('button', { name: /guardar clave/i }));
    expect(obtenerClave()).toBe('una-clave-suficientemente-larga');
    expect(await screen.findByText('Edición habilitada')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /quitar clave/i }));
    expect(obtenerClave()).toBe('');
  });
});
