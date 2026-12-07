import { useCallback, useEffect, useMemo, useState } from 'react';
import { FixtureGenerator, Tournament } from '../models/FixtureGenerator.js';
import { tournamentService as service } from '../services/tournamentService.js';
import { uid } from '../utils/id.js';

// Hook de datos: torneos (con partidos editables), resultados y escudos, todo en LocalStorage.
export function useTournaments() {
  const [initial] = useState(() => service.loadData()); // una sola lectura (y migración) al iniciar
  const [entries, setEntries] = useState(initial.entries);
  const [results, setResults] = useState(initial.results);
  const [crests, setCrests] = useState(() => service.loadCrests());
  const [loading, setLoading] = useState(false); // carga de ejemplos
  const [error, setError] = useState(null);

  // Cada cambio de estado se sincroniza con LocalStorage (guardado automático).
  useEffect(() => { service.saveEntries(entries); }, [entries]);
  useEffect(() => { service.saveResults(results); }, [results]);
  useEffect(() => { service.saveCrests(crests); }, [crests]);

  const tournaments = useMemo(
    () => entries.flatMap((e) => {
      try { return [new Tournament(e)]; } catch { return []; }
    }),
    [entries],
  );

  const addTournament = useCallback((cfg) => {
    const t = FixtureGenerator.generate(cfg, `t${Date.now()}`); // valida: puede lanzar un Error
    setEntries((prev) => [...prev, t.toData()]);
    return t;
  }, []);

  const removeTournament = useCallback((id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setResults(({ [id]: _removed, ...rest }) => rest); // también se borran sus resultados
  }, []);

  const loadExamples = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const configs = await service.fetchExamples();
      setEntries((prev) => {
        const names = new Set(prev.map((e) => e.name));
        const fresh = configs.filter((c) => !names.has(c.name)).map((cfg, i) => FixtureGenerator.generate(cfg, `ej${Date.now()}${i}`).toData());
        return [...prev, ...fresh];
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // --- Edición del fixture: todas las operaciones pasan por mutateMatches ---
  const mutateMatches = useCallback((tid, fn) => {
    setEntries((prev) => prev.map((e) => (e.id === tid ? { ...e, matches: fn(e.matches) } : e)));
  }, []);

  // Cambia cualquier dato de un partido (equipos, fecha, hora, número de fecha…). Su resultado se conserva.
  const updateMatch = useCallback((tid, mid, patch) => {
    mutateMatches(tid, (ms) => ms.map((m) => (m.id === mid ? { ...m, ...patch } : m)));
  }, [mutateMatches]);

  const addMatch = useCallback((tid, match) => {
    mutateMatches(tid, (ms) => [...ms, { ...match, id: uid() }]);
  }, [mutateMatches]);

  const removeMatch = useCallback((tid, mid) => {
    mutateMatches(tid, (ms) => ms.filter((m) => m.id !== mid));
    setResults((prev) => {
      const { [mid]: _removed, ...rest } = prev[tid] ?? {};
      return { ...prev, [tid]: rest };
    });
  }, [mutateMatches]);

  // Fija el mismo día para todos los partidos de una fecha dentro de una zona.
  const setRoundDate = useCallback((tid, zone, round, date) => {
    mutateMatches(tid, (ms) => ms.map((m) => (m.zone === zone && m.round === round ? { ...m, date } : m)));
  }, [mutateMatches]);

  const setResult = useCallback((tid, key, h, a) => {
    setResults((prev) => ({ ...prev, [tid]: { ...prev[tid], [key]: { h, a } } }));
  }, []);

  const clearResult = useCallback((tid, key) => {
    setResults((prev) => {
      const { [key]: _removed, ...rest } = prev[tid] ?? {};
      return { ...prev, [tid]: rest };
    });
  }, []);

  const setCrest = useCallback((team, src) => setCrests((prev) => ({ ...prev, [team]: src })), []);

  return {
    tournaments, results, crests, loading, error,
    addTournament, removeTournament, loadExamples,
    updateMatch, addMatch, removeMatch, setRoundDate,
    setResult, clearResult, setCrest,
  };
}
