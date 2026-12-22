import { useEffect, useState } from 'react';
import api, { obtenerErrores } from '../api/api.js';
import Errores from './Errores.jsx';

/** Comprobaciones previas al envío. El resto (solapes, pasado...) las hace la API. */
function validar({ espacioId, inicio, fin }) {
    const errores = [];
    if (!espacioId) {
        errores.push('El espacio es obligatorio.');
    }
    if (!inicio || !fin) {
        errores.push('Las fechas de inicio y fin son obligatorias.');
    } else if (inicio >= fin) {
        errores.push('La fecha de inicio debe ser anterior a la fecha de fin.');
    }
    return errores;
}

/**
 * Formulario común para crear y editar reservas.
 * @param inicial datos con los que se rellena el formulario.
 * @param textoBoton texto del botón de envío.
 * @param guardar función async que envía los datos a la API; si falla se muestran los errores.
 */
function FormularioReserva({ inicial, textoBoton, guardar }) {
    const [reserva, setReserva] = useState(inicial);
    const [espacios, setEspacios] = useState([]);
    const [errores, setErrores] = useState([]);

    useEffect(() => {
        api.get('/espacios')
            .then((respuesta) => setEspacios(respuesta.data.espacios))
            .catch((error) => setErrores(obtenerErrores(error)));
    }, []);

    const cambiar = (e) => setReserva({ ...reserva, [e.target.name]: e.target.value });

    const enviar = async (e) => {
        e.preventDefault();
        const erroresLocales = validar(reserva);
        setErrores(erroresLocales);
        if (erroresLocales.length > 0) {
            return;
        }
        try {
            await guardar(reserva);
        } catch (error) {
            setErrores(obtenerErrores(error));
        }
    };

    return (
        <form onSubmit={enviar} noValidate>
            <Errores errores={errores} />
            <div className="mb-3">
                <label className="form-label" htmlFor="espacioId">Espacio</label>
                <select className="form-select" id="espacioId" name="espacioId"
                        value={reserva.espacioId} onChange={cambiar}>
                    <option value="">Seleccione un espacio</option>
                    {espacios.map((espacio) => (
                        <option key={espacio._id} value={espacio._id}>
                            {espacio.nombre} ({espacio.tipo}, {espacio.capacidad} pers.)
                        </option>
                    ))}
                </select>
            </div>
            <div className="mb-3">
                <label className="form-label" htmlFor="inicio">Inicio</label>
                <input className="form-control" id="inicio" name="inicio" type="datetime-local"
                       value={reserva.inicio} onChange={cambiar} />
            </div>
            <div className="mb-3">
                <label className="form-label" htmlFor="fin">Fin</label>
                <input className="form-control" id="fin" name="fin" type="datetime-local"
                       value={reserva.fin} onChange={cambiar} />
            </div>
            <div className="mb-3">
                <label className="form-label" htmlFor="motivo">Motivo (opcional)</label>
                <textarea className="form-control" id="motivo" name="motivo"
                          value={reserva.motivo} onChange={cambiar} />
            </div>
            <button type="submit" className="btn btn-primary">{textoBoton}</button>
        </form>
    );
}

export default FormularioReserva;
