import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LIMITES, PRIORIDADES } from '../../api/constantes.js';
import { incidentesApi } from '../../api/servicios.js';
import { useCatalogos } from '../../context/Catalogos.jsx';
import useSesion from '../../hooks/useSesion.js';
import { validarIncidente } from './validaciones.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import Aviso, { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import Campo from '../../components/ui/Campo.jsx';
import { useNotificaciones } from '../../components/ui/Notificaciones.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';

const INICIAL = { titulo: '', descripcion: '', categoria_id: '', usuario_id: '', prioridad: 'MEDIA' };

export default function IncidenteNuevo() {
  const navegar = useNavigate();
  const notificar = useNotificaciones();
  const { categorias, usuarios, error: errorCatalogos, recargar } = useCatalogos();
  const { tieneClave } = useSesion();
  const [datos, setDatos] = useState(INICIAL);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (evento) => setDatos((actual) => ({ ...actual, [campo]: evento.target.value }));

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validarIncidente(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    setEnviando(true);
    setErrorApi(null);
    try {
      const { data } = await incidentesApi.crear({
        titulo: datos.titulo.trim(),
        descripcion: datos.descripcion.trim(),
        categoria_id: Number(datos.categoria_id),
        usuario_id: Number(datos.usuario_id),
        prioridad: datos.prioridad,
      });
      notificar.exito(`Incidente #${data.id} registrado.`);
      navegar(`/incidentes/${data.id}`);
    } catch (error) {
      setErrorApi(error);
      setEnviando(false);
    }
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Nuevo incidente"
        descripcion="Describe el problema con el mayor detalle posible."
        migas={[{ a: '/incidentes', etiqueta: 'Incidentes' }, { etiqueta: 'Nuevo' }]}
      />
      <Tarjeta style={{ maxWidth: 820 }}>
        <form className="formulario" onSubmit={enviar} noValidate>
          {!tieneClave && (
            <Aviso tipo="aviso" titulo="Modo de solo lectura">
              Configura la clave en <Link to="/acceso">Acceso</Link> para poder registrar el incidente.
            </Aviso>
          )}
          <AvisoError error={errorCatalogos} alReintentar={recargar} />
          <AvisoError error={errorApi} />

          <Campo
            etiqueta="Título"
            value={datos.titulo}
            onChange={cambiar('titulo')}
            maximo={LIMITES.tituloIncidente}
            error={errores.titulo}
            placeholder="Ej. No conecta la VPN desde casa"
            obligatorio
            autoFocus
          />
          <Campo
            etiqueta="Descripción"
            como="textarea"
            rows={6}
            value={datos.descripcion}
            onChange={cambiar('descripcion')}
            error={errores.descripcion}
            ayuda="Incluye qué intentabas hacer, mensajes de error y desde cuándo ocurre."
            obligatorio
          />
          <div className="formulario__fila">
            <Campo
              etiqueta="Categoría"
              como="select"
              value={datos.categoria_id}
              onChange={cambiar('categoria_id')}
              error={errores.categoria_id}
              obligatorio
            >
              <option value="">Selecciona…</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </Campo>
            <Campo
              etiqueta="Reportado por"
              como="select"
              value={datos.usuario_id}
              onChange={cambiar('usuario_id')}
              error={errores.usuario_id}
              obligatorio
            >
              <option value="">Selecciona…</option>
              {usuarios.map((usuario) => (
                <option key={usuario.id} value={usuario.id}>
                  {usuario.nombre} · {usuario.area}
                </option>
              ))}
            </Campo>
            <Campo etiqueta="Prioridad" como="select" value={datos.prioridad} onChange={cambiar('prioridad')}>
              {PRIORIDADES.map((prioridad) => (
                <option key={prioridad.valor} value={prioridad.valor}>
                  {prioridad.etiqueta}
                </option>
              ))}
            </Campo>
          </div>
          <div className="formulario__acciones">
            <Boton variante="secundario" a="/incidentes">
              Cancelar
            </Boton>
            <Boton type="submit" icono="check" cargando={enviando} disabled={!tieneClave}>
              Registrar incidente
            </Boton>
          </div>
        </form>
      </Tarjeta>
    </>
  );
}
