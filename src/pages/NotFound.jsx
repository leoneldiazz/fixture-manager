import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="hero">
      <h1>No encontramos esa página</h1>
      <p>El torneo o la dirección que buscás no existe.</p>
      <Link className="btn" to="/">Volver a los torneos</Link>
    </section>
  );
}
