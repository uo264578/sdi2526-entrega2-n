const { coleccion, aObjectId } = require('../db');
const { ESTADO_RESERVA } = require('../constantes');

const reservas = () => coleccion('reservas');

module.exports = {
    /** Reservas de un usuario, opcionalmente solo las de un estado. */
    findReservasByUsuario: (dniUsuario, estado) =>
        reservas().find(estado ? { dniUsuario, estado } : { dniUsuario })
            .sort({ inicio: 1 }).toArray(),

    findReservaById: async (id) => {
        const _id = aObjectId(id);
        return _id ? reservas().findOne({ _id }) : null;
    },

    /**
     * Reservas activas de un espacio que se solapan con la franja [inicio, fin).
     * Dos franjas se solapan si cada una empieza antes de que termine la otra.
     * @param idExcluido reserva que no se tiene en cuenta (la que se está editando).
     */
    findSolapadas: (espacioId, inicio, fin, idExcluido) => {
        const filtro = {
            espacioId,
            estado: ESTADO_RESERVA.ACTIVA,
            inicio: { $lt: fin },
            fin: { $gt: inicio }
        };
        if (idExcluido) {
            filtro._id = { $ne: aObjectId(idExcluido) };
        }
        return reservas().find(filtro).sort({ inicio: 1 }).toArray();
    },

    findReservasFiltradas: (filtro) =>
        reservas().find(filtro).sort({ inicio: -1, _id: 1 }).toArray(),

    findReservasPaginadas: (filtro, pagina, porPagina) =>
        reservas().find(filtro)
            .sort({ inicio: -1, _id: 1 })
            .skip((pagina - 1) * porPagina)
            .limit(porPagina)
            .toArray(),

    countReservas: (filtro) => reservas().countDocuments(filtro),

    insertReserva: (reserva) => reservas().insertOne(reserva),

    insertManyReservas: (lista) => reservas().insertMany(lista),

    updateReserva: (id, datos) =>
        reservas().updateOne({ _id: aObjectId(id) }, { $set: datos }),

    cancelarReserva: (id) =>
        reservas().updateOne({ _id: aObjectId(id) }, { $set: { estado: ESTADO_RESERVA.CANCELADA } }),

    updateNombreEspacio: (espacioId, nombreEspacio) =>
        reservas().updateMany({ espacioId }, { $set: { nombreEspacio } })
};
