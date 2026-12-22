import axios from 'axios';
import { cerrarSesion, obtenerToken } from './sesion.js';

/** Cliente HTTP de la API REST. Añade el token a todas las peticiones. */
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8081/api'
});

api.interceptors.request.use((config) => {
    const token = obtenerToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Si el token ha caducado se vuelve al login. En el propio login un 401 es "credenciales incorrectas".
api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && obtenerToken()) {
        cerrarSesion();
        window.location.assign('/login');
    }
    return Promise.reject(error);
});

/** Lista de mensajes que mostrar al usuario a partir de un error de axios. */
export function obtenerErrores(error) {
    return error.response?.data?.errores || ['No se ha podido conectar con el servidor.'];
}

export default api;
