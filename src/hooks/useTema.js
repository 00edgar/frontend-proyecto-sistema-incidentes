import { useCallback, useEffect, useState } from 'react';

const CLAVE = 'sistema-incidentes:tema';

function temaInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    // Sin almacenamiento se usa la preferencia del sistema.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

/** Tema claro u oscuro; se recuerda en el navegador. */
export default function useTema() {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    try {
      localStorage.setItem(CLAVE, tema);
    } catch {
      // Preferencia solo para esta visita.
    }
  }, [tema]);

  const alternar = useCallback(() => setTema((actual) => (actual === 'oscuro' ? 'claro' : 'oscuro')), []);
  return { tema, alternar };
}
