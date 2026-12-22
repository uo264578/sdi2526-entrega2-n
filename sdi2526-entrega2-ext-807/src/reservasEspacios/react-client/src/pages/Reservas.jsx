import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { obtenerErrores } from '../api/api.js';
import Errores from '../components/Errores.jsx';
import { formatear } from '../fechas.js';

function Reservas() {
    const { state } = useLocation(); // mensaje que envían las páginas de crear, editar y repetir
    const [reservas, setReservas] = useState([]);
    const [estado, setEstado] = useState('');
    const [mensaje, setMensaje] = useState(state?.mensaje);
    const [errores, setErrores] = useState([]);

    const cargar = useCallback(() =>
        api.get('/reservas', { params: estado ? { estado } : {} })
            .then((respuesta) => setReservas(respuesta.data.reservas))
            .catch((error) => setErrores(obtenerErrores(error))), [estado]);

    useEffect(() => {
        cargar();
    }, [cargar]);

    const cancelar = async (id) => {
        setErrores([]);
        setMensaje('');
        try {
            const { data } = await api.delete(`/reservas/${id}`);
            setMensaje(data.mensaje);
            await cargar();
        } catch (error) {
            setErrores(obtenerErrores(error));
        }
    };

    return (
        <>
            <h1>Mis reservas</h1>
            <Errores errores={errores} />
            {mensaje && (
                <div className="alert alert-success" id="mensaje">
                    {mensaje}{' '}
                    {state?.repetir && mensaje === state.mensaje && (
                        <Link to={`/reservas/recurrente/${state.repetir}`}>Repetirla periódicamente</Link>
                    )}
                </div>
            )}

            <div className="mb-3" style={{ maxWidth: '250px' }}>
                <label className="form-label" htmlFor="estado">Filtrar por estado</label>
                <select className="form-select" id="estado" name="estado"
                        value={estado} onChange={(e) => setEstado(e.target.value)}>
                    <option value="">Todas</option>
                    <option value="ACTIVA">Activas</option>
                    <option value="CANCELADA">Canceladas</option>
                </select>
            </div>

            <table className="table table-striped align-middle" id="reservas">
                <thead>
                    <tr>
                        <th>Espacio</th>
                        <th>Inicio</th>
                        <th>Fin</th>
                        <th>Motivo</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {reservas.map((reserva) => (
                        <tr key={reserva._id}>
                            <td>{reserva.nombreEspacio}</td>
                            <td>{formatear(reserva.inicio)}</td>
                            <td>{formatear(reserva.fin)}</td>
                            <td>{reserva.motivo}</td>
                            <td>{reserva.estado}</td>
                            <td>
                                {reserva.estado === 'ACTIVA' && (
                                    <div className="d-flex gap-1">
                                        <Link className="btn btn-warning btn-sm" to={`/reservas/editar/${reserva._id}`}>
                                            Editar
                                        </Link>
                                        <Link className="btn btn-info btn-sm" to={`/reservas/recurrente/${reserva._id}`}>
                                            Repetir
                                        </Link>
                                        <button type="button" className="btn btn-danger btn-sm"
                                                onClick={() => cancelar(reserva._id)}>
                                            Cancelar
                                        </button>
                                    </div>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}

export default Reservas;
