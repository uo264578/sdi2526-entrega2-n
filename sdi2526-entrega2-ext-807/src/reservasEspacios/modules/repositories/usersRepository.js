const { coleccion } = require('../db');

const usuarios = () => coleccion('usuarios');

module.exports = {
    findUserByDni: (dni) => usuarios().findOne({ dni }),

    insertUser: (user) => usuarios().insertOne(user),

    updatePasswordByDni: (dni, password) =>
        usuarios().updateOne({ dni }, { $set: { password } }),

    /** Página de usuarios ordenada por DNI, sin incluir la contraseña. */
    findUsersPaginated: (pagina, porPagina) =>
        usuarios().find({}, { projection: { password: 0 } })
            .sort({ dni: 1 })
            .skip((pagina - 1) * porPagina)
            .limit(porPagina)
            .toArray(),

    countUsers: () => usuarios().countDocuments()
};
