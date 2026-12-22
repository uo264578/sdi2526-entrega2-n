import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api, { obtenerErrores } from '../api/api.js';
import { guardarSesion, obtenerToken } from '../api/sesion.js';
import Errores from '../components/Errores.jsx';

function Login() {
    const [dni, setDni] = useState('');
    const [password, setPassword] = useState('');
    const [errores, setErrores] = useState([]);
    const navigate = useNavigate();

    if (obtenerToken()) {
        return <Navigate to="/reservas" replace />;
    }

    const login = async (e) => {
        e.preventDefault();
        setErrores([]);

        if (!dni.trim() || !password) {
            setErrores(['El DNI y la contraseña son obligatorios.']);
            return;
        }
        try {
            const { data } = await api.post('/auth/login', { dni, password });
            if (data.user.rol !== 'Usuario Estándar') {
                setErrores(['Este cliente es solo para usuarios estándar.']);
                return;
            }
            guardarSesion(data);
            navigate('/reservas');
        } catch (error) {
            setErrores(obtenerErrores(error));
        }
    };

    return (
        <div className="mx-auto" style={{ maxWidth: '400px' }}>
            <h1>Iniciar sesión</h1>
            <Errores errores={errores} />
            <form onSubmit={login}>
                <div className="mb-3">
                    <label className="form-label" htmlFor="dni">DNI</label>
                    <input className="form-control" id="dni" name="dni" type="text"
                           value={dni} onChange={(e) => setDni(e.target.value)} />
                </div>
                <div className="mb-3">
                    <label className="form-label" htmlFor="password">Contraseña</label>
                    <input className="form-control" id="password" name="password" type="password"
                           value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary w-100">Entrar</button>
            </form>
        </div>
    );
}

export default Login;
