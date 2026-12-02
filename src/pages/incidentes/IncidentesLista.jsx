import { useSearchParams } from 'react-router-dom';
import { ESTADOS_INCIDENTE, PRIORIDADES } from '../../api/constantes.js';
import { incidentesApi } from '../../api/servicios.js';
import config from '../../config/entorno.js';
import { useCatalogos } from '../../context/Catalogos.jsx';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import Campo from '../../components/ui/Campo.jsx';
import { Cargando, EstadoVacio } from '../../components/ui/Estados.jsx';
import Paginacion from '../../components/ui/Paginacion.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';
import TablaIncidentes from './TablaIncidentes.jsx';

const FILTROS = ['estado', 'prioridad', 'categoria_id', 'usuario_id', 'desde', 'hasta'];

export default function IncidentesLista() {
  const [parametros, setParametros] = useSearchParams();
  const { categorias, usuarios } = useCatalogos();
  const { tieneClave } = useSesion();

  const filtros = Object.fromEntries(FILTROS.map((clave) => [clave, parametros.get(clave) || '']));
  const pagina = Math.max(1, Number.parseInt(parametros.get('page'), 10) || 1);
  const rangoInvalido = filtros.desde && filtros.hasta && filtros.desde > filtros.hasta;
  const hayFiltros = FILTROS.some((clave) => filtros[clave]);

  const { datos, error, cargando, recargar } = useConsulta(
    (signal) =>
      rangoInvalido
        ? Promise.resolve({ data: [], pagination: { page: 1, total: 0, total_pages: 0 } })
        : incidentesApi.listar({ ...filtros, page: pagina, limit: config.paginaTamano }, { signal }),
    [filtros, pagina, rangoInvalido],
  );

  function cambiarFiltro(clave, valor) {
    const siguiente = new URLSearchParams(parametros);
    if (valor) siguiente.set(clave, valor);
    else siguiente.delete(clave);
    siguiente.delete('page');
    setParametros(siguiente, { replace: true });
  }

  function cambiarPagina(numero) {
    const siguiente = new URLSearchParams(parametros);
    siguiente.set('page', String(numero));
    setParametros(siguiente);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const incidentes = datos?.data ?? [];
  const paginacion = datos?.pagination;

  return (
    <>
      <EncabezadoPagina
        titulo="Incidentes"
        descripcion="Consulta, filtra y da seguimiento a los incidentes reportados."
        acciones={
          <Boton a="/incidentes/nuevo" icono="mas" disabled={!tieneClave}>
            Nuevo incidente
          </Boton>
        }
      />

      <Tarjeta compacta style={{ marginBottom: 16 }}>
        <div className="filtros">
          <Campo
            etiqueta="Estado"
            como="select"
            value={filtros.estado}
            onChange={(e) => cambiarFiltro('estado', e.target.value)}
          >
            <option value="">Todos</option>
            {ESTADOS_INCIDENTE.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </Campo>
          <Campo
            etiqueta="Prioridad"
            como="select"
            value={filtros.prioridad}
            onChange={(e) => cambiarFiltro('prioridad', e.target.value)}
          >
            <option value="">Todas</option>
            {PRIORIDADES.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </Campo>
          <Campo
            etiqueta="Categoría"
            como="select"
            value={filtros.categoria_id}
            onChange={(e) => cambiarFiltro('categoria_id', e.target.value)}
          >
            <option value="">Todas</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nombre}
              </option>
            ))}
          </Campo>
          <Campo
            etiqueta="Reportado por"
            como="select"
            value={filtros.usuario_id}
            onChange={(e) => cambiarFiltro('usuario_id', e.target.value)}
          >
            <option value="">Todos</option>
            {usuarios.map((usuario) => (
              <option key={usuario.id} value={usuario.id}>
                {usuario.nombre}
              </option>
            ))}
          </Campo>
          <Campo
            etiqueta="Desde"
            type="date"
            value={filtros.desde}
            onChange={(e) => cambiarFiltro('desde', e.target.value)}
          />
          <Campo
            etiqueta="Hasta"
            type="date"
            value={filtros.hasta}
            min={filtros.desde || undefined}
            onChange={(e) => cambiarFiltro('hasta', e.target.value)}
            error={rangoInvalido ? '“Desde” no puede ser posterior a “Hasta”.' : undefined}
          />
          {hayFiltros && (
            <Boton variante="fantasma" icono="cerrar" onClick={() => setParametros({}, { replace: true })}>
              Limpiar
            </Boton>
          )}
        </div>
      </Tarjeta>

      <AvisoError error={error} alReintentar={recargar} />

      {cargando && !datos ? (
        <Cargando texto="Cargando incidentes…" />
      ) : incidentes.length === 0 && !error ? (
        <Tarjeta>
          <EstadoVacio
            icono={hayFiltros ? 'filtro' : 'check'}
            titulo={hayFiltros ? 'Sin coincidencias' : 'No hay incidentes registrados'}
            accion={
              !hayFiltros &&
              tieneClave && (
                <Boton a="/incidentes/nuevo" icono="mas">
                  Registrar el primero
                </Boton>
              )
            }
          >
            {hayFiltros ? 'Prueba con otros filtros.' : 'Cuando se reporte un incidente aparecerá aquí.'}
          </EstadoVacio>
        </Tarjeta>
      ) : (
        incidentes.length > 0 && (
          <div style={{ opacity: cargando ? 0.6 : 1, transition: 'opacity 160ms' }}>
            <TablaIncidentes incidentes={incidentes} />
            {paginacion && (
              <Paginacion
                pagina={paginacion.page}
                totalPaginas={paginacion.total_pages}
                total={paginacion.total}
                alCambiar={cambiarPagina}
              />
            )}
          </div>
        )
      )}
    </>
  );
}
