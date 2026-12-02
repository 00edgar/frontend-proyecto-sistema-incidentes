import { buscarOpcion } from '../../api/constantes.js';

export default function Insignia({ tono = 'neutro', sinPunto = false, children }) {
  return <span className={`insignia tono-${tono}${sinPunto ? ' insignia--sin-punto' : ''}`}>{children}</span>;
}

/** Insignia a partir de una lista de constantes (estados, prioridades, ...). */
export function InsigniaOpcion({ lista, valor }) {
  const opcion = buscarOpcion(lista, valor);
  return <Insignia tono={opcion.tono}>{opcion.etiqueta}</Insignia>;
}
