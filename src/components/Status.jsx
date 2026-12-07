// Estados de carga y error reutilizables.
export function Loading() {
  return (
    <div role="status" aria-live="polite" className="skeleton-list">
      <span className="sr-only">Cargando torneos…</span>
      <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
    </div>
  );
}

export function ErrorBox({ message }) {
  return (
    <div role="alert" className="alert">
      <strong>No se pudo cargar la información.</strong> {message} Revisá tu conexión y recargá la página.
    </div>
  );
}
