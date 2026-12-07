import { FixtureGenerator } from '../models/FixtureGenerator.js';

/** Servicio encapsulado: persistencia en LocalStorage + torneos de ejemplo (fetch). */
const KEYS = {
  entries: 'fixture-tournaments-v3', // [{ id, name, zones, teams, matches }] fixture completo y editable
  results: 'fixture-results-v2', //     { [tournamentId]: { [matchId]: { h, a } } }
  crests: 'fixture-crests-v1', //       { [equipo]: dataURL }
};
// Claves de la versión anterior (solo se leen para migrar).
const LEGACY = { entries: 'fixture-tournaments-v2', results: 'fixture-results-v1' };

export class TournamentService {
  constructor(examplesUrl = `${import.meta.env.BASE_URL}tournaments.json`) {
    this.examplesUrl = examplesUrl;
  }

  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* sin espacio o sin acceso: se ignora */
    }
  }

  // Devuelve { entries, results }. Si solo existen datos de la versión anterior, los migra.
  loadData() {
    const stored = this.read(KEYS.entries, null);
    if (stored) return { entries: stored, results: this.read(KEYS.results, {}) };
    return this.migrateLegacy();
  }

  // v2 guardaba solo la configuración y los resultados por cruce; v3 guarda cada partido con su id.
  migrateLegacy() {
    const old = this.read(LEGACY.entries, []);
    const oldResults = this.read(LEGACY.results, {});
    const entries = [];
    const results = {};
    old.forEach(({ id, cfg }) => {
      try {
        const t = FixtureGenerator.generate(cfg, id);
        entries.push(t.toData());
        const prev = oldResults[id] ?? {};
        results[id] = {};
        t.matches.forEach((m) => {
          const r = prev[`${m.zone}|${m.round}|${m.home}|${m.away}`];
          if (r) results[id][m.id] = r;
        });
      } catch {
        /* configuración inválida: se omite */
      }
    });
    return { entries, results };
  }

  saveEntries(v) { this.write(KEYS.entries, v); }
  saveResults(v) { this.write(KEYS.results, v); }
  loadCrests() { return this.read(KEYS.crests, {}); }
  saveCrests(v) { this.write(KEYS.crests, v); }

  // Torneos de ejemplo: se leen del JSON del proyecto (API simulada con fetch).
  async fetchExamples() {
    const res = await fetch(this.examplesUrl);
    if (!res.ok) throw new Error(`No se pudieron cargar los torneos de ejemplo (HTTP ${res.status}).`);
    return res.json();
  }
}

export const tournamentService = new TournamentService();
