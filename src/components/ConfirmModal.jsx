import { useEffect, useId, useRef } from 'react';

// Modal de confirmación accesible basado en <dialog> (Esc cierra, foco atrapado por el navegador).
export default function ConfirmModal({ open, title, message, confirmLabel = 'Eliminar', onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId(); // id único: puede haber varios modales en la misma página

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
    >
      <h2 id={titleId}>{title}</h2>
      <p>{message}</p>
      <div className="modal-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button>
        <button type="button" className="btn danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
