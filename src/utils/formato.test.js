import { describe, expect, it } from 'vitest';
import { bytesUtf8, duracion, fechaHora, tiempoRelativo } from './formato.js';

describe('formato', () => {
  it('muestra guion para fechas vacías o inválidas', () => {
    expect(fechaHora(null)).toBe('—');
    expect(fechaHora('no-es-fecha')).toBe('—');
  });

  it('calcula duraciones legibles', () => {
    expect(duracion('2026-10-01T08:00:00Z', '2026-10-01T08:45:00Z')).toBe('45 min');
    expect(duracion('2026-10-01T08:00:00Z', '2026-10-01T11:30:00Z')).toBe('3 h 30 min');
    expect(duracion('2026-10-01T08:00:00Z', '2026-10-03T12:00:00Z')).toBe('2 d 4 h');
  });

  it('expresa tiempos relativos', () => {
    const ahora = Date.parse('2026-10-02T12:00:00Z');
    expect(tiempoRelativo('2026-10-02T09:00:00Z', ahora)).toBe('hace 3 horas');
    expect(tiempoRelativo('2026-10-02T12:00:10Z', ahora)).toBe('justo ahora');
  });

  it('cuenta bytes UTF-8', () => {
    expect(bytesUtf8('año')).toBe(4);
  });
});
