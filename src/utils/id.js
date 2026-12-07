// Identificador corto y único para partidos (estable aunque el partido cambie de fecha o de equipos).
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
