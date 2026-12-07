import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import MatchCard from '../components/MatchCard.jsx';
import MatchEditor from '../components/MatchEditor.jsx';
import AddMatchPanel from '../components/AddMatchPanel.jsx';
import RoundTools from '../components/RoundTools.jsx';
import StandingsTable from '../components/StandingsTable.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { Standings } from '../models/Standings.js';
import NotFound from './NotFound.jsx';

const NO_RESULTS = {};

export default function TournamentPage() {
  const { id } = useParams(); // ruta dinámica /torneo/:id
  const ctx = useOutletContext();
  const tournament = ctx.tournaments.find((t) => t.id === id);
  if (!tournament) return <NotFound />;
  // key: al cambiar de torneo se reinicia el estado local (pestaña, zona, filtros).
  return <TournamentView key={tournament.id} tournament={tournament} ctx={ctx} />;
}

function TournamentView({ tournament, ctx }) {
  const { results, crests, setCrest, setResult, clearResult, removeTournament, updateMatch, addMatch, removeMatch, setRoundDate } = ctx;
  const navigate = useNavigate(); // redirección programática tras eliminar
  const [view, setView] = useState('fixture'); // 'fixture' | 'tabla'
  const [edit, setEdit] = useState(false); // modo edición del fixture
  const [zone, setZone] = useState(tournament.zones[0]);
  const [round, setRound] = useState(1); // número de fecha o 'all'
  const [query, setQuery] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [matchToDelete, setMatchToDelete] = useState(null);
  const listRef = useRef(null);

  const tid = tournament.id;
  const tRes = results[tid] ?? NO_RESULTS;
  const rounds = useMemo(() => tournament.roundsOf(zone), [tournament, zone]);
  // Si la fecha elegida desapareció (se movieron todos sus partidos), se usa una válida.
  const activeRound = round === 'all' || rounds.includes(round) ? round : (rounds[0] ?? 'all');
  const played = tournament.playedCount(tRes);

  // Partidos visibles según zona, fecha y buscador de equipo.
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tournament.matches
      .filter((m) => m.zone === zone && (activeRound === 'all' || m.round === activeRound) && (!q || `${m.home} ${m.away}`.toLowerCase().includes(q)))
      .sort((a, b) => a.round - b.round || a.sortKey.localeCompare(b.sortKey));
    const byRound = new Map();
    list.forEach((m) => byRound.set(m.round, [...(byRound.get(m.round) ?? []), m]));
    return [...byRound.entries()];
  }, [tournament, zone, activeRound, query]);

  // Equipos repetidos dentro de una misma fecha (advertencia, no bloquea).
  const conflictsOf = useMemo(() => {
    const byRound = new Map();
    tournament.matches.forEach((m) => {
      const counts = byRound.get(m.round) ?? new Map();
      [m.home, m.away].forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
      byRound.set(m.round, counts);
    });
    return (m) => [m.home, m.away].filter((t) => byRound.get(m.round).get(t) > 1);
  }, [tournament]);

  // Una tabla por zona, recalculada cada vez que cambian resultados, equipos o cruces.
  const tables = useMemo(
    () => tournament.zones.map((z) => ({ zone: z, rows: Standings.compute(tournament.teamsOf(z), tournament.matches, tRes) })),
    [tournament, tRes],
  );

  const goTo = useCallback((r) => {
    setRound(r);
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const idx = rounds.indexOf(activeRound);
  const remove = () => {
    removeTournament(tid);
    navigate('/');
  };
  const removeOneMatch = () => {
    removeMatch(tid, matchToDelete.id);
    setMatchToDelete(null);
  };
  const empty = tournament.matches.length === 0;

  return (
    <section aria-labelledby="titulo">
      <div className="page-head">
        <div>
          <h1 id="titulo">{tournament.name}</h1>
          <p className="muted">{played} de {tournament.matches.length} partidos jugados</p>
        </div>
        <button type="button" className="btn ghost danger-text" onClick={() => setConfirming(true)}>Eliminar torneo</button>
      </div>

      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Vista">
          <button type="button" aria-pressed={view === 'fixture'} className={view === 'fixture' ? 'tab on' : 'tab'} onClick={() => setView('fixture')}>Fixture</button>
          <button type="button" aria-pressed={view === 'tabla'} className={view === 'tabla' ? 'tab on' : 'tab'} onClick={() => setView('tabla')}>Tabla de posiciones</button>
        </div>
        {view === 'fixture' && (
          <button type="button" role="switch" aria-checked={edit} className={edit ? 'switch on' : 'switch'} onClick={() => setEdit((v) => !v)}>
            <span className="switch-knob" aria-hidden="true" />
            Modo edición de fixture
          </button>
        )}
      </div>

      {view === 'tabla' ? (
        <div>
          {tables.map((t) => <StandingsTable key={t.zone} zone={tournament.zones.length > 1 ? t.zone : ''} rows={t.rows} crests={crests} />)}
          <p className="muted">Victoria: 3 puntos · Empate: 1 punto. Desempata la diferencia de gol y luego los goles a favor.</p>
        </div>
      ) : (
        <>
          {tournament.zones.length > 1 && (
            <div className="tabs" role="group" aria-label="Zona">
              {tournament.zones.map((z) => (
                <button key={z} type="button" aria-pressed={z === zone} className={z === zone ? 'tab on' : 'tab'} onClick={() => { setZone(z); setRound(1); }}>{z}</button>
              ))}
            </div>
          )}

          {edit && (
            <div className="edit-banner">
              <p><strong>Modo edición.</strong> Cambiá cruces, días y horarios: se guarda solo y la tabla se actualiza al instante.</p>
              <AddMatchPanel key={zone} tournament={tournament} zone={zone} rounds={rounds} onAdd={(m) => addMatch(tid, m)} />
            </div>
          )}

          <div className="filters">
            <label className="filter">
              <span>Buscar equipo</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ej. AB" />
            </label>
            <div className="filter">
              <span id="lbl-fecha">Fecha</span>
              <div className="round-nav">
                <button type="button" className="btn small ghost" disabled={activeRound === 'all' || idx <= 0} onClick={() => goTo(rounds[idx - 1])} aria-label="Fecha anterior">◀</button>
                <select aria-labelledby="lbl-fecha" value={activeRound} onChange={(e) => goTo(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
                  <option value="all">Todas las fechas</option>
                  {rounds.map((r) => <option key={r} value={r}>Fecha {r}</option>)}
                </select>
                <button type="button" className="btn small ghost" disabled={activeRound === 'all' || idx >= rounds.length - 1} onClick={() => goTo(rounds[idx + 1])} aria-label="Fecha siguiente">▶</button>
              </div>
            </div>
          </div>
          {!edit && <p className="muted">Tocá un escudo para cambiarlo por el de tu equipo.</p>}

          <div ref={listRef}>
            {groups.length === 0 && (
              <div className="empty">
                <p>{empty ? 'Este torneo todavía no tiene partidos. Activá el modo edición y agregá el primero.' : 'No hay partidos que coincidan con el filtro.'}</p>
              </div>
            )}
            {groups.map(([r, ms]) => (
              <div key={r} className="round-group">
                <div className="round-head">
                  <h2 className="round-title">Fecha {r}</h2>
                  {edit && <RoundTools round={r} onApply={(date) => setRoundDate(tid, zone, r, date)} />}
                </div>
                <ul className="matches">
                  {ms.map((m) => {
                    if (edit) {
                      return (
                        <MatchEditor
                          key={m.id}
                          match={m}
                          result={tRes[m.key]}
                          teamsByZone={tournament.teams}
                          rounds={rounds}
                          nextRound={tournament.nextRound()}
                          conflicts={conflictsOf(m)}
                          onChange={(patch) => updateMatch(tid, m.id, patch)}
                          onDelete={() => setMatchToDelete(m)}
                        />
                      );
                    }
                    const res = tRes[m.key];
                    return (
                      <MatchCard
                        key={`${m.id}:${res ? `${res.h}-${res.a}` : '-'}`}
                        match={m}
                        result={res}
                        crests={crests}
                        conflicts={conflictsOf(m)}
                        onCrest={setCrest}
                        onSave={(key, h, a) => setResult(tid, key, h, a)}
                        onClear={(key) => clearResult(tid, key)}
                      />
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmModal
        open={confirming}
        title="¿Eliminar este torneo?"
        message={`Se borrarán "${tournament.name}", su fixture y todos sus resultados. Esta acción no se puede deshacer.`}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
      <ConfirmModal
        open={Boolean(matchToDelete)}
        title="¿Eliminar este partido?"
        message={matchToDelete ? `${matchToDelete.home} vs ${matchToDelete.away} (Fecha ${matchToDelete.round}).${tRes[matchToDelete.key] ? ' También se borrará su resultado y cambiará la tabla.' : ''}` : ''}
        onConfirm={removeOneMatch}
        onCancel={() => setMatchToDelete(null)}
      />
    </section>
  );
}
