/** Utilidades para tratar los datos de las peticiones. */
module.exports = {
    /**
     * Devuelve el valor como texto sin espacios alrededor. Todo lo que no sea texto se
     * convierte en cadena vacía: evita que un objeto como {"$ne": ""} llegue a una
     * consulta de Mongo (inyección NoSQL).
     */
    texto: (valor) => (typeof valor === 'string' ? valor.trim() : ''),

    /** Número de página recibido, limitado al rango [1, totalPaginas]. */
    pagina: (valor, totalPaginas) =>
        Math.min(Math.max(parseInt(valor, 10) || 1, 1), Math.max(totalPaginas, 1)),

    /**
     * Express 4 no captura los errores de los manejadores async: sin esto, un fallo en
     * la base de datos tiraría el servidor. Los envía al manejador de errores de app.js.
     */
    asincrono: (manejador) => (req, res, next) =>
        Promise.resolve(manejador(req, res, next)).catch(next)
};
