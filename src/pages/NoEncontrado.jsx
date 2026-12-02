import EncabezadoPagina from '../components/layout/EncabezadoPagina.jsx';
import Boton from '../components/ui/Boton.jsx';
import { EstadoVacio } from '../components/ui/Estados.jsx';
import Tarjeta from '../components/ui/Tarjeta.jsx';

export default function NoEncontrado() {
  return (
    <>
      <EncabezadoPagina titulo="Página no encontrada" />
      <Tarjeta>
        <EstadoVacio icono="buscar" titulo="No encontramos lo que buscas" accion={<Boton a="/">Volver al panel</Boton>}>
          La dirección no existe o el registro fue movido.
        </EstadoVacio>
      </Tarjeta>
    </>
  );
}
