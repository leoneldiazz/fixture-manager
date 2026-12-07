// Advertencia sutil (no bloquea): un equipo programado más de una vez en la misma fecha.
export default function ConflictNote({ teams, round }) {
  if (!teams.length) return null;
  return (
    <p className="warn" role="status">
      <span aria-hidden="true">⚠ </span>
      {teams.join(' y ')} {teams.length > 1 ? 'aparecen' : 'aparece'} más de una vez en la Fecha {round}. Podés dejarlo así si es intencional.
    </p>
  );
}
