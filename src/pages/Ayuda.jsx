import config from '../config/entorno.js';
import EncabezadoPagina from '../components/layout/EncabezadoPagina.jsx';
import Icono from '../components/ui/Icono.jsx';
import { InsigniaOpcion } from '../components/ui/Insignia.jsx';
import Tarjeta from '../components/ui/Tarjeta.jsx';
import { ESTADOS_CONSULTA, ESTADOS_INCIDENTE, PRIORIDADES } from '../api/constantes.js';

export default function Ayuda() {
  return (
    <>
      <EncabezadoPagina titulo="Ayuda" descripcion="Guía rápida del sistema y datos de conexión." />
      <div className="rejilla rejilla--dos">
        <Tarjeta titulo="Ciclo de un incidente">
          <ol className="pila" style={{ margin: 0, paddingLeft: 20 }}>
            <li>
              Se registra como <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor="ABIERTO" /> con una prioridad.
            </li>
            <li>
              Al atenderlo pasa a <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor="EN_PROGRESO" />.
            </li>
            <li>
              Cuando se soluciona se marca <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor="RESUELTO" /> y se guarda la
              fecha de resolución.
            </li>
            <li>
              Finalmente se <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor="CERRADO" />. Si se reabre, la fecha de
              resolución se limpia.
            </li>
          </ol>
        </Tarjeta>

        <Tarjeta titulo="Prioridades">
          <dl className="datos">
            {PRIORIDADES.map((prioridad) => (
              <div key={prioridad.valor}>
                <dt>
                  <InsigniaOpcion lista={PRIORIDADES} valor={prioridad.valor} />
                </dt>
                <dd className="texto-suave" style={{ fontWeight: 400 }}>
                  {
                    {
                      BAJA: 'Sin impacto en la operación.',
                      MEDIA: 'Afecta a una persona; hay alternativa.',
                      ALTA: 'Afecta a un área o bloquea el trabajo.',
                      CRITICA: 'Detiene un servicio para toda la empresa.',
                    }[prioridad.valor]
                  }
                </dd>
              </div>
            ))}
          </dl>
        </Tarjeta>

        <Tarjeta titulo="Consultas al asistente">
          <p>
            Desde el detalle de un incidente puedes registrar preguntas para el asistente de la base de conocimiento.
            Las preguntas quedan en estado <InsigniaOpcion lista={ESTADOS_CONSULTA} valor="PENDIENTE" /> hasta que el
            flujo de respuestas las procese; después puedes calificar cada respuesta de 1 a 5.
          </p>
          <p className="texto-suave">
            Solo los artículos activos y verificados de la base de conocimiento se usan para generar respuestas.
          </p>
        </Tarjeta>

        <Tarjeta titulo="Conexión">
          <dl className="datos">
            <div>
              <dt>Entorno</dt>
              <dd>{config.entorno}</dd>
            </div>
            <div>
              <dt>URL de la API</dt>
              <dd>
                <code>{config.apiBaseUrl}</code>
              </dd>
            </div>
            <div>
              <dt>Tiempo límite</dt>
              <dd>{config.apiTimeoutMs / 1000} s</dd>
            </div>
            <div>
              <dt>Documentación</dt>
              <dd>
                <a href={config.apiDocsUrl} target="_blank" rel="noreferrer" className="fila">
                  Swagger <Icono nombre="externo" tamano={14} />
                </a>
              </dd>
            </div>
          </dl>
        </Tarjeta>
      </div>
    </>
  );
}
