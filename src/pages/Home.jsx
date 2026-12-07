import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ErrorBox } from '../components/Status.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import HowItWorks from '../components/HowItWorks.jsx';

// Estado del torneo según el avance de resultados.
function statusOf(played, total) {
  if (played === 0) return { label: 'Sin comenzar', cls: 'pending' };
  if (played === total) return { label: 'Finalizado', cls: 'final' };
  return { label: 'En juego', cls: 'live' };
}

export default function Home() {
  const { tournaments, results, loading, error, removeTournament, loadExamples } = useOutletContext();
  const [target, setTarget] = useState(null); // torneo pendiente de eliminar

  const confirmDelete = () => {
    removeTournament(target.id);
    setTarget(null);
  };

  return (
    <>
      <section className="hero">
        <h1>Fixtures, resultados y tabla en un solo lugar</h1>
        <p>Armá el calendario completo de tu torneo, cargá los goles de cada partido y mirá cómo cambia la tabla de posiciones.</p>
        <div className="hero-actions">
          <Link className="btn" to="/generar">Generar un torneo</Link>
          <button type="button" className="btn ghost" onClick={loadExamples} disabled={loading}>
            {loading ? 'Cargando…' : 'Cargar torneos de ejemplo'}
          </button>
        </div>
      </section>

      <section aria-labelledby="torneos">
        <h2 id="torneos">Mis torneos</h2>
        {error && <ErrorBox message={error} />}
        {tournaments.length === 0 ? (
          <div className="empty">
            <h3>Todavía no tenés torneos</h3>
            <p>Generá uno nuevo o cargá los torneos de ejemplo para probar la aplicación.</p>
          </div>
        ) : (
          <ul className="grid">
            {tournaments.map((t) => {
              const total = t.matches.length;
              const played = t.playedCount(results[t.id]);
              const pct = total ? Math.round((played / total) * 100) : 0;
              const st = statusOf(played, total);
              const teams = t.zones.reduce((n, z) => n + t.teamsOf(z).size, 0);
              return (
                <li key={t.id} className="card">
                  <div className="card-head">
                    <h3>{t.name}</h3>
                    <span className={`badge ${st.cls}`}>{st.label}</span>
                  </div>
                  <dl className="stats">
                    <div><dt>Equipos</dt><dd>{teams}</dd></div>
                    <div><dt>Zonas</dt><dd>{t.zones.length}</dd></div>
                    <div><dt>Jugados</dt><dd>{played}/{total}</dd></div>
                  </dl>
                  <div className="bar" role="progressbar" aria-label={`Avance de ${t.name}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct}>
                    <span style={{ width: `${pct}%` }} />
                  </div>
                  <div className="card-actions">
                    <Link className="btn small" to={`/torneo/${t.id}`}>Ver fixture</Link>
                    <button type="button" className="btn small ghost danger-text" onClick={() => setTarget(t)} aria-label={`Eliminar ${t.name}`}>Eliminar</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <HowItWorks />

      <ConfirmModal
        open={Boolean(target)}
        title="¿Eliminar este torneo?"
        message={`Se borrarán "${target?.name ?? ''}", su fixture y todos sus resultados. Esta acción no se puede deshacer.`}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
