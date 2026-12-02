import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ESTADOS_ARTICULO } from '../../api/constantes.js';
import { articulosApi } from '../../api/servicios.js';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import { fechaHora } from '../../utils/formato.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import Aviso, { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import { Cargando } from '../../components/ui/Estados.jsx';
import Icono from '../../components/ui/Icono.jsx';
import Insignia, { InsigniaOpcion } from '../../components/ui/Insignia.jsx';
import { useNotificaciones } from '../../components/ui/Notificaciones.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';
import NoEncontrado from '../NoEncontrado.jsx';

const SECCIONES = [
  { campo: 'problema', titulo: 'Problema', icono: 'alerta', color: 'var(--color-peligro)' },
  { campo: 'sintomas', titulo: 'Síntomas', icono: 'buscar', color: 'var(--color-aviso)' },
  { campo: 'causa', titulo: 'Causa', icono: 'info', color: 'var(--color-info)' },
  { campo: 'solucion', titulo: 'Solución', icono: 'check', color: 'var(--color-exito)' },
];

export default function ArticuloDetalle() {
  const { id } = useParams();
  const { tieneClave } = useSesion();
  const notificar = useNotificaciones();
  const [guardando, setGuardando] = useState(null);
  const [errorCambio, setErrorCambio] = useState(null);
  const { datos, error, cargando, recargar } = useConsulta((signal) => articulosApi.obtener(id, { signal }), [id]);

  if (error?.status === 404 || error?.status === 400) return <NoEncontrado />;
  if (cargando && !datos) return <Cargando texto="Cargando artículo…" />;
  if (error && !datos) return <AvisoError error={error} alReintentar={recargar} />;

  const articulo = datos?.data;
  if (!articulo) return null;
  const usableEnRespuestas = articulo.estado === 'ACTIVO' && articulo.verificado;

  async function cambiar(cambios, accion, mensaje) {
    setGuardando(accion);
    setErrorCambio(null);
    try {
      await articulosApi.cambiarEstado(articulo.id, cambios);
      notificar.exito(mensaje);
      recargar();
    } catch (errorPeticion) {
      setErrorCambio(errorPeticion);
    } finally {
      setGuardando(null);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo={articulo.titulo}
        migas={[{ a: '/articulos', etiqueta: 'Base de conocimiento' }, { etiqueta: `#${articulo.id}` }]}
        acciones={
          <Boton variante="secundario" icono="editar" a={`/articulos/${articulo.id}/editar`} disabled={!tieneClave}>
            Editar
          </Boton>
        }
      />
      <div className="detalle">
        <div className="pila">
          {SECCIONES.map((seccion) => (
            <Tarjeta key={seccion.campo} compacta>
              <h3 className="fila" style={{ color: seccion.color }}>
                <Icono nombre={seccion.icono} tamano={18} /> {seccion.titulo}
              </h3>
              <p className="texto-preformateado" style={{ margin: 0 }}>
                {articulo[seccion.campo]}
              </p>
            </Tarjeta>
          ))}
        </div>
        <div className="pila">
          <Tarjeta titulo="Publicación" compacta>
            <dl className="datos">
              <div>
                <dt>Estado</dt>
                <dd>
                  <InsigniaOpcion lista={ESTADOS_ARTICULO} valor={articulo.estado} />
                </dd>
              </div>
              <div>
                <dt>Verificación</dt>
                <dd>
                  {articulo.verificado ? (
                    <Insignia tono="acento">Verificado</Insignia>
                  ) : (
                    <Insignia tono="aviso">Sin verificar</Insignia>
                  )}
                </dd>
              </div>
              <div>
                <dt>Creado</dt>
                <dd>{fechaHora(articulo.fecha_creacion)}</dd>
              </div>
            </dl>
            <div style={{ marginTop: 16 }}>
              <Aviso tipo={usableEnRespuestas ? 'exito' : 'info'}>
                {usableEnRespuestas
                  ? 'El asistente puede usar este artículo para responder.'
                  : 'Solo los artículos activos y verificados se usan para responder consultas.'}
              </Aviso>
            </div>
          </Tarjeta>
          <Tarjeta titulo="Acciones" compacta>
            <AvisoError error={errorCambio} />
            <div className="pila" style={{ gap: 8, marginTop: errorCambio ? 12 : 0 }}>
              <Boton
                variante={articulo.verificado ? 'secundario' : 'exito'}
                icono="escudo"
                disabled={!tieneClave || Boolean(guardando)}
                cargando={guardando === 'verificar'}
                onClick={() =>
                  cambiar(
                    { verificado: !articulo.verificado },
                    'verificar',
                    articulo.verificado ? 'Se quitó la verificación.' : 'Artículo verificado.',
                  )
                }
              >
                {articulo.verificado ? 'Quitar verificación' : 'Marcar como verificado'}
              </Boton>
              <Boton
                variante="secundario"
                icono={articulo.estado === 'ACTIVO' ? 'candado' : 'check'}
                disabled={!tieneClave || Boolean(guardando)}
                cargando={guardando === 'estado'}
                onClick={() =>
                  cambiar(
                    { estado: articulo.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO' },
                    'estado',
                    articulo.estado === 'ACTIVO' ? 'Artículo desactivado.' : 'Artículo activado.',
                  )
                }
              >
                {articulo.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
              </Boton>
            </div>
            {!tieneClave && (
              <p className="texto-tenue" style={{ margin: '12px 0 0' }}>
                Necesitas la clave de escritura para modificar el artículo.
              </p>
            )}
          </Tarjeta>
        </div>
      </div>
    </>
  );
}
