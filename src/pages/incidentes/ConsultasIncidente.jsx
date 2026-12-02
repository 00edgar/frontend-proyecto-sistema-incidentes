import { useState } from 'react';
import { ESTADOS_CONSULTA, LIMITES } from '../../api/constantes.js';
import { consultasApi } from '../../api/servicios.js';
import useConsulta from '../../hooks/useConsulta.js';
import useSesion from '../../hooks/useSesion.js';
import { bytesUtf8, fechaHora, tiempoRelativo } from '../../utils/formato.js';
import { AvisoError } from '../../components/ui/Aviso.jsx';
import Boton from '../../components/ui/Boton.jsx';
import Campo from '../../components/ui/Campo.jsx';
import { Cargando, EstadoVacio } from '../../components/ui/Estados.jsx';
import Estrellas from '../../components/ui/Estrellas.jsx';
import Icono from '../../components/ui/Icono.jsx';
import { InsigniaOpcion } from '../../components/ui/Insignia.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useNotificaciones } from '../../components/ui/Notificaciones.jsx';
import Tarjeta from '../../components/ui/Tarjeta.jsx';

function promedio(calificaciones) {
  if (!calificaciones.length) return 0;
  return calificaciones.reduce((suma, c) => suma + c.puntuacion, 0) / calificaciones.length;
}

function FormularioPregunta({ incidenteId, alCrear }) {
  const { tieneClave } = useSesion();
  const notificar = useNotificaciones();
  const [pregunta, setPregunta] = useState('');
  const [error, setError] = useState('');
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    const texto = pregunta.trim();
    if (!texto) return setError('Escribe tu pregunta.');
    if (bytesUtf8(texto) > LIMITES.bytesTexto) return setError('La pregunta es demasiado larga.');
    setError('');
    setErrorApi(null);
    setEnviando(true);
    try {
      await consultasApi.crear(incidenteId, texto);
      setPregunta('');
      notificar.exito('Pregunta registrada. Quedó pendiente de respuesta.');
      alCrear();
    } catch (errorEnvio) {
      setErrorApi(errorEnvio);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <AvisoError error={errorApi} />
      <Campo
        etiqueta="Nueva pregunta"
        como="textarea"
        rows={3}
        value={pregunta}
        onChange={(evento) => setPregunta(evento.target.value)}
        error={error}
        placeholder="Ej. ¿Cómo restablezco el perfil de la VPN?"
        disabled={!tieneClave}
        ayuda={
          tieneClave
            ? 'La respuesta se basa en los artículos activos y verificados.'
            : 'Necesitas la clave de escritura para preguntar.'
        }
      />
      <div className="formulario__acciones">
        <Boton type="submit" icono="enviar" cargando={enviando} disabled={!tieneClave}>
          Enviar pregunta
        </Boton>
      </div>
    </form>
  );
}

function ModalCalificar({ consulta, respuesta, alCerrar, alGuardar }) {
  const notificar = useNotificaciones();
  const [puntuacion, setPuntuacion] = useState(0);
  const [comentario, setComentario] = useState('');
  const [error, setError] = useState('');
  const [errorApi, setErrorApi] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (!puntuacion) return setError('Elige de 1 a 5 estrellas.');
    setError('');
    setErrorApi(null);
    setEnviando(true);
    try {
      await consultasApi.calificar(consulta.id, {
        respuesta_id: respuesta.id,
        puntuacion,
        comentario: comentario.trim() || null,
      });
      notificar.exito('¡Gracias! Tu calificación se guardó.');
      alGuardar();
    } catch (errorEnvio) {
      setErrorApi(errorEnvio);
      setEnviando(false);
    }
  }

  return (
    <Modal abierto titulo="Calificar respuesta" alCerrar={alCerrar}>
      <form className="formulario" onSubmit={enviar} noValidate>
        <AvisoError error={errorApi} />
        <div className="campo">
          <span className="campo__etiqueta">¿Qué tan útil fue la respuesta?</span>
          <Estrellas valor={puntuacion} alCambiar={setPuntuacion} tamano={28} />
          {error && (
            <span className="campo__error" role="alert">
              {error}
            </span>
          )}
        </div>
        <Campo
          etiqueta="Comentario (opcional)"
          como="textarea"
          rows={3}
          value={comentario}
          onChange={(evento) => setComentario(evento.target.value)}
          maximo={LIMITES.comentario}
        />
        <div className="formulario__acciones">
          <Boton variante="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton type="submit" icono="estrella" cargando={enviando}>
            Guardar calificación
          </Boton>
        </div>
      </form>
    </Modal>
  );
}

function Respuesta({ consulta, respuesta, alCalificar }) {
  const { tieneClave } = useSesion();
  const media = promedio(respuesta.calificaciones);

  return (
    <div
      style={{
        marginTop: 12,
        padding: 16,
        borderRadius: 12,
        background: 'var(--color-acento-suave)',
        borderLeft: '4px solid var(--color-acento)',
      }}
    >
      <div className="fila fila--entre" style={{ marginBottom: 8 }}>
        <strong className="fila" style={{ color: 'var(--color-acento)' }}>
          <Icono nombre="chat" tamano={16} /> Respuesta
        </strong>
        <span className="texto-tenue" title={fechaHora(respuesta.fecha_respuesta)}>
          {tiempoRelativo(respuesta.fecha_respuesta)}
        </span>
      </div>
      <p className="texto-preformateado">{respuesta.respuesta}</p>
      <div className="fila fila--entre">
        <span className="fila texto-suave">
          {respuesta.calificaciones.length > 0 ? (
            <>
              <Estrellas valor={Math.round(media)} tamano={16} />
              {media.toFixed(1)} · {respuesta.calificaciones.length}{' '}
              {respuesta.calificaciones.length === 1 ? 'calificación' : 'calificaciones'}
            </>
          ) : (
            'Sin calificaciones'
          )}
        </span>
        <Boton
          variante="secundario"
          tamano="pequeno"
          icono="estrella"
          disabled={!tieneClave}
          onClick={() => alCalificar(consulta, respuesta)}
        >
          Calificar
        </Boton>
      </div>
      {respuesta.calificaciones.some((c) => c.comentario) && (
        <ul style={{ margin: '12px 0 0', paddingLeft: 18 }}>
          {respuesta.calificaciones
            .filter((c) => c.comentario)
            .map((c) => (
              <li key={c.id} className="texto-suave">
                “{c.comentario}” <span className="texto-tenue">({c.puntuacion}/5)</span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

/** Historial de preguntas al asistente de un incidente, con respuestas y calificaciones. */
export default function ConsultasIncidente({ incidenteId }) {
  const [calificando, setCalificando] = useState(null);
  const { datos, error, cargando, recargar } = useConsulta(
    (signal) => consultasApi.historial(incidenteId, { signal }),
    [incidenteId],
  );
  const consultas = datos?.data ?? [];
  const pendientes = consultas.some((consulta) => consulta.estado === 'PENDIENTE');

  return (
    <Tarjeta
      titulo="Consultas al asistente"
      acciones={
        <Boton
          variante="fantasma"
          tamano="pequeno"
          icono="actualizar"
          onClick={recargar}
          cargando={cargando && !!datos}
        >
          Actualizar
        </Boton>
      }
    >
      <div className="pila">
        <FormularioPregunta incidenteId={incidenteId} alCrear={recargar} />
        <AvisoError error={error} alReintentar={recargar} />
        {cargando && !datos ? (
          <Cargando texto="Cargando historial…" />
        ) : consultas.length === 0 ? (
          !error && (
            <EstadoVacio icono="chat" titulo="Aún no hay preguntas">
              Pregunta al asistente cómo resolver este incidente.
            </EstadoVacio>
          )
        ) : (
          <>
            {pendientes && (
              <p className="texto-tenue fila" style={{ margin: 0 }}>
                <Icono nombre="reloj" tamano={16} /> Hay preguntas en espera. Usa “Actualizar” para ver nuevas
                respuestas.
              </p>
            )}
            {consultas.map((consulta) => (
              <article key={consulta.id} style={{ paddingTop: 16, borderTop: '1px solid var(--borde)' }}>
                <div className="fila fila--entre">
                  <InsigniaOpcion lista={ESTADOS_CONSULTA} valor={consulta.estado} />
                  <span className="texto-tenue" title={fechaHora(consulta.fecha_consulta)}>
                    {tiempoRelativo(consulta.fecha_consulta)}
                  </span>
                </div>
                <p className="texto-preformateado" style={{ margin: '8px 0 0', fontWeight: 700 }}>
                  {consulta.pregunta}
                </p>
                {consulta.respuestas.map((respuesta) => (
                  <Respuesta
                    key={respuesta.id}
                    consulta={consulta}
                    respuesta={respuesta}
                    alCalificar={(c, r) => setCalificando({ consulta: c, respuesta: r })}
                  />
                ))}
                {consulta.respuestas.length === 0 && consulta.estado === 'SIN_RESULTADOS' && (
                  <p className="texto-suave" style={{ margin: '8px 0 0' }}>
                    No se encontraron artículos suficientes para responder.
                  </p>
                )}
              </article>
            ))}
          </>
        )}
      </div>
      {calificando && (
        <ModalCalificar
          {...calificando}
          alCerrar={() => setCalificando(null)}
          alGuardar={() => {
            setCalificando(null);
            recargar();
          }}
        />
      )}
    </Tarjeta>
  );
}
