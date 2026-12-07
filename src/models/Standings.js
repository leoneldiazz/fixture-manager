/** Calcula la tabla de posiciones de una zona a partir de los resultados cargados. */
export class Standings {
  // teams: equipos de la zona · matches: TODOS los partidos del torneo · results: { [matchId]: {h, a} }
  // Cada partido suma solo a los equipos que pertenecen a esta zona (así los interzonales cuentan en su tabla).
  static compute(teams, matches, results = {}) {
    const rows = new Map([...teams].map((t) => [t, { team: t, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 }]));
    const apply = (row, gf, gc) => {
      if (!row) return;
      row.pj++; row.gf += gf; row.gc += gc;
      if (gf > gc) { row.g++; row.pts += 3; }
      else if (gf < gc) row.p++;
      else { row.e++; row.pts += 1; }
    };
    matches.forEach((m) => {
      const r = results[m.key];
      if (!r) return; // partido pendiente: no suma
      apply(rows.get(m.home), r.h, r.a);
      apply(rows.get(m.away), r.a, r.h);
    });
    rows.forEach((x) => { x.dg = x.gf - x.gc; });
    // Orden: puntos, diferencia de gol, goles a favor y nombre.
    return [...rows.values()].sort((x, y) => y.pts - x.pts || y.dg - x.dg || y.gf - x.gf || x.team.localeCompare(y.team));
  }
}
