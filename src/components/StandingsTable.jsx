import { placeholderCrest } from '../utils/crest.js';

// Tabla de posiciones de una zona. Recibe las filas ya calculadas por Standings.compute().
export default function StandingsTable({ zone, rows, crests }) {
  return (
    <div className="table-block">
      {zone && <h3>{zone}</h3>}
      <div className="table-wrap">
        <table className="standings">
          <caption className="sr-only">Tabla de posiciones {zone}</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col" className="team-col">Equipo</th>
              <th scope="col" title="Partidos jugados">PJ</th>
              <th scope="col" title="Ganados">G</th>
              <th scope="col" title="Empatados">E</th>
              <th scope="col" title="Perdidos">P</th>
              <th scope="col" title="Goles a favor">GF</th>
              <th scope="col" title="Goles en contra">GC</th>
              <th scope="col" title="Diferencia de gol">DG</th>
              <th scope="col" title="Puntos">Pts</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.team} className={i === 0 && r.pj > 0 ? 'leader' : undefined}>
                <td>{i + 1}</td>
                <th scope="row" className="team-col">
                  <img src={crests[r.team] || placeholderCrest(r.team)} alt="" />
                  {r.team}
                </th>
                <td>{r.pj}</td><td>{r.g}</td><td>{r.e}</td><td>{r.p}</td>
                <td>{r.gf}</td><td>{r.gc}</td>
                <td>{r.dg > 0 ? `+${r.dg}` : r.dg}</td>
                <td className="pts">{r.pts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
