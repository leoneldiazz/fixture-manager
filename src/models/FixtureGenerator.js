// Modelos (POO): Match, Tournament y FixtureGenerator.
import { uid } from '../utils/id.js';

const pad = (n) => String(n).padStart(2, '0');
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Fechas a mediodía local para evitar saltos por zona horaria.
export const parseDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Un partido. Su id es estable: los resultados se guardan por id, no por cruce ni fecha. */
export class Match {
  constructor({ id, zone, round, home, away, date = '', time = '' }) {
    Object.assign(this, { id: id ?? uid(), zone, round, home, away, date, time });
  }
  get key() {
    return this.id;
  }
  get dayLabel() {
    if (!this.date) return 'Día a confirmar';
    const s = parseDate(this.date).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  get sortKey() {
    return (this.date || '9999-99-99') + (this.time || '99:99'); // sin fecha/hora: al final
  }
}

/** Un torneo: zonas, equipos por zona y partidos (todo editable y persistible). */
export class Tournament {
  constructor({ id, name, zones, teams, matches }) {
    this.id = id;
    this.name = name;
    this.zones = zones;
    this.matches = matches.map((m) => new Match(m));
    // teams: { [zona]: [equipos] }. Si no viene, se deduce de los partidos.
    this.teams = teams ?? Object.fromEntries(zones.map((z) => [z, [...new Set(this.matches.filter((m) => m.zone === z).flatMap((m) => [m.home, m.away]))]]));
  }
  roundsOf(zone) {
    const rounds = new Set(this.matches.filter((m) => m.zone === zone).map((m) => m.round));
    return [...rounds].sort((a, b) => a - b);
  }
  // Próximo número de fecha libre (para crear una fecha nueva).
  nextRound() {
    return Math.max(0, ...this.matches.map((m) => m.round)) + 1;
  }
  matchesOf(zone, round) {
    return this.matches.filter((m) => m.zone === zone && m.round === round).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }
  // Cantidad de partidos con resultado cargado ({ [matchId]: {h, a} }).
  playedCount(results = {}) {
    return this.matches.filter((m) => results[m.key]).length;
  }
  teamsOf(zone) {
    return new Set(this.teams[zone] ?? []);
  }
  // Datos planos listos para guardar en LocalStorage.
  toData() {
    return {
      id: this.id,
      name: this.name,
      zones: this.zones,
      teams: this.teams,
      matches: this.matches.map(({ id, zone, round, home, away, date, time }) => ({ id, zone, round, home, away, date, time })),
    };
  }
}

/** Generador de fixtures (método del círculo, todos contra todos). */
export class FixtureGenerator {
  // Una zona puede traer "teams" (lista) o "prefix" (A -> AA…AZ).
  static expandTeams(zone) {
    return zone.teams ?? ALPHABET.map((c) => zone.prefix + c);
  }

  static pairings(teams) {
    const t = [...teams];
    if (t.length % 2) t.push(null); // libre si la cantidad es impar
    const n = t.length;
    const rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const pairs = [];
      for (let i = 0; i < n / 2; i++) {
        const a = t[i];
        const b = t[n - 1 - i];
        if (a && b) pairs.push((r + i) % 2 ? [b, a] : [a, b]); // alterna localía
      }
      rounds.push(pairs);
      t.splice(1, 0, t.pop()); // rota todos menos el primero
    }
    return rounds;
  }

  // Combina días de la semana y horarios en "huecos" de juego para una fecha.
  static slotsFor(round, cfg) {
    const base = parseDate(cfg.start);
    base.setDate(base.getDate() + 7 * (round - 1));
    const days = cfg.days?.length ? cfg.days : [6, 0];
    const slots = cfg.slots?.length ? cfg.slots : ['15:30', '18:00'];
    return days.flatMap((wd) => {
      const d = new Date(base);
      d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7));
      return slots.map((time) => ({ date: toISO(d), time }));
    });
  }

  // cfg.empty = true crea el torneo con sus equipos pero sin partidos (fixture a mano).
  static generate(cfg, id) {
    if (!cfg?.name || (!cfg.empty && !cfg.start)) throw new Error('Faltan el nombre o la fecha de inicio.');
    if (!cfg.empty && Number.isNaN(parseDate(cfg.start).getTime())) throw new Error('La fecha de inicio debe ser AAAA-MM-DD.');
    const zones = cfg.zones?.length ? cfg.zones : [{ name: 'Zona única', teams: cfg.teams ?? [] }];
    const matches = [];
    const teams = {};
    zones.forEach((zone) => {
      const list = FixtureGenerator.expandTeams(zone);
      if (list.length < 2) throw new Error('Cada zona necesita al menos 2 equipos.');
      teams[zone.name] = list;
      if (cfg.empty) return;
      const first = FixtureGenerator.pairings(list);
      // Vuelta: mismos cruces con la localía invertida.
      const all = cfg.doubleRound ? [...first, ...first.map((ps) => ps.map(([h, a]) => [a, h]))] : first;
      all.forEach((pairs, k) => {
        const slots = FixtureGenerator.slotsFor(k + 1, cfg);
        pairs.forEach(([home, away], i) => {
          const s = slots[i % slots.length];
          matches.push({ id: uid(), zone: zone.name, round: k + 1, home, away, date: s.date, time: s.time });
        });
      });
    });
    return new Tournament({ id, name: cfg.name, zones: zones.map((z) => z.name), teams, matches });
  }
}
