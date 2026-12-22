const { coleccion, aObjectId } = require('../db');

const espacios = () => coleccion('espacios');

module.exports = {
    findAllEspacios: () => espacios().find({}).sort({ nombre: 1 }).toArray(),

    /** Espacios activos; tipo y capacidadMinima son filtros opcionales. */
    findEspaciosActivos: ({ tipo, capacidadMinima } = {}) => {
        const filtro = { activo: true };
        if (tipo) {
            filtro.tipo = tipo;
        }
        if (capacidadMinima) {
            filtro.capacidad = { $gte: capacidadMinima };
        }
        return espacios().find(filtro).sort({ nombre: 1 }).toArray();
    },

    findEspacioById: async (id) => {
        const _id = aObjectId(id);
        return _id ? espacios().findOne({ _id }) : null;
    },

    /**
     * Busca otro espacio activo con el mismo nombre, sin distinguir mayúsculas.
     * @param idExcluido id del espacio que se está editando o activando (opcional).
     */
    findActivoByNombre: (nombre, idExcluido) => {
        const filtro = { nombre, activo: true };
        if (idExcluido) {
            filtro._id = { $ne: aObjectId(idExcluido) };
        }
        return espacios().findOne(filtro, { collation: { locale: 'es', strength: 2 } });
    },

    insertEspacio: (espacio) => espacios().insertOne(espacio),

    updateEspacio: (id, datos) =>
        espacios().updateOne({ _id: aObjectId(id) }, { $set: datos })
};
