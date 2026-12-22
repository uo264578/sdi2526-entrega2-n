/** Sesión del cliente: el token y los datos del usuario se guardan en localStorage. */
export const obtenerToken = () => localStorage.getItem('token');

export const obtenerUsuario = () => JSON.parse(localStorage.getItem('user') || 'null');

export function guardarSesion({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

export function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}
