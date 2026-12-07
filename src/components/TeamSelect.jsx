// Selector de equipo con todos los equipos del torneo (agrupados por zona si hay más de una).
export default function TeamSelect({ label, value, onChange, teamsByZone, disabledValue }) {
  const zones = Object.keys(teamsByZone);
  const options = (list) => list.map((t) => (
    <option key={t} value={t} disabled={t === disabledValue}>{t}</option>
  ));
  return (
    <label className="fld">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {zones.length > 1
          ? zones.map((z) => <optgroup key={z} label={z}>{options(teamsByZone[z])}</optgroup>)
          : options(teamsByZone[zones[0]] ?? [])}
      </select>
    </label>
  );
}
