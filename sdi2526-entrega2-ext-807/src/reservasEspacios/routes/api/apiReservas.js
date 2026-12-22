const express = require('express');
const router = express.Router();

const { verifyToken, requireStandardToken } = require('../../modules/middlewares/jwtMiddleware');
const reservasRepository = require('../../modules/repositories/reservasRepository');
const { validarReserva } = require('../../modules/validators/reservaValidator');
const { esFechaValida, sumarFrecuencia } = require('../../modules/fechas');
const { texto, asincrono } = require('../../modules/peticiones');
const { ESTADO_RESERVA, FRECUENCIAS } = require('../../modules/constantes');
const logger = require('../../modules/logger')('api');

const REPETICIONES_POR_DEFECTO = 4;
const MAX_REPETICIONES = 366;

// Todas las rutas de reservas necesitan un token de usuario estándar
router.use('/api/reservas', verifyToken, requireStandardToken);

const leerReserva = (body) => ({
    espacioId: texto(body.espacioId),
    inicio: texto(body.inicio),
    fin: texto(body.fin),
    motivo: texto(body.motivo)
});

/** Carga en req.reserva la reserva de la URL y comprueba que es del usuario del token. */
const cargarReservaPropia = asincrono(async (req, res, next) => {
    req.reserva = await reservasRepository.findReservaById(req.params.id);

    if (!req.reserva) {
        return res.status(404).json({ errores: ['Reserva no encontrada.'] });
    }
    if (req.reserva.dniUsuario !== req.user.dni) {
        logger.warn(`${req.user.dni} ha intentado acceder a la reserva ajena ${req.params.id}`);
        return res.status(403).json({ errores: ['La reserva pertenece a otro usuario.'] });
    }
    next();
});

/** Solo se pueden cancelar, editar o repetir reservas activas. Va tras cargarReservaPropia. */
function exigirActiva(req, res, next) {
    if (req.reserva.estado !== ESTADO_RESERVA.ACTIVA) {
        return res.status(400).json({ errores: ['La reserva está cancelada.'] });
    }
    next();
}

/**
 * @openapi
 * /api/reservas:
 *   get:
 *     tags: [Reservas]
 *     summary: Lista las reservas del usuario autenticado
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - name: estado
 *         in: query
 *         description: Devuelve solo las reservas con este estado
 *         schema: { type: string, enum: [ACTIVA, CANCELADA] }
 *     responses:
 *       200:
 *         description: Reservas propias ordenadas por fecha de inicio
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reservas:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Reserva' }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 */
router.get('/api/reservas', asincrono(async (req, res) => {
    const { estado } = req.query;

    if (estado && !Object.values(ESTADO_RESERVA).includes(estado)) {
        return res.status(400).json({ errores: ['El estado debe ser ACTIVA o CANCELADA.'] });
    }
    res.status(200).json({
        reservas: await reservasRepository.findReservasByUsuario(req.user.dni, estado)
    });
}));

/**
 * @openapi
 * /api/reservas/{id}:
 *   get:
 *     tags: [Reservas]
 *     summary: Obtiene una reserva propia
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ReservaId' }]
 *     responses:
 *       200:
 *         description: Datos de la reserva
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reserva: { $ref: '#/components/schemas/Reserva' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 *       404: { $ref: '#/components/responses/NoEncontrada' }
 */
router.get('/api/reservas/:id', cargarReservaPropia, (req, res) => {
    res.status(200).json({ reserva: req.reserva });
});

/**
 * @openapi
 * /api/reservas:
 *   post:
 *     tags: [Reservas]
 *     summary: Registra una reserva
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DatosReserva' }
 *     responses:
 *       201:
 *         description: Reserva creada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje: { type: string }
 *                 reserva: { $ref: '#/components/schemas/Reserva' }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 */
router.post('/api/reservas', asincrono(async (req, res) => {
    const datos = leerReserva(req.body);

    const { errores, espacio } = await validarReserva(datos);
    if (errores.length > 0) {
        return res.status(400).json({ errores });
    }
    const reserva = {
        ...datos,
        dniUsuario: req.user.dni,
        nombreEspacio: espacio.nombre,
        estado: ESTADO_RESERVA.ACTIVA
    };
    await reservasRepository.insertReserva(reserva); // añade el _id a la reserva
    logger.info(`Reserva ${reserva._id} creada por ${req.user.dni}`);
    res.status(201).json({ mensaje: 'Reserva creada correctamente.', reserva });
}));

/**
 * @openapi
 * /api/reservas/{id}:
 *   put:
 *     tags: [Reservas]
 *     summary: Edita una reserva propia activa
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ReservaId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DatosReserva' }
 *     responses:
 *       200:
 *         description: Reserva modificada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje: { type: string }
 *                 reserva: { $ref: '#/components/schemas/Reserva' }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 *       404: { $ref: '#/components/responses/NoEncontrada' }
 */
router.put('/api/reservas/:id', cargarReservaPropia, exigirActiva, asincrono(async (req, res) => {
    const datos = leerReserva(req.body);

    const { errores, espacio } = await validarReserva(datos, req.params.id);
    if (errores.length > 0) {
        return res.status(400).json({ errores });
    }
    const cambios = { ...datos, nombreEspacio: espacio.nombre };
    await reservasRepository.updateReserva(req.params.id, cambios);
    logger.info(`Reserva ${req.params.id} editada por ${req.user.dni}`);
    res.status(200).json({
        mensaje: 'Reserva editada correctamente.',
        reserva: { ...req.reserva, ...cambios }
    });
}));

/**
 * @openapi
 * /api/reservas/{id}:
 *   delete:
 *     tags: [Reservas]
 *     summary: Cancela una reserva propia
 *     description: La reserva no se borra; queda registrada con estado CANCELADA y libera el espacio.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ReservaId' }]
 *     responses:
 *       200:
 *         description: Reserva cancelada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje: { type: string }
 *                 reserva: { $ref: '#/components/schemas/Reserva' }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 *       404: { $ref: '#/components/responses/NoEncontrada' }
 */
router.delete('/api/reservas/:id', cargarReservaPropia, exigirActiva, asincrono(async (req, res) => {
    await reservasRepository.cancelarReserva(req.params.id);
    logger.info(`Reserva ${req.params.id} cancelada por ${req.user.dni}`);
    res.status(200).json({
        mensaje: 'Reserva cancelada correctamente.',
        reserva: { ...req.reserva, estado: ESTADO_RESERVA.CANCELADA }
    });
}));

/**
 * Calcula las repeticiones de una reserva base, sin incluir la propia base.
 * @param fechaFin último día en el que puede empezar una repetición. Si no se indica se
 *                 crean REPETICIONES_POR_DEFECTO.
 */
function calcularRepeticiones(base, frecuencia, fechaFin) {
    const repeticiones = [];
    const maximo = fechaFin ? MAX_REPETICIONES + 1 : REPETICIONES_POR_DEFECTO;

    for (let n = 1; n <= maximo; n++) {
        const inicio = sumarFrecuencia(base.inicio, frecuencia, n);
        if (fechaFin && inicio > fechaFin + 'T23:59') {
            break;
        }
        repeticiones.push({
            espacioId: base.espacioId,
            inicio,
            fin: sumarFrecuencia(base.fin, frecuencia, n),
            motivo: base.motivo
        });
    }
    return repeticiones;
}

/**
 * @openapi
 * /api/reservas/{id}/recurrentes:
 *   post:
 *     tags: [Reservas]
 *     summary: Repite una reserva propia con la frecuencia indicada
 *     description: Si alguna de las repeticiones no es válida no se crea ninguna.
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ $ref: '#/components/parameters/ReservaId' }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [frecuencia]
 *             properties:
 *               frecuencia: { type: string, enum: [DIARIA, SEMANAL, MENSUAL, ANUAL] }
 *               fechaFinRecurrencia:
 *                 type: string
 *                 example: '2030-07-14'
 *                 description: Último día de la recurrencia (AAAA-MM-DD). Si se omite se crean 4 repeticiones.
 *     responses:
 *       201:
 *         description: Reservas creadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje: { type: string }
 *                 total: { type: integer }
 *                 reservas:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Reserva' }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 *       403: { $ref: '#/components/responses/Prohibido' }
 *       404: { $ref: '#/components/responses/NoEncontrada' }
 */
router.post('/api/reservas/:id/recurrentes', cargarReservaPropia, exigirActiva, asincrono(async (req, res) => {
    const base = req.reserva;
    const frecuencia = texto(req.body.frecuencia);
    const fechaFin = texto(req.body.fechaFinRecurrencia);

    if (!FRECUENCIAS.includes(frecuencia)) {
        return res.status(400).json({ errores: [`La frecuencia debe ser una de: ${FRECUENCIAS.join(', ')}.`] });
    }
    if (fechaFin && !esFechaValida(fechaFin)) {
        return res.status(400).json({ errores: ['La fecha de fin de la recurrencia no es válida (AAAA-MM-DD).'] });
    }

    const repeticiones = calcularRepeticiones(base, frecuencia, fechaFin);
    if (repeticiones.length === 0) {
        return res.status(400).json({
            errores: ['La fecha de fin es anterior a la primera repetición: no se crearía ninguna reserva.']
        });
    }
    if (repeticiones.length > MAX_REPETICIONES) {
        return res.status(400).json({ errores: [`No se pueden crear más de ${MAX_REPETICIONES} repeticiones.`] });
    }
    // Una reserva de varios días repetida a diario se solaparía consigo misma
    if (base.fin > repeticiones[0].inicio) {
        return res.status(400).json({
            errores: ['La reserva dura más que la frecuencia elegida: las repeticiones se solapan entre sí.']
        });
    }

    // Se validan todas antes de insertar ninguna
    for (const repeticion of repeticiones) {
        const { errores } = await validarReserva(repeticion);
        if (errores.length > 0) {
            return res.status(400).json({
                errores: [
                    `No se ha creado ninguna reserva: hay un problema con la del ${repeticion.inicio.replace('T', ' ')}.`,
                    ...errores
                ]
            });
        }
    }

    const reservas = repeticiones.map((repeticion) => ({
        ...repeticion,
        dniUsuario: req.user.dni,
        nombreEspacio: base.nombreEspacio,
        estado: ESTADO_RESERVA.ACTIVA,
        reservaBaseId: req.params.id,
        frecuencia
    }));
    await reservasRepository.insertManyReservas(reservas); // añade el _id a cada reserva
    logger.info(`${reservas.length} reservas recurrentes creadas por ${req.user.dni}`);
    res.status(201).json({
        mensaje: 'Reservas recurrentes creadas correctamente.',
        total: reservas.length,
        reservas
    });
}));

module.exports = router;
