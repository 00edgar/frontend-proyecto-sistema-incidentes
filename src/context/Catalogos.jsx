import { createContext, useContext, useMemo } from 'react';
import { catalogosApi } from '../api/servicios.js';
import useConsulta from '../hooks/useConsulta.js';

const ContextoCatalogos = createContext(null);

/** Carga una sola vez las categorías y los usuarios que usan filtros, formularios y tablas. */
export function ProveedorCatalogos({ children }) {
  const { datos, error, cargando, recargar } = useConsulta(async (signal) => {
    const [categorias, usuarios] = await Promise.all([
      catalogosApi.categorias({ signal }),
      catalogosApi.usuarios({ signal }),
    ]);
    return { categorias: categorias.data, usuarios: usuarios.data };
  });

  const valor = useMemo(() => {
    const categorias = datos?.categorias ?? [];
    const usuarios = datos?.usuarios ?? [];
    const porId = (lista) => new Map(lista.map((item) => [String(item.id), item]));
    const mapaCategorias = porId(categorias);
    const mapaUsuarios = porId(usuarios);
    return {
      categorias,
      usuarios,
      error,
      cargando,
      recargar,
      categoria: (id) => mapaCategorias.get(String(id)),
      usuario: (id) => mapaUsuarios.get(String(id)),
    };
  }, [datos, error, cargando, recargar]);

  return <ContextoCatalogos.Provider value={valor}>{children}</ContextoCatalogos.Provider>;
}

export function useCatalogos() {
  const contexto = useContext(ContextoCatalogos);
  if (!contexto) throw new Error('useCatalogos debe usarse dentro de ProveedorCatalogos.');
  return contexto;
}
