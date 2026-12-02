import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ESTADOS_ARTICULO } from '../../api/constantes.js';
import { articulosApi } from '../../api/servicios.js';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import { soloFecha } from '../../utils/formato.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import Campo from '../../components/ui/Campo.jsx';
import { Cargando, EstadoVacio } from '../../components/ui/Estados.jsx';
import Icono from '../../components/ui/Icono.jsx';
import Insignia, { InsigniaOpcion } from '../../components/ui/Insignia.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';

/** Quita acentos y pasa a minúsculas para buscar sin importar la escritura. */
const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export default function ArticulosLista() {
  const [parametros, setParametros] = useSearchParams();
  const { tieneClave } = useSesion();
  const estado = parametros.get('estado') || '';
  const verificado = parametros.get('verificado') || '';
  const busqueda = parametros.get('q') || '';

  const { datos, error, cargando, recargar } = useConsulta(
    (signal) => articulosApi.listar({ estado, verificado }, { signal }),
    [estado, verificado],
  );

  const articulos = useMemo(() => {
    const lista = datos?.data ?? [];
    const termino = normalizar(busqueda.trim());
    if (!termino) return lista;
    return lista.filter((articulo) =>
      normalizar([articulo.titulo, articulo.problema, articulo.sintomas, articulo.solucion].join(' ')).includes(
        termino,
      ),
    );
  }, [datos, busqueda]);

  function cambiar(clave, valor) {
    const siguiente = new URLSearchParams(parametros);
    if (valor) siguiente.set(clave, valor);
    else siguiente.delete(clave);
    setParametros(siguiente, { replace: true });
  }

  const hayFiltros = Boolean(estado || verificado || busqueda);

  return (
    <>
      <EncabezadoPagina
        titulo="Base de conocimiento"
        descripcion="Artículos técnicos con problemas frecuentes y su solución."
        acciones={
          <Boton a="/articulos/nuevo" icono="mas" disabled={!tieneClave}>
            Nuevo artículo
          </Boton>
        }
      />

      <Tarjeta compacta style={{ marginBottom: 16 }}>
        <div className="filtros">
          <Campo
            etiqueta="Buscar"
            type="search"
            value={busqueda}
            placeholder="VPN, impresora, contraseña…"
            onChange={(evento) => cambiar('q', evento.target.value)}
          />
          <Campo
            etiqueta="Estado"
            como="select"
            value={estado}
            onChange={(evento) => cambiar('estado', evento.target.value)}
          >
            <option value="">Todos</option>
            {ESTADOS_ARTICULO.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </Campo>
          <Campo
            etiqueta="Verificación"
            como="select"
            value={verificado}
            onChange={(evento) => cambiar('verificado', evento.target.value)}
          >
            <option value="">Todos</option>
            <option value="true">Verificados</option>
            <option value="false">Sin verificar</option>
          </Campo>
          {hayFiltros && (
            <Boton variante="fantasma" icono="cerrar" onClick={() => setParametros({}, { replace: true })}>
              Limpiar
            </Boton>
          )}
        </div>
      </Tarjeta>

      <AvisoError error={error} alReintentar={recargar} />

      {cargando && !datos ? (
        <Cargando texto="Cargando artículos…" />
      ) : articulos.length === 0 ? (
        !error && (
          <Tarjeta>
            <EstadoVacio icono="libro" titulo={hayFiltros ? 'Sin coincidencias' : 'Aún no hay artículos'}>
              {hayFiltros ? 'Prueba con otras palabras o filtros.' : 'Documenta la primera solución conocida.'}
            </EstadoVacio>
          </Tarjeta>
        )
      ) : (
        <div className="rejilla rejilla--tarjetas" style={{ opacity: cargando ? 0.6 : 1 }}>
          {articulos.map((articulo) => (
            <Link key={articulo.id} to={`/articulos/${articulo.id}`} className="tarjeta tarjeta--enlace">
              <div className="fila" style={{ marginBottom: 10 }}>
                <InsigniaOpcion lista={ESTADOS_ARTICULO} valor={articulo.estado} />
                {articulo.verificado ? (
                  <Insignia tono="acento">Verificado</Insignia>
                ) : (
                  <Insignia tono="aviso">Sin verificar</Insignia>
                )}
              </div>
              <h3>{articulo.titulo}</h3>
              <p
                className="texto-suave"
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {articulo.problema}
              </p>
              <span className="texto-tenue fila">
                <Icono nombre="calendario" tamano={14} /> {soloFecha(articulo.fecha_creacion)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
