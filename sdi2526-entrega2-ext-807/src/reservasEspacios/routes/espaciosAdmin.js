const express = require('express');
const router = express.Router();

const { requireAdmin } = require('../modules/middlewares/authMiddleware');
const espaciosRepository = require('../modules/repositories/espaciosRepository');
const reservasRepository = require('../modules/repositories/reservasRepository');
const bloqueosRepository = require('../modules/repositories/bloqueosRepository');
const { validarEspacio } = require('../modules/validators/espacioValidator');
const { texto, asincrono } = require('../modules/peticiones');
const { TIPOS_ESPACIO } = require('../modules/constantes');
const logger = require('../modules/logger')('espacios');

/** Carga en req.espacio el espacio de la URL; 404 si no existe. */
const cargarEspacio = asincrono(async (req, res, next) => {
    req.espacio = await espaciosRepository.findEspacioById(req.params.id);
    if (!req.espacio) {
        return res.status(404).render('error', { status: 404, message: 'Espacio no encontrado.' });
    }
    next();
});

const leerFormulario = (body) => ({
    nombre: texto(body.nombre),
    tipo: texto(body.tipo),
    ubicacion: texto(body.ubicacion),
    capacidad: texto(body.capacidad),
    descripcion: texto(body.descripcion)
});

router.get('/admin/espacios', requireAdmin, asincrono(async (req, res) => {
    res.render('adminEspacios', { espacios: await espaciosRepository.findAllEspacios() });
}));

router.get('/admin/espacios/add', requireAdmin, (req, res) => {
    res.render('addEspacio', { tipos: TIPOS_ESPACIO });
});

router.post('/admin/espacios/add', requireAdmin, asincrono(async (req, res) => {
    const espacio = leerFormulario(req.body);

    const errores = await validarEspacio(espacio);
    if (errores.length > 0) {
        return res.status(400).render('addEspacio', { errores, espacio, tipos: TIPOS_ESPACIO });
    }
    await espaciosRepository.insertEspacio({
        ...espacio,
        capacidad: parseInt(espacio.capacidad, 10),
        activo: true
    });
    logger.info(`Espacio registrado: ${espacio.nombre}`);
    res.redirect('/admin/espacios');
}));

router.get('/admin/espacios/edit/:id', requireAdmin, cargarEspacio, (req, res) => {
    res.render('editEspacio', { espacio: req.espacio, tipos: TIPOS_ESPACIO });
});

router.post('/admin/espacios/edit/:id', requireAdmin, cargarEspacio, asincrono(async (req, res) => {
    const { id } = req.params;
    const espacio = leerFormulario(req.body);

    const errores = await validarEspacio(espacio, id);
    if (errores.length > 0) {
        return res.status(400).render('editEspacio', {
            errores,
            espacio: { ...espacio, _id: id },
            tipos: TIPOS_ESPACIO
        });
    }
    await espaciosRepository.updateEspacio(id, {
        ...espacio,
        capacidad: parseInt(espacio.capacidad, 10)
    });
    // Reservas y bloqueos guardan el nombre del espacio para mostrarlo en los listados
    if (espacio.nombre !== req.espacio.nombre) {
        await reservasRepository.updateNombreEspacio(id, espacio.nombre);
        await bloqueosRepository.updateNombreEspacio(id, espacio.nombre);
    }
    logger.info(`Espacio editado: ${espacio.nombre}`);
    res.redirect('/admin/espacios');
}));

router.post('/admin/espacios/desactivar/:id', requireAdmin, cargarEspacio, asincrono(async (req, res) => {
    await espaciosRepository.updateEspacio(req.params.id, { activo: false });
    logger.info(`Espacio desactivado: ${req.espacio.nombre}`);
    res.redirect('/admin/espacios');
}));

router.post('/admin/espacios/activar/:id', requireAdmin, cargarEspacio, asincrono(async (req, res) => {
    // Mientras estaba desactivado se pudo crear otro espacio con su nombre
    if (await espaciosRepository.findActivoByNombre(req.espacio.nombre, req.params.id)) {
        return res.status(400).render('adminEspacios', {
            errores: [`No se puede activar: ya existe otro espacio activo llamado "${req.espacio.nombre}".`],
            espacios: await espaciosRepository.findAllEspacios()
        });
    }
    await espaciosRepository.updateEspacio(req.params.id, { activo: true });
    logger.info(`Espacio activado: ${req.espacio.nombre}`);
    res.redirect('/admin/espacios');
}));

module.exports = router;
