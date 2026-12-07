import { useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';

const initial = { name: '', start: '', teams: '', slots: '16:00, 18:30', doubleRound: true, empty: false };
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// Validaciones del formulario: devuelve { campo: mensaje }.
function validate(f) {
  const errors = {};
  if (!f.name.trim()) errors.name = 'Escribí el nombre del torneo.';
  if (!f.empty && !f.start) errors.start = 'Elegí el lunes de la primera fecha.';
  if (f.teams.split('\n').map((t) => t.trim()).filter(Boolean).length < 2) errors.teams = 'Ingresá al menos 2 equipos, uno por línea.';
  const slots = f.slots.split(',').map((s) => s.trim()).filter(Boolean);
  if (!slots.length || !slots.every((s) => TIME.test(s))) errors.slots = 'Usá horarios HH:MM separados por coma, por ejemplo 16:00, 18:30.';
  return errors;
}

export default function GeneratorPage() {
  const { addTournament } = useOutletContext();
  const navigate = useNavigate(); // redirección programática tras generar
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const refs = { name: useRef(null), start: useRef(null), teams: useRef(null), slots: useRef(null) };

  const update = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return refs[first].current?.focus(); // useRef: foco en el primer error
    try {
      const t = addTournament({
        name: form.name.trim(),
        start: form.start,
        teams: form.teams.split('\n').map((x) => x.trim()).filter(Boolean),
        slots: form.slots.split(',').map((s) => s.trim()),
        days: [6, 0],
        doubleRound: form.doubleRound,
        empty: form.empty,
      });
      navigate(`/torneo/${t.id}`);
    } catch (err) {
      setErrors({ form: err.message });
    }
  };

  const field = (name, label, control) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {control}
      {errors[name] && <p id={`${name}-err`} className="error">{errors[name]}</p>}
    </div>
  );
  const aria = (n) => ({ id: n, name: n, ref: refs[n], 'aria-invalid': Boolean(errors[n]), 'aria-describedby': errors[n] ? `${n}-err` : undefined, onChange: update });

  return (
    <section aria-labelledby="gen-title">
      <h1 id="gen-title">Generar un torneo</h1>
      <form className="form" onSubmit={submit} noValidate>
        {field('name', 'Nombre', <input {...aria('name')} value={form.name} />)}
        {field('start', 'Lunes de la fecha 1', <input type="date" {...aria('start')} value={form.start} />)}
        {field('teams', 'Equipos (uno por línea)', <textarea rows="6" {...aria('teams')} value={form.teams} />)}
        {field('slots', 'Horarios', <input {...aria('slots')} value={form.slots} />)}
        <label className="check">
          <input type="checkbox" name="doubleRound" checked={form.doubleRound} onChange={update} /> Ida y vuelta
        </label>
        <label className="check">
          <input type="checkbox" name="empty" checked={form.empty} onChange={update} /> Crear sin partidos (lo armo a mano)
        </label>
        {errors.form && <p role="alert" className="error">{errors.form}</p>}
        <button type="submit" className="btn">Generar fixture</button>
      </form>
    </section>
  );
}
