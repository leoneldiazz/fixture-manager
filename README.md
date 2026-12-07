# Gestor de fixtures

Aplicación web para generar fixtures de torneos todos contra todos, cargar resultados y seguir la tabla de posiciones.
Proyecto Final de Desarrollo Web - Generación T (2026). Desarrollado por Emiliano Leonel Diaz.

## Funcionalidades
- Generación automática del fixture a partir de equipos, primer día, días de juego y horarios (con zonas, ida y vuelta, o fixture vacío para armarlo a mano).
- Edición flexible: día y hora por partido, cruces, mover partidos de fecha, agregar o eliminar partidos y fijar un día para toda una fecha.
- Carga de resultados y tabla de posiciones automática por zona (3 puntos por victoria, 1 por empate).
- Buscador por equipo y filtro por fecha.
- Escudos intercambiables por equipo.
- 4 temas visuales (Royal Purple Light, Royal Purple Dark, Midnight Violet, Lavender Breeze).
- Diseño responsive y accesible.

## Tecnologías
React 18, Vite, React Router DOM, ESLint, CSS con variables y temas.

## Cómo ejecutarlo
Requisito: Node.js (versión LTS).

    npm install
    npm run dev

Luego abrí la dirección que muestra la terminal.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción (carpeta `dist`) |
| `npm run preview` | Sirve la versión compilada |
| `npm run lint` | Revisa el código con ESLint |

## Estructura
    src/
    ├── components/   Navbar, Footer, MatchCard, MatchEditor, StandingsTable, modales…
    ├── context/      ThemeContext (temas)
    ├── hooks/        useTournaments (estado y persistencia)
    ├── models/       Match, Tournament, FixtureGenerator, Standings (POO)
    ├── pages/        Home, TournamentPage, GeneratorPage, NotFound
    ├── services/     TournamentService (LocalStorage y datos de ejemplo)
    ├── styles/       index.css
    └── utils/        utilidades
    public/tournaments.json   Torneos de ejemplo (consumidos con fetch)

## Almacenamiento de datos
No hay backend ni base de datos: los torneos, resultados y escudos se guardan en el LocalStorage del navegador.
Los datos no se comparten entre dispositivos ni navegadores. Para conectar una base de datos real solo habría que modificar `TournamentService`.
