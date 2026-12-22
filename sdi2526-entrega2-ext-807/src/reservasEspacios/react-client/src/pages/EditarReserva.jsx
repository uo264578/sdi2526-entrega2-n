import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { obtenerErrores } from '../api/api.js';
import Errores from '../components/Errores.jsx';
import FormularioReserva from '../components/FormularioReserva.jsx';

function EditarReserva() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [reserva, setReserva] = useState(null);
    const [errores, setErrores] = useState([]);

    useEffect(() => {
        api.get(`/reservas/${id}`)
            .then((respuesta) => setReserva(respuesta.data.reserva))
            .catch((error) => setErrores(obtenerErrores(error)));
    }, [id]);

    const editar = async ({ espacioId, inicio, fin, motivo }) => {
        const { data } = await api.put(`/reservas/${id}`, { espacioId, inicio, fin, motivo });
        navigate('/reservas', { state: { mensaje: data.mensaje } });
    };

    return (
        <>
            <h1>Editar reserva</h1>
            <Errores errores={errores} />
            {reserva && (
                <>
                    <p><Link to={`/reservas/recurrente/${id}`}>Repetir esta reserva periódicamente</Link></p>
                    <FormularioReserva inicial={reserva} textoBoton="Guardar cambios" guardar={editar} />
                </>
            )}
        </>
    );
}

export default EditarReserva;
