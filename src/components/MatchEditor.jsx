import TeamSelect from './TeamSelect.jsx';
import ConflictNote from './ConflictNote.jsx';

// Edición de un partido: cruce, fecha del torneo, día y hora. Cada cambio se guarda al instante.
export default function MatchEditor({ match, result, teamsByZone, rounds, nextRound, conflicts, onChange, onDelete }) {
  const changeRound = (v) => onChange({ round: v === 'new' ? nextRound : Number(v) });
  return (
    <li className="match editing">
      <div className="match-meta">
        <span className="badge live">Editando</span>
        {result && <span className="badge final">Resultado {result.h} - {result.a}</span>}
        <button type="button" className="btn small ghost danger-text push" onClick={onDelete}>Eliminar partido</button>
      </div>
      <div className="edit-grid">
        <TeamSelect label="Local" value={match.home} onChange={(home) => onChange({ home })} teamsByZone={teamsByZone} disabledValue={match.away} />
        <TeamSelect label="Visitante" value={match.away} onChange={(away) => onChange({ away })} teamsByZone={teamsByZone} disabledValue={match.home} />
        <label className="fld">
          <span>Fecha del torneo</span>
          <select value={match.round} onChange={(e) => changeRound(e.target.value)}>
            {rounds.map((r) => <option key={r} value={r}>Fecha {r}</option>)}
            <option value="new">Nueva fecha ({nextRound})</option>
          </select>
        </label>
        <label className="fld">
          <span>Día</span>
          <input type="date" value={match.date} onChange={(e) => onChange({ date: e.target.value })} />
        </label>
        <label className="fld">
          <span>Hora</span>
          <input type="time" value={match.time} onChange={(e) => onChange({ time: e.target.value })} />
        </label>
      </div>
      <ConflictNote teams={conflicts} round={match.round} />
    </li>
  );
}
