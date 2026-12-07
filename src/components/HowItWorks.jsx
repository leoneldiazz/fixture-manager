// Guía de 3 pasos: es una secuencia real, por eso se numera.
const STEPS = [
  { title: 'Configurá tu torneo y horarios', text: 'Elegí el nombre, los equipos, el primer día de juego y los horarios de los partidos.' },
  { title: 'Generá el fixture automático', text: 'El sistema arma todas las fechas con los cruces, los días y los horarios.' },
  { title: 'Cargá resultados y seguí la tabla', text: 'Ingresá los goles de cada partido y la tabla de posiciones se actualiza al instante.' },
];

export default function HowItWorks() {
  return (
    <section className="how" id="como-funciona" aria-labelledby="como-title">
      <h2 id="como-title">Cómo funciona</h2>
      <ol className="steps">
        {STEPS.map((s) => (
          <li key={s.title}>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
      <p className="note">
        <strong>Tus datos son tuyos.</strong> Todo se guarda localmente en el navegador de este dispositivo: no hay cuentas ni servidores.
        Si borrás los datos del navegador, o entrás desde otro equipo, no vas a ver tus torneos.
      </p>
    </section>
  );
}
