import { describe, expect, it } from 'vitest';
import { esConvencional } from './validar-commits.js';

describe('esConvencional', () => {
  it('acepta mensajes con tipo y alcance', () => {
    expect(esConvencional('feat(incidentes): listar incidentes')).toBe(true);
    expect(esConvencional('fix: corregir paginación')).toBe(true);
    expect(esConvencional('chore(merge): integrar feature/panel en dev')).toBe(true);
  });

  it('rechaza mensajes sin formato', () => {
    expect(esConvencional('cambios varios')).toBe(false);
    expect(esConvencional('Feat: algo')).toBe(false);
    expect(esConvencional('feat:sin espacio')).toBe(false);
  });
});
