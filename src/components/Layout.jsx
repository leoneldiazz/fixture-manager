import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import { useTournaments } from '../hooks/useTournaments.js';

// Layout persistente. Los datos se comparten con las páginas vía <Outlet context>.
export default function Layout() {
  const data = useTournaments();
  return (
    <>
      <a className="skip" href="#main">Saltar al contenido</a>
      <Navbar />
      <main id="main" className="container">
        <Outlet context={data} />
      </main>
      <Footer />
    </>
  );
}
