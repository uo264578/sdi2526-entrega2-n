const express = require('express');
const router = express.Router();

const { requireAdmin } = require('../modules/middlewares/authMiddleware');
const bloqueosRepository = require('../modules/repositories/bloqueosRepository');
const espaciosRepository = require('../modules/repositories/espaciosRepository');
const { validarBloqueo } = require('../modules/validators/reservaValidator');
const { texto, asincrono } = require('../modules/peticiones');
const { ESTADO_BLOQUEO } = require('../modules/constantes');
const logger = require('../modules/logger')('bloqueos');

router.get('/admin/bloqueos', requireAdmin, asincrono(async (req, res) => {
    res.render('adminBloqueos', { bloqueos: await bloqueosRepository.findAllBloqueos() });
}));

router.get('/admin/bloqueos/add', requireAdmin, asincrono(async (req, res) => {
    res.render('addBloqueo', { espacios: await espaciosRepository.findAllEspacios() });
}));

router.post('/admin/bloqueos/add', requireAdmin, asincrono(async (req, res) => {
    const bloqueo = {
        espacioId: texto(req.body.espacioId),
        inicio: texto(req.body.inicio),
        fin: texto(req.body.fin),
        motivo: texto(req.body.motivo)
    };

    const { errores, espacio } = await validarBloqueo(bloqueo);
    if (errores.length > 0) {
        return res.status(400).render('addBloqueo', {
            errores,
            bloqueo,
            espacios: await espaciosRepository.findAllEspacios()
        });
    }
    await bloqueosRepository.insertBloqueo({
        ...bloqueo,
        nombreEspacio: espacio.nombre,
        estado: ESTADO_BLOQUEO.ACTIVO
    });
    logger.info(`Bloqueo creado en ${espacio.nombre}: ${bloqueo.inicio} - ${bloqueo.fin}`);
    res.redirect('/admin/bloqueos');
}));

router.post('/admin/bloqueos/cancelar/:id', requireAdmin, asincrono(async (req, res) => {
    if (!(await bloqueosRepository.findBloqueoById(req.params.id))) {
        return res.status(404).render('error', { status: 404, message: 'Bloqueo no encontrado.' });
    }
    await bloqueosRepository.cancelarBloqueo(req.params.id);
    logger.info(`Bloqueo cancelado: ${req.params.id}`);
    res.redirect('/admin/bloqueos');
}));

module.exports = router;
