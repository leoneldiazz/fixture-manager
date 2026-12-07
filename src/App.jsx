import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import TournamentPage from './pages/TournamentPage.jsx';
import GeneratorPage from './pages/GeneratorPage.jsx';
import NotFound from './pages/NotFound.jsx';

// Rutas anidadas: Layout renderiza Navbar + <Outlet/> + Footer de forma persistente.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="torneo/:id" element={<TournamentPage />} />
        <Route path="generar" element={<GeneratorPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
