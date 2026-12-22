const { MongoClient, ObjectId } = require('mongodb');
const { mongoUri, nombreDB } = require('../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/config');

// Un único cliente (y su pool de conexiones) para todos los repositorios
const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });

module.exports = {
    /** Abre la conexión y crea los índices. Se llama una sola vez, al arrancar. */
    conectar: async () => {
        await client.connect();
        const db = client.db(nombreDB);
        await db.collection('usuarios').createIndex({ dni: 1 }, { unique: true });
        await db.collection('reservas').createIndex({ espacioId: 1, estado: 1, inicio: 1 });
        await db.collection('bloqueos').createIndex({ espacioId: 1, estado: 1, inicio: 1 });
    },

    cerrar: () => client.close(),

    coleccion: (nombre) => client.db(nombreDB).collection(nombre),

    /**
     * Convierte un id recibido en una petición en ObjectId.
     * @returns {ObjectId|null} null si no tiene el formato correcto.
     */
    aObjectId: (id) => (/^[0-9a-f]{24}$/i.test(String(id)) ? new ObjectId(String(id)) : null)
};
