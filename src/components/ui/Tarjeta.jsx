export default function Tarjeta({ titulo, acciones, compacta = false, className = '', children, ...resto }) {
  return (
    <section className={`tarjeta${compacta ? ' tarjeta--compacta' : ''} ${className}`.trim()} {...resto}>
      {(titulo || acciones) && (
        <div className="tarjeta__titulo">
          {titulo && <h2>{titulo}</h2>}
          {acciones && <div className="fila">{acciones}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
