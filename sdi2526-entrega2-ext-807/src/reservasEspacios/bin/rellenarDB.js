const db = require('../modules/db');
const poblarBaseDeDatos = require('../modules/datosPrueba');

/** Regenera los datos de prueba sin arrancar la aplicación (npm run rellenar). */
db.conectar()
    .then(poblarBaseDeDatos)
    .catch((error) => {
        console.error('Error al poblar la base de datos:', error);
        process.exitCode = 1;
    })
    .finally(db.cerrar);
