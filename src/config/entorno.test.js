import { describe, expect, it } from 'vitest';
import { leerEntorno } from './entorno.js';

describe('leerEntorno', () => {
  it('usa valores predeterminados seguros', () => {
    const config = leerEntorno({ MODE: 'development' });
    expect(config).toMatchObject({
      entorno: 'development',
      esProduccion: false,
      apiBaseUrl: '/api/v1',
      apiDocsUrl: '/api-docs',
      apiTimeoutMs: 15000,
      paginaTamano: 10,
    });
  });

  it('normaliza la URL base y respeta el entorno declarado', () => {
    const config = leerEntorno({
      VITE_ENTORNO: 'production',
      VITE_API_BASE_URL: 'https://api.ejemplo.com/api/v1/',
      VITE_PAGINA_TAMANO: '25',
    });
    expect(config.esProduccion).toBe(true);
    expect(config.apiBaseUrl).toBe('https://api.ejemplo.com/api/v1');
    expect(config.paginaTamano).toBe(25);
  });

  it('ignora valores fuera de rango', () => {
    const config = leerEntorno({ VITE_PAGINA_TAMANO: '500', VITE_API_TIMEOUT_MS: 'abc' });
    expect(config.paginaTamano).toBe(10);
    expect(config.apiTimeoutMs).toBe(15000);
  });
});
