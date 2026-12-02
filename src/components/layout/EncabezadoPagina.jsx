import { useEffect } from 'react';
import { Link } from 'react-router-dom';

/** Título de la página (también actualiza document.title), migas y acciones. */
export default function EncabezadoPagina({ titulo, descripcion, migas = [], acciones }) {
  useEffect(() => {
    document.title = `${titulo} · Sistema de Incidentes`;
  }, [titulo]);

  return (
    <div className="encabezado-pagina">
      <div>
        {migas.length > 0 && (
          <nav className="migas" aria-label="Ruta de navegación">
            {migas.map((miga, indice) => (
              <span key={miga.a || miga.etiqueta}>
                {indice > 0 && <span aria-hidden="true">/ </span>}
                {miga.a ? <Link to={miga.a}>{miga.etiqueta}</Link> : miga.etiqueta}
              </span>
            ))}
          </nav>
        )}
        <h1>{titulo}</h1>
        {descripcion && <p>{descripcion}</p>}
      </div>
      {acciones && <div className="encabezado-pagina__acciones">{acciones}</div>}
    </div>
  );
}
