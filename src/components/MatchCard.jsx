import { useState } from 'react';
import CrestButton from './CrestButton.jsx';
import ConflictNote from './ConflictNote.jsx';

const isScore = (v) => /^\d{1,2}$/.test(v);

function Side({ team, crests, onCrest }) {
  return (
    <div className="side">
      <CrestButton team={team} src={crests[team]} onChange={onCrest} />
      <span className="side-name">{team}</span>
    </div>
  );
}

// Tarjeta tipo marcador: cruce, estado, y carga/edición de resultado.
// El padre usa key con el resultado guardado, así el borrador se reinicia al guardar.
export default function MatchCard({ match, result, crests, conflicts = [], onCrest, onSave, onClear }) {
  const [home, setHome] = useState(result ? String(result.h) : '');
  const [away, setAway] = useState(result ? String(result.a) : '');
  const [error, setError] = useState('');
  const done = Boolean(result);
  const dirty = !done || home !== String(result.h) || away !== String(result.a);

  const submit = (e) => {
    e.preventDefault();
    if (!isScore(home) || !isScore(away)) {
      setError('Ingresá goles entre 0 y 99 para ambos equipos.');
      return;
    }
    setError('');
    onSave(match.key, Number(home), Number(away));
  };

  return (
    <li className={done ? 'match is-final' : 'match'}>
      <div className="match-meta">
        <span className={done ? 'badge final' : 'badge pending'}>{done ? 'Finalizado' : 'Pendiente'}</span>
        <span>{match.dayLabel}</span>
        <time dateTime={match.date ? `${match.date}T${match.time}` : undefined}>{match.time ? `${match.time} hs` : 'Hora a confirmar'}</time>
      </div>
      <form className="match-body" onSubmit={submit} noValidate>
        <Side team={match.home} crests={crests} onCrest={onCrest} />
        <div className="score">
          <div className="score-inputs">
            <input type="number" inputMode="numeric" min="0" max="99" value={home} onChange={(e) => setHome(e.target.value)} aria-label={`Goles de ${match.home}`} />
            <span aria-hidden="true">-</span>
            <input type="number" inputMode="numeric" min="0" max="99" value={away} onChange={(e) => setAway(e.target.value)} aria-label={`Goles de ${match.away}`} />
          </div>
          <div className="score-actions">
            <button type="submit" className="btn small" disabled={!dirty}>{done ? 'Actualizar' : 'Guardar'}</button>
            {done && <button type="button" className="btn small ghost" onClick={() => onClear(match.key)}>Borrar</button>}
          </div>
        </div>
        <Side team={match.away} crests={crests} onCrest={onCrest} />
      </form>
      {error && <p role="alert" className="error">{error}</p>}
      <ConflictNote teams={conflicts} round={match.round} />
    </li>
  );
}
