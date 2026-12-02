import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ESTADOS_INCIDENTE, PRIORIDADES } from '../../api/constantes.js';
import { incidentesApi } from '../../api/servicios.js';
import { useCatalogos } from '../../context/Catalogos.jsx';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import { duracion, fechaHora } from '../../utils/formato.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import { Cargando } from '../../components/ui/Estados.jsx';
import { InsigniaOpcion } from '../../components/ui/Insignia.jsx';
import { useNotificaciones } from '../../components/ui/Notificaciones.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';
import NoEncontrado from '../NoEncontrado.jsx';
import ConsultasIncidente from './ConsultasIncidente.jsx';

/** Siguiente paso sugerido según el estado actual. */
const SIGUIENTE = {
  ABIERTO: { estado: 'EN_PROGRESO', texto: 'Comenzar atención', icono: 'reloj', variante: 'primario' },
  EN_PROGRESO: { estado: 'RESUELTO', texto: 'Marcar como resuelto', icono: 'check', variante: 'exito' },
  RESUELTO: { estado: 'CERRADO', texto: 'Cerrar incidente', icono: 'candado', variante: 'primario' },
  CERRADO: { estado: 'ABIERTO', texto: 'Reabrir', icono: 'actualizar', variante: 'secundario' },
};

export default function IncidenteDetalle() {
  const { id } = useParams();
  const { categoria, usuario } = useCatalogos();
  const { tieneClave } = useSesion();
  const notificar = useNotificaciones();
  const [guardando, setGuardando] = useState(null);
  const [errorEstado, setErrorEstado] = useState(null);
  const { datos, error, cargando, recargar } = useConsulta((signal) => incidentesApi.obtener(id, { signal }), [id]);
  const [actualizado, setActualizado] = useState(null);

  if (error?.status === 404 || error?.status === 400) return <NoEncontrado />;
  if (cargando && !datos) return <Cargando texto="Cargando incidente…" />;
  if (error && !datos) return <AvisoError error={error} alReintentar={recargar} />;

  const incidente = actualizado?.id === Number(id) ? actualizado : datos?.data;
  if (!incidente) return null;

  const persona = usuario(incidente.usuario_id);
  const siguiente = SIGUIENTE[incidente.estado];

  async function cambiarEstado(estado) {
    setGuardando(estado);
    setErrorEstado(null);
    try {
      const { data } = await incidentesApi.cambiarEstado(incidente.id, estado);
      setActualizado(data);
      recargar();
      notificar.exito(`Estado actualizado a “${ESTADOS_INCIDENTE.find((e) => e.valor === estado)?.etiqueta}”.`);
    } catch (errorCambio) {
      setErrorEstado(errorCambio);
    } finally {
      setGuardando(null);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo={incidente.titulo}
        migas={[{ a: '/incidentes', etiqueta: 'Incidentes' }, { etiqueta: `#${incidente.id}` }]}
        acciones={
          siguiente && (
            <Boton
              variante={siguiente.variante}
              icono={siguiente.icono}
              disabled={!tieneClave || Boolean(guardando)}
              cargando={guardando === siguiente.estado}
              onClick={() => cambiarEstado(siguiente.estado)}
              title={tieneClave ? undefined : 'Configura la clave en Acceso para cambiar el estado'}
            >
              {siguiente.texto}
            </Boton>
          )
        }
      />

      <div className="detalle">
        <div className="pila">
          <Tarjeta titulo="Descripción">
            <p className="texto-preformateado" style={{ margin: 0 }}>
              {incidente.descripcion}
            </p>
          </Tarjeta>
          <ConsultasIncidente incidenteId={incidente.id} />
        </div>

        <div className="pila">
          <Tarjeta titulo="Resumen" compacta>
            <dl className="datos">
              <div>
                <dt>Estado</dt>
                <dd>
                  <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor={incidente.estado} />
                </dd>
              </div>
              <div>
                <dt>Prioridad</dt>
                <dd>
                  <InsigniaOpcion lista={PRIORIDADES} valor={incidente.prioridad} />
                </dd>
              </div>
              <div>
                <dt>Categoría</dt>
                <dd>{categoria(incidente.categoria_id)?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt>Reportado por</dt>
                <dd>
                  {persona?.nombre ?? `Usuario ${incidente.usuario_id}`}
                  {persona && <div className="texto-tenue">{persona.area}</div>}
                </dd>
              </div>
              <div>
                <dt>Creado</dt>
                <dd>{fechaHora(incidente.fecha_creacion)}</dd>
              </div>
              <div>
                <dt>Resuelto</dt>
                <dd>{fechaHora(incidente.fecha_resolucion)}</dd>
              </div>
              {incidente.fecha_resolucion && (
                <div>
                  <dt>Tiempo de resolución</dt>
                  <dd>{duracion(incidente.fecha_creacion, incidente.fecha_resolucion)}</dd>
                </div>
              )}
            </dl>
          </Tarjeta>

          <Tarjeta titulo="Cambiar estado" compacta>
            <AvisoError error={errorEstado} />
            <div className="pila" style={{ gap: 8, marginTop: errorEstado ? 12 : 0 }}>
              {ESTADOS_INCIDENTE.map((opcion) => (
                <Boton
                  key={opcion.valor}
                  variante={opcion.valor === incidente.estado ? 'suave' : 'secundario'}
                  disabled={!tieneClave || opcion.valor === incidente.estado || Boolean(guardando)}
                  cargando={guardando === opcion.valor}
                  onClick={() => cambiarEstado(opcion.valor)}
                  aria-pressed={opcion.valor === incidente.estado}
                >
                  {opcion.etiqueta}
                </Boton>
              ))}
            </div>
            {!tieneClave && (
              <p className="texto-tenue" style={{ margin: '12px 0 0' }}>
                Necesitas la clave de escritura para cambiar el estado.
              </p>
            )}
          </Tarjeta>
        </div>
      </div>
    </>
  );
}
