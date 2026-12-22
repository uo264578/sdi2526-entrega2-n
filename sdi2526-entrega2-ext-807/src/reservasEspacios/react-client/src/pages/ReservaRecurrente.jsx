import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { obtenerErrores } from '../api/api.js';
import Errores from '../components/Errores.jsx';
import { formatear } from '../fechas.js';

function ReservaRecurrente() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [base, setBase] = useState(null);
    const [frecuencia, setFrecuencia] = useState('SEMANAL');
    const [fechaFinRecurrencia, setFechaFinRecurrencia] = useState('');
    const [errores, setErrores] = useState([]);

    useEffect(() => {
        api.get(`/reservas/${id}`)
            .then((respuesta) => setBase(respuesta.data.reserva))
            .catch((error) => setErrores(obtenerErrores(error)));
    }, [id]);

    const crear = async (e) => {
        e.preventDefault();
        setErrores([]);

        if (!fechaFinRecurrencia) {
            setErrores(['La fecha de fin de la recurrencia es obligatoria.']);
            return;
        }
        try {
            const { data } = await api.post(`/reservas/${id}/recurrentes`, { frecuencia, fechaFinRecurrencia });
            navigate('/reservas', { state: { mensaje: `${data.mensaje} Total: ${data.total}.` } });
        } catch (error) {
            setErrores(obtenerErrores(error));
        }
    };

    return (
        <>
            <h1>Crear reservas recurrentes</h1>
            <Errores errores={errores} />
            {base && (
                <form onSubmit={crear}>
                    <p>
                        Reserva base: <strong>{base.nombreEspacio}</strong>,
                        de {formatear(base.inicio)} a {formatear(base.fin)}
                    </p>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="frecuencia">Frecuencia</label>
                        <select className="form-select" id="frecuencia" name="frecuencia"
                                value={frecuencia} onChange={(e) => setFrecuencia(e.target.value)}>
                            <option value="DIARIA">Diaria</option>
                            <option value="SEMANAL">Semanal</option>
                            <option value="MENSUAL">Mensual</option>
                            <option value="ANUAL">Anual</option>
                        </select>
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="fechaFinRecurrencia">Repetir hasta</label>
                        <input className="form-control" id="fechaFinRecurrencia" name="fechaFinRecurrencia"
                               type="date" value={fechaFinRecurrencia}
                               onChange={(e) => setFechaFinRecurrencia(e.target.value)} />
                    </div>
                    <button type="submit" className="btn btn-primary">Crear reservas</button>
                </form>
            )}
        </>
    );
}

export default ReservaRecurrente;
