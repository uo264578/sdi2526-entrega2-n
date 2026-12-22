const express = require('express');
const router = express.Router();

const { requireStandardUser } = require('../modules/middlewares/authMiddleware');
const reservasRepository = require('../modules/repositories/reservasRepository');
const espaciosRepository = require('../modules/repositories/espaciosRepository');
const { validarReserva } = require('../modules/validators/reservaValidator');
const { texto, asincrono } = require('../modules/peticiones');
const { ESTADO_RESERVA } = require('../modules/constantes');
const logger = require('../modules/logger')('reservas');

router.get('/reservas/mis-reservas', requireStandardUser, asincrono(async (req, res) => {
    const reservas = await reservasRepository.findReservasByUsuario(req.session.user.dni);
    res.render('misReservas', { reservas });
}));

router.get('/reservas/add/:espacioId', requireStandardUser, asincrono(async (req, res) => {
    const espacio = await espaciosRepository.findEspacioById(req.params.espacioId);

    if (!espacio) {
        return res.status(404).render('error', { status: 404, message: 'Espacio no encontrado.' });
    }
    if (!espacio.activo) {
        return res.status(400).render('error', {
            status: 400,
            message: 'No se puede reservar un espacio desactivado.'
        });
    }
    res.render('addReserva', { espacio });
}));

router.post('/reservas/add/:espacioId', requireStandardUser, asincrono(async (req, res) => {
    const reserva = {
        espacioId: req.params.espacioId,
        inicio: texto(req.body.inicio),
        fin: texto(req.body.fin),
        motivo: texto(req.body.motivo)
    };

    const { errores, espacio } = await validarReserva(reserva);
    if (!espacio) {
        return res.status(404).render('error', { status: 404, message: 'Espacio no encontrado.' });
    }
    if (errores.length > 0) {
        return res.status(400).render('addReserva', { errores, espacio, reserva });
    }

    await reservasRepository.insertReserva({
        ...reserva,
        dniUsuario: req.session.user.dni,
        nombreEspacio: espacio.nombre,
        estado: ESTADO_RESERVA.ACTIVA
    });
    logger.info(`Reserva creada por ${req.session.user.dni} en ${espacio.nombre}`);
    res.redirect('/reservas/mis-reservas');
}));

router.post('/reservas/cancelar/:id', requireStandardUser, asincrono(async (req, res) => {
    const { dni } = req.session.user;
    const reserva = await reservasRepository.findReservaById(req.params.id);

    if (!reserva) {
        return res.status(404).render('error', { status: 404, message: 'Reserva no encontrada.' });
    }
    // Sin esta comprobación cualquiera podría cancelar reservas ajenas cambiando el id (IDOR)
    if (reserva.dniUsuario !== dni) {
        logger.warn(`${dni} ha intentado cancelar la reserva ajena ${req.params.id}`);
        return res.status(403).render('error', {
            status: 403,
            message: 'Acceso denegado. No puede cancelar una reserva de otro usuario.'
        });
    }
    await reservasRepository.cancelarReserva(req.params.id);
    logger.info(`Reserva ${req.params.id} cancelada por ${dni}`);
    res.redirect('/reservas/mis-reservas');
}));

module.exports = router;
