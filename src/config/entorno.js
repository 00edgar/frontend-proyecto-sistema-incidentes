const ENTORNOS = ['development', 'test', 'staging', 'production'];

function enteroEnRango(valor, predeterminado, minimo, maximo) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero >= minimo && numero <= maximo ? numero : predeterminado;
}

/** Quita la barra final para poder concatenar rutas como `${base}/incidentes`. */
function sinBarraFinal(texto) {
  return texto.replace(/\/+$/, '');
}

/**
 * Lee y normaliza las variables VITE_ del entorno actual. Se exporta la función
 * para poder probarla con valores propios.
 */
export function leerEntorno(variables = import.meta.env) {
  const entorno = ENTORNOS.includes(variables.VITE_ENTORNO) ? variables.VITE_ENTORNO : variables.MODE || 'development';
  return Object.freeze({
    entorno,
    esProduccion: entorno === 'production',
    apiBaseUrl: sinBarraFinal(variables.VITE_API_BASE_URL || '/api/v1'),
    apiDocsUrl: variables.VITE_API_DOCS_URL || '/api-docs',
    apiTimeoutMs: enteroEnRango(variables.VITE_API_TIMEOUT_MS, 15000, 1000, 120000),
    paginaTamano: enteroEnRango(variables.VITE_PAGINA_TAMANO, 10, 1, 100),
  });
}

const config = leerEntorno();

export default config;
