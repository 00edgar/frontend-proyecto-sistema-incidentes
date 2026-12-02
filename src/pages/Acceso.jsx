import { useState } from 'react';
import { borrarClave, guardarClave, LONGITUD_MINIMA_CLAVE } from '../api/sesion.js';
import EncabezadoPagina from '../components/layout/EncabezadoPagina.jsx';
import Aviso from '../components/ui/Aviso.jsx';
import Boton from '../components/ui/Boton.jsx';
import Campo from '../components/ui/Campo.jsx';
import Icono from '../components/ui/Icono.jsx';
import { useNotificaciones } from '../components/ui/Notificaciones.jsx';
import Tarjeta from '../components/ui/Tarjeta.jsx';
import useSesion from '../hooks/useSesion.js';

export default function Acceso() {
  const { tieneClave } = useSesion();
  const notificar = useNotificaciones();
  const [clave, setClave] = useState('');
  const [mostrar, setMostrar] = useState(false);
  const [error, setError] = useState('');

  function enviar(evento) {
    evento.preventDefault();
    try {
      guardarClave(clave);
      setClave('');
      setError('');
      notificar.exito('Clave guardada. Ya puedes registrar y editar información.');
    } catch (errorClave) {
      setError(errorClave.message);
    }
  }

  function cerrarSesion() {
    borrarClave();
    notificar.info('Se eliminó la clave. La aplicación quedó en modo de solo lectura.');
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Acceso"
        descripcion="Configura la clave que habilita el registro y la edición de información."
      />
      <div className="rejilla rejilla--dos">
        <Tarjeta titulo="Clave de escritura">
          {tieneClave ? (
            <div className="pila">
              <Aviso tipo="exito" titulo="Edición habilitada">
                La clave está guardada en esta pestaña del navegador. Se borrará al cerrarla.
              </Aviso>
              <div className="fila">
                <Boton variante="secundario" icono="candado" onClick={cerrarSesion}>
                  Quitar clave
                </Boton>
              </div>
            </div>
          ) : (
            <form className="formulario" onSubmit={enviar} noValidate>
              <Aviso tipo="info">
                Sin clave puedes consultar todo, pero no registrar ni modificar. Pide la clave al administrador del
                backend (variable <code>API_KEY</code>).
              </Aviso>
              <Campo
                etiqueta="Clave de acceso"
                type={mostrar ? 'text' : 'password'}
                autoComplete="off"
                value={clave}
                onChange={(evento) => setClave(evento.target.value)}
                error={error}
                ayuda={`Mínimo ${LONGITUD_MINIMA_CLAVE} caracteres.`}
                obligatorio
              />
              <label className="interruptor">
                <input type="checkbox" checked={mostrar} onChange={(evento) => setMostrar(evento.target.checked)} />
                Mostrar clave
              </label>
              <div className="formulario__acciones">
                <Boton type="submit" icono="llave">
                  Guardar clave
                </Boton>
              </div>
            </form>
          )}
        </Tarjeta>

        <Tarjeta titulo="¿Cómo funciona?">
          <ul className="pila" style={{ paddingLeft: 0, listStyle: 'none', margin: 0 }}>
            <li className="fila" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Icono nombre="libro" />
              <span>Las consultas (listados y detalles) son públicas y no necesitan clave.</span>
            </li>
            <li className="fila" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Icono nombre="editar" />
              <span>
                Registrar incidentes, cambiar estados, crear artículos y calificar respuestas envían la clave en el
                encabezado <code>x-api-key</code>.
              </span>
            </li>
            <li className="fila" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Icono nombre="escudo" />
              <span>
                La clave no se guarda en el código ni en el servidor web: vive solo en esta sesión del navegador. Si el
                backend responde 401, revisa que sea correcta.
              </span>
            </li>
          </ul>
        </Tarjeta>
      </div>
    </>
  );
}
