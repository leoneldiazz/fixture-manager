import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <section aria-label="Sobre la aplicación">
          <p className="footer-brand">Gestor de fixtures</p>
          <p>Generá fixtures todos contra todos, cargá resultados y seguí la tabla de posiciones de tus torneos.</p>
        </section>
        <nav aria-label="Enlaces del pie">
          <Link to="/">Torneos</Link>
          <Link to="/generar">Generar torneo</Link>
        </nav>
        <section aria-label="Créditos">
          <p>Proyecto Final de Desarrollo Web - Generación T (2026)</p>
          <p>Desarrollado por <strong>Emiliano Leonel Diaz</strong></p>
        </section>
      </div>
      <p className="footer-note">Los torneos y escudos se almacenan localmente en este navegador.</p>
    </footer>
  );
}
