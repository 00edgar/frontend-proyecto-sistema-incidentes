import { Link } from 'react-router-dom';
import { ESTADOS_INCIDENTE, PRIORIDADES } from '../../api/constantes.js';
import { useCatalogos } from '../../context/Catalogos.jsx';
import { InsigniaOpcion } from '../../components/ui/Insignia.jsx';
import { fechaHora, tiempoRelativo } from '../../utils/formato.js';

/** Tabla de incidentes. `compacta` oculta columnas secundarias (se usa en el panel). */
export default function TablaIncidentes({ incidentes, compacta = false }) {
  const { categoria, usuario } = useCatalogos();

  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Incidente</th>
            <th scope="col">Prioridad</th>
            <th scope="col">Estado</th>
            {!compacta && <th scope="col">Reportado por</th>}
            <th scope="col">Creado</th>
          </tr>
        </thead>
        <tbody>
          {incidentes.map((incidente) => (
            <tr key={incidente.id}>
              <td className="texto-tenue">{incidente.id}</td>
              <td>
                <Link to={`/incidentes/${incidente.id}`} className="tabla__titulo">
                  {incidente.titulo}
                </Link>
                <div className="texto-tenue">{categoria(incidente.categoria_id)?.nombre ?? '—'}</div>
              </td>
              <td>
                <InsigniaOpcion lista={PRIORIDADES} valor={incidente.prioridad} />
              </td>
              <td>
                <InsigniaOpcion lista={ESTADOS_INCIDENTE} valor={incidente.estado} />
              </td>
              {!compacta && <td>{usuario(incidente.usuario_id)?.nombre ?? `Usuario ${incidente.usuario_id}`}</td>}
              <td title={fechaHora(incidente.fecha_creacion)} style={{ whiteSpace: 'nowrap' }}>
                {tiempoRelativo(incidente.fecha_creacion)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
