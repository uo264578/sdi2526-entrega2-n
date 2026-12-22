import { Navigate, Outlet } from 'react-router-dom';
import { obtenerToken } from '../api/sesion.js';

/**
 * Muestra las rutas hijas solo si hay sesión. El token se lee cada vez que se entra en la
 * ruta: si se leyera una vez en App, tras el login seguiría valiendo null.
 */
function RutaPrivada() {
    return obtenerToken() ? <Outlet /> : <Navigate to="/login" replace />;
}

export default RutaPrivada;
