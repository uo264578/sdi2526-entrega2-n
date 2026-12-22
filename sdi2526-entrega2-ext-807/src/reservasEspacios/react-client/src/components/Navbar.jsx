import { NavLink, useNavigate } from 'react-router-dom';
import { cerrarSesion, obtenerUsuario } from '../api/sesion.js';

function Navbar() {
    // useNavigate hace que la barra se vuelva a pintar al cambiar de ruta (login y logout)
    const navigate = useNavigate();
    const usuario = obtenerUsuario();

    const salir = () => {
        cerrarSesion();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-expand navbar-dark bg-primary">
            <div className="container">
                <span className="navbar-brand">Reservas de espacios</span>
                {usuario && (
                    <>
                        <div className="navbar-nav me-auto">
                            <NavLink className="nav-link" to="/reservas" end>Mis reservas</NavLink>
                            <NavLink className="nav-link" to="/reservas/crear">Crear reserva</NavLink>
                        </div>
                        <span className="navbar-text me-2">{usuario.nombre} ({usuario.dni})</span>
                        <button type="button" className="btn btn-outline-light" onClick={salir}>
                            Cerrar sesión
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
