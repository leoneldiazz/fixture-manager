// Escudo base (SVG) con las letras del equipo, usado hasta que se suba una imagen.
export function placeholderCrest(name) {
  const text = name.replace(/[<>&"]/g, '').slice(0, 3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M8 6h48v26c0 14-10 22-24 27C18 54 8 46 8 32z" fill="#9a86b8" stroke="#6b5890" stroke-width="3"/><text x="32" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-size="${text.length > 2 ? 15 : 20}" font-weight="700" fill="#fff">${text}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
