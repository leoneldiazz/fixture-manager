import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { theme, setTheme, themes } = useTheme();
  // NavLink agrega la clase "active" a la ruta actual.
  const cls = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');
  return (
    <header className="navbar">
      <NavLink to="/" className="brand" aria-label="Gestor de fixtures, inicio">
        <span className="brand-mark" aria-hidden="true" />
        Fixtures
      </NavLink>
      <nav aria-label="Principal" className="nav">
        <NavLink to="/" end className={cls}>Torneos</NavLink>
        <NavLink to="/generar" className={cls}>Generar</NavLink>
      </nav>
      <label className="theme-picker">
        <span className="sr-only">Tema visual</span>
        <select value={theme} onChange={(e) => setTheme(e.target.value)}>
          {themes.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
      </label>
    </header>
  );
}
