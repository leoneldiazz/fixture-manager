import { useId, useState } from 'react';

// "Aplicar fecha a toda la jornada": fija un mismo día para todos los partidos de la fecha.
export default function RoundTools({ round, onApply }) {
  const [date, setDate] = useState('');
  const id = useId();
  return (
    <div className="round-tools">
      <label htmlFor={id} className="sr-only">Día para toda la Fecha {round}</label>
      <input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <button type="button" className="btn small" disabled={!date} onClick={() => onApply(date)}>Aplicar a toda la fecha</button>
    </div>
  );
}
