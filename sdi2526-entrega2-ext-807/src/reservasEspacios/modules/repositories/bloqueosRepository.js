const { coleccion, aObjectId } = require('../db');
const { ESTADO_BLOQUEO } = require('../constantes');

const bloqueos = () => coleccion('bloqueos');

module.exports = {
    findAllBloqueos: () => bloqueos().find({}).sort({ inicio: -1 }).toArray(),

    findBloqueoById: async (id) => {
        const _id = aObjectId(id);
        return _id ? bloqueos().findOne({ _id }) : null;
    },

    /** Bloqueos activos de un espacio que se solapan con la franja [inicio, fin). */
    findSolapados: (espacioId, inicio, fin) =>
        bloqueos().find({
            espacioId,
            estado: ESTADO_BLOQUEO.ACTIVO,
            inicio: { $lt: fin },
            fin: { $gt: inicio }
        }).sort({ inicio: 1 }).toArray(),

    insertBloqueo: (bloqueo) => bloqueos().insertOne(bloqueo),

    cancelarBloqueo: (id) =>
        bloqueos().updateOne({ _id: aObjectId(id) }, { $set: { estado: ESTADO_BLOQUEO.CANCELADO } }),

    updateNombreEspacio: (espacioId, nombreEspacio) =>
        bloqueos().updateMany({ espacioId }, { $set: { nombreEspacio } })
};
