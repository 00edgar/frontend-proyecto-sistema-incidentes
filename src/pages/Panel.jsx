import { Link } from 'react-router-dom';
import { ESTADOS_INCIDENTE } from '../api/constantes.js';
import { articulosApi, incidentesApi } from '../api/servicios.js';
import useConsulta from '../hooks/useConsulta.js';
import useSesion from '../hooks/useSesion.js';
import EncabezadoPagina from '../components/layout/EncabezadoPagina.jsx';
import { AvisoError } from '../components/ui/Aviso.jsx';
import Boton from '../components/ui/Boton.jsx';
import { Cargando, EstadoVacio } from '../components/ui/Estados.jsx';
import Icono from '../components/ui/Icono.jsx';
import Tarjeta from '../components/ui/Tarjeta.jsx';
import TablaIncidentes from './incidentes/TablaIncidentes.jsx';

const COLORES = {
  ABIERTO: 'var(--color-info)',
  EN_PROGRESO: 'var(--color-aviso)',
  RESUELTO: 'var(--color-exito)',
  CERRADO: 'var(--color-neutro)',
};

/** Usa la paginación del backend (limit=1) para contar sin descargar todos los registros. */
async function contar(filtros, signal) {
  const { pagination } = await incidentesApi.listar({ ...filtros, limit: 1 }, { signal });
  return pagination.total;
}

async function cargarResumen(signal) {
  const [recientes, porEstado, criticosAbiertos, criticosEnProgreso, articulos] = await Promise.all([
    incidentesApi.listar({ limit: 5 }, { signal }),
    Promise.all(ESTADOS_INCIDENTE.map((estado) => contar({ estado: estado.valor }, signal))),
    contar({ prioridad: 'CRITICA', estado: 'ABIERTO' }, signal),
    contar({ prioridad: 'CRITICA', estado: 'EN_PROGRESO' }, signal),
    articulosApi.listar({}, { signal }),
  ]);
  const listaArticulos = articulos.data;
  return {
    recientes: recientes.data,
    total: recientes.pagination.total,
    porEstado: Object.fromEntries(ESTADOS_INCIDENTE.map((estado, i) => [estado.valor, porEstado[i]])),
    criticos: criticosAbiertos + criticosEnProgreso,
    articulos: {
      total: listaArticulos.length,
      utilizables: listaArticulos.filter((a) => a.estado === 'ACTIVO' && a.verificado).length,
      porVerificar: listaArticulos.filter((a) => a.estado === 'ACTIVO' && !a.verificado).length,
    },
  };
}

function Metrica({ icono, tono, valor, etiqueta, a }) {
  const contenido = (
    <div className="metrica">
      <div className={`metrica__icono tono-${tono}`}>
        <Icono nombre={icono} />
      </div>
      <div>
        <div className="metrica__valor">{valor}</div>
        <div className="metrica__etiqueta">{etiqueta}</div>
      </div>
    </div>
  );
  return a ? (
    <Link to={a} className="tarjeta tarjeta--compacta tarjeta--enlace">
      {contenido}
    </Link>
  ) : (
    <div className="tarjeta tarjeta--compacta">{contenido}</div>
  );
}

function Distribucion({ porEstado, total }) {
  if (!total) return <p className="texto-suave">Sin datos todavía.</p>;
  return (
    <>
      <div
        style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', background: 'var(--borde)' }}
        role="img"
        aria-label={ESTADOS_INCIDENTE.map((e) => `${e.etiqueta}: ${porEstado[e.valor]}`).join(', ')}
      >
        {ESTADOS_INCIDENTE.map((estado) => (
          <div
            key={estado.valor}
            style={{ width: `${(porEstado[estado.valor] / total) * 100}%`, background: COLORES[estado.valor] }}
          />
        ))}
      </div>
      <ul className="datos" style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>
        {ESTADOS_INCIDENTE.map((estado) => (
          <li key={estado.valor} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Link to={`/incidentes?estado=${estado.valor}`} className="fila" style={{ color: 'var(--texto)' }}>
              <span className="punto" style={{ background: COLORES[estado.valor] }} />
              {estado.etiqueta}
            </Link>
            <strong>
              {porEstado[estado.valor]}{' '}
              <span className="texto-tenue">({Math.round((porEstado[estado.valor] / total) * 100)}%)</span>
            </strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Panel() {
  const { tieneClave } = useSesion();
  const { datos, error, cargando, recargar } = useConsulta(cargarResumen);

  return (
    <>
      <EncabezadoPagina
        titulo="Panel"
        descripcion="Resumen del estado de los incidentes y de la base de conocimiento."
        acciones={
          <>
            <Boton variante="secundario" icono="actualizar" onClick={recargar} cargando={cargando && !!datos}>
              Actualizar
            </Boton>
            <Boton a="/incidentes/nuevo" icono="mas" disabled={!tieneClave}>
              Nuevo incidente
            </Boton>
          </>
        }
      />

      <AvisoError error={error} alReintentar={recargar} />

      {cargando && !datos ? (
        <Cargando texto="Preparando el resumen…" />
      ) : (
        datos && (
          <div className="pila">
            <div className="rejilla rejilla--metricas">
              <Metrica
                icono="incidente"
                tono="info"
                valor={datos.total}
                etiqueta="Incidentes totales"
                a="/incidentes"
              />
              <Metrica
                icono="alerta"
                tono="info"
                valor={datos.porEstado.ABIERTO}
                etiqueta="Abiertos"
                a="/incidentes?estado=ABIERTO"
              />
              <Metrica
                icono="reloj"
                tono="aviso"
                valor={datos.porEstado.EN_PROGRESO}
                etiqueta="En progreso"
                a="/incidentes?estado=EN_PROGRESO"
              />
              <Metrica
                icono="check"
                tono="exito"
                valor={datos.porEstado.RESUELTO}
                etiqueta="Resueltos"
                a="/incidentes?estado=RESUELTO"
              />
              <Metrica
                icono="alerta"
                tono="peligro"
                valor={datos.criticos}
                etiqueta="Críticos sin resolver"
                a="/incidentes?prioridad=CRITICA"
              />
            </div>

            <div className="detalle">
              <Tarjeta titulo="Incidentes recientes" acciones={<Link to="/incidentes">Ver todos</Link>}>
                {datos.recientes.length ? (
                  <TablaIncidentes incidentes={datos.recientes} compacta />
                ) : (
                  <EstadoVacio icono="check" titulo="Todo en calma">
                    No hay incidentes registrados.
                  </EstadoVacio>
                )}
              </Tarjeta>
              <div className="pila">
                <Tarjeta titulo="Distribución por estado" compacta>
                  <Distribucion porEstado={datos.porEstado} total={datos.total} />
                </Tarjeta>
                <Tarjeta titulo="Base de conocimiento" compacta acciones={<Link to="/articulos">Abrir</Link>}>
                  <dl className="datos">
                    <div>
                      <dt>Artículos</dt>
                      <dd>{datos.articulos.total}</dd>
                    </div>
                    <div>
                      <dt>Disponibles para el asistente</dt>
                      <dd style={{ color: 'var(--color-exito)' }}>{datos.articulos.utilizables}</dd>
                    </div>
                    <div>
                      <dt>
                        <Link to="/articulos?estado=ACTIVO&verificado=false">Activos por verificar</Link>
                      </dt>
                      <dd style={{ color: 'var(--color-aviso)' }}>{datos.articulos.porVerificar}</dd>
                    </div>
                  </dl>
                </Tarjeta>
              </div>
            </div>
          </div>
        )
      )}
    </>
  );
}
