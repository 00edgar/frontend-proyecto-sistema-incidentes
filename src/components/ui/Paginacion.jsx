import Boton from './Boton.jsx';

export default function Paginacion({ pagina, totalPaginas, total, alCambiar }) {
  if (!total) return null;
  return (
    <nav className="paginacion" aria-label="Paginación">
      <span>
        {total} {total === 1 ? 'registro' : 'registros'} · Página {pagina} de {Math.max(totalPaginas, 1)}
      </span>
      <div className="fila">
        <Boton
          variante="secundario"
          tamano="pequeno"
          icono="flecha_izq"
          disabled={pagina <= 1}
          onClick={() => alCambiar(pagina - 1)}
        >
          Anterior
        </Boton>
        <Boton
          variante="secundario"
          tamano="pequeno"
          disabled={pagina >= totalPaginas}
          onClick={() => alCambiar(pagina + 1)}
        >
          Siguiente
        </Boton>
      </div>
    </nav>
  );
}
