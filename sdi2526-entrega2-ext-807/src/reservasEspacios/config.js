/**
 * Configuración de la aplicación. Los valores por defecto permiten arrancar en local
 * sin configurar nada; todos se pueden sobrescribir con variables de entorno.
 */
module.exports = {
    puerto: process.env.PORT || 8081,
    mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017',
    nombreDB: process.env.MONGO_DB || 'reservasDB',
    secretoSesion: process.env.SESSION_SECRET || 'sdi-reservas-espacios-sesion',
    secretoJWT: process.env.JWT_SECRET || 'sdi-reservas-espacios-jwt',
    duracionToken: '2h',
    origenCliente: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    // La base de datos se regenera en cada arranque salvo que RESET_DB sea 'false'
    regenerarDB: process.env.RESET_DB !== 'false',
    elementosPorPagina: 5
};
