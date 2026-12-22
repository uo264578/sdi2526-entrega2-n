import { useNavigate } from 'react-router-dom';
import api from '../api/api.js';
import FormularioReserva from '../components/FormularioReserva.jsx';

const VACIA = { espacioId: '', inicio: '', fin: '', motivo: '' };

function CrearReserva() {
    const navigate = useNavigate();

    const crear = async (reserva) => {
        const { data } = await api.post('/reservas', reserva);
        // El listado muestra el mensaje y ofrece repetir la reserva recién creada
        navigate('/reservas', { state: { mensaje: data.mensaje, repetir: data.reserva._id } });
    };

    return (
        <>
            <h1>Crear reserva</h1>
            <FormularioReserva inicial={VACIA} textoBoton="Crear reserva" guardar={crear} />
        </>
    );
}

export default CrearReserva;
