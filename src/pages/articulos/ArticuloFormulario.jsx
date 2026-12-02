import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ESTADOS_ARTICULO, LIMITES } from '../../api/constantes.js';
import { articulosApi } from '../../api/servicios.js';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import EncabezadoPagina from '../../components/layout/EncabezadoPagina.jsx';
import Aviso, { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import Campo from '../../components/ui/Campo.jsx';
import { Cargando } from '../../components/ui/Estados.jsx';
import { useNotificaciones } from '../../components/ui/Notificaciones.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';
import NoEncontrado from '../NoEncontrado.jsx';
import { CAMPOS_TEXTO, validarArticulo } from './validaciones.js';

const VACIO = { titulo: '', problema: '', sintomas: '', causa: '', solucion: '', estado: 'ACTIVO', verificado: false };

function Formulario({ inicial, id }) {
  const navegar = useNavigate();
  const notificar = useNotificaciones();
  const { tieneClave } = useSesion();
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const editando = Boolean(id);

  const cambiar = (campo) => (evento) =>
    setDatos((actual) => ({
      ...actual,
      [campo]: evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value,
    }));

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validarArticulo(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    const cuerpo = {
      titulo: datos.titulo.trim(),
      ...Object.fromEntries(CAMPOS_TEXTO.map(({ campo }) => [campo, datos[campo].trim()])),
      estado: datos.estado,
      verificado: datos.verificado,
    };
    setEnviando(true);
    setErrorApi(null);
    try {
      const { data } = editando ? await articulosApi.reemplazar(id, cuerpo) : await articulosApi.crear(cuerpo);
      notificar.exito(editando ? 'Artículo actualizado.' : 'Artículo creado.');
      navegar(`/articulos/${data.id}`);
    } catch (error) {
      setErrorApi(error);
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      {!tieneClave && (
        <Aviso tipo="aviso" titulo="Modo de solo lectura">
          Configura la clave en <Link to="/acceso">Acceso</Link> para guardar el artículo.
        </Aviso>
      )}
      <AvisoError error={errorApi} />
      <Campo
        etiqueta="Título"
        value={datos.titulo}
        onChange={cambiar('titulo')}
        maximo={LIMITES.tituloArticulo}
        error={errores.titulo}
        placeholder="Ej. [Redes] Error de timeout al conectar a la VPN"
        ayuda="Puedes iniciar con la categoría entre corchetes."
        obligatorio
      />
      {CAMPOS_TEXTO.map(({ campo, etiqueta, ayuda }) => (
        <Campo
          key={campo}
          etiqueta={etiqueta}
          como="textarea"
          rows={campo === 'solucion' ? 6 : 3}
          value={datos[campo]}
          onChange={cambiar(campo)}
          error={errores[campo]}
          ayuda={ayuda}
          obligatorio
        />
      ))}
      <div className="formulario__fila">
        <Campo etiqueta="Estado" como="select" value={datos.estado} onChange={cambiar('estado')}>
          {ESTADOS_ARTICULO.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </Campo>
        <div className="campo" style={{ justifyContent: 'flex-end' }}>
          <label className="interruptor">
            <input type="checkbox" checked={datos.verificado} onChange={cambiar('verificado')} />
            Contenido verificado por soporte
          </label>
        </div>
      </div>
      <div className="formulario__acciones">
        <Boton variante="secundario" a={editando ? `/articulos/${id}` : '/articulos'}>
          Cancelar
        </Boton>
        <Boton type="submit" icono="check" cargando={enviando} disabled={!tieneClave}>
          {editando ? 'Guardar cambios' : 'Crear artículo'}
        </Boton>
      </div>
    </form>
  );
}

/** Crea (/articulos/nuevo) o reemplaza (/articulos/:id/editar) un artículo. */
export default function ArticuloFormulario() {
  const { id } = useParams();
  const { datos, error, cargando, recargar } = useConsulta(
    (signal) => (id ? articulosApi.obtener(id, { signal }) : Promise.resolve(null)),
    [id],
  );

  if (id && (error?.status === 404 || error?.status === 400)) return <NoEncontrado />;

  const titulo = id ? 'Editar artículo' : 'Nuevo artículo';
  const migas = [
    { a: '/articulos', etiqueta: 'Base de conocimiento' },
    ...(id ? [{ a: `/articulos/${id}`, etiqueta: `#${id}` }] : []),
    { etiqueta: id ? 'Editar' : 'Nuevo' },
  ];

  let contenido;
  if (id && cargando && !datos) contenido = <Cargando texto="Cargando artículo…" />;
  else if (id && error) contenido = <AvisoError error={error} alReintentar={recargar} />;
  else {
    const articulo = datos?.data;
    const inicial = articulo
      ? {
          titulo: articulo.titulo,
          problema: articulo.problema,
          sintomas: articulo.sintomas,
          causa: articulo.causa,
          solucion: articulo.solucion,
          estado: articulo.estado,
          verificado: articulo.verificado,
        }
      : VACIO;
    contenido = <Formulario key={id || 'nuevo'} inicial={inicial} id={id} />;
  }

  return (
    <>
      <EncabezadoPagina titulo={titulo} migas={migas} />
      <Tarjeta style={{ maxWidth: 860 }}>{contenido}</Tarjeta>
    </>
  );
}
