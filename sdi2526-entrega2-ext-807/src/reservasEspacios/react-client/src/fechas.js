/** "2026-06-14T10:00" -> "14/06/2026 10:00" */
export function formatear(texto) {
    const [fecha, hora] = texto.split('T');
    return `${fecha.split('-').reverse().join('/')} ${hora}`;
}
