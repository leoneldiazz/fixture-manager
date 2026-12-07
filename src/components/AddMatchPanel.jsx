import { useState } from 'react';
import TeamSelect from './TeamSelect.jsx';

// Agrega un partido suelto (recuperado, interzonal o armado desde cero) a una fecha existente o nueva.
export default function AddMatchPanel({ tournament, zone, rounds, onAdd }) {
  const list = tournament.teams[zone] ?? [];
  const [round, setRound] = useState(rounds[0] ?? 'new');
  const [home, setHome] = useState(list[0] ?? '');
  const [away, setAway] = useState(list[1] ?? '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const nextRound = tournament.nextRound();

  const submit = (e) => {
    e.preventDefault();
    if (!home || !away || home === away) {
      setError('Elegí dos equipos distintos.');
      return;
    }
    setError('');
    onAdd({ zone, round: round === 'new' ? nextRound : Number(round), home, away, date, time });
    setDate('');
    setTime('');
  };

  return (
    <details className="add-panel">
      <summary>Agregar partido</summary>
      <form onSubmit={submit} noValidate>
        <div className="edit-grid">
          <TeamSelect label="Local" value={home} onChange={setHome} teamsByZone={tournament.teams} disabledValue={away} />
          <TeamSelect label="Visitante" value={away} onChange={setAway} teamsByZone={tournament.teams} disabledValue={home} />
          <label className="fld">
            <span>Fecha del torneo</span>
            <select value={round} onChange={(e) => setRound(e.target.value)}>
              {rounds.map((r) => <option key={r} value={r}>Fecha {r}</option>)}
              <option value="new">Nueva fecha ({nextRound})</option>
            </select>
          </label>
          <label className="fld"><span>Día</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="fld"><span>Hora</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <button type="submit" className="btn small">Agregar a {zone}</button>
      </form>
    </details>
  );
}
