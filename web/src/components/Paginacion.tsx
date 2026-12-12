import type { PaginationMeta } from '../api/types';

interface Props {
  meta: PaginationMeta;
  onPagina: (page: number) => void;
}

/** Controles de paginación a partir del `meta` de la API. */
export function Paginacion({ meta, onPagina }: Props) {
  const { page, totalPages, totalItems } = meta;
  return (
    <nav className="paginacion" aria-label="Paginación">
      <button type="button" className="boton boton-secundario" disabled={page <= 1} onClick={() => onPagina(page - 1)}>
        Anterior
      </button>
      <span>
        Página {page} de {Math.max(totalPages, 1)} · {totalItems} registros
      </span>
      <button
        type="button"
        className="boton boton-secundario"
        disabled={page >= totalPages}
        onClick={() => onPagina(page + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}
