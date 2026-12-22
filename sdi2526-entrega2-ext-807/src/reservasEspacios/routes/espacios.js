const express = require('express');
const router = express.Router();

const { requireStandardUser } = require('../modules/middlewares/authMiddleware');
const espaciosRepository = require('../modules/repositories/espaciosRepository');
const reservasRepository = require('../modules/repositories/reservasRepository');
const bloqueosRepository = require('../modules/repositories/bloqueosRepository');
const { esFechaValida } = require('../modules/fechas');
const { texto, asincrono } = require('../modules/peticiones');
const { TIPOS_ESPACIO } = require('../modules/constantes');

/** Carga en req.espacio el espacio de la URL; 404 si no existe o está desactivado. */
const cargarEspacioActivo = asincrono(async (req, res, next) => {
    req.espacio = await espaciosRepository.findEspacioById(req.params.id);
    if (!req.espacio || !req.espacio.activo) {
        return res.status(404).render('error', { status: 404, message: 'Espacio no encontrado.' });
    }
    next();
});

/**
 * Divide el rango consultado en franjas consecutivas, ocupadas o libres.
 * @param ocupadas reservas y bloqueos con {inicio, fin, estado}, en cualquier orden.
 */
function calcularFranjas(desde, hasta, ocupadas) {
    const franjas = [];
    let cursor = desde;

    for (const ocupada of ocupadas.sort((a, b) => a.inicio.localeCompare(b.inicio))) {
        if (ocupada.inicio > cursor) {
            franjas.push({ inicio: cursor, fin: ocupada.inicio, estado: 'Disponible' });
        }
        franjas.push(ocupada);
        cursor = ocupada.fin > cursor ? ocupada.fin : cursor;
    }
    if (cursor < hasta) {
        franjas.push({ inicio: cursor, fin: hasta, estado: 'Disponible' });
    }
    return franjas;
}

router.get('/espacios', requireStandardUser, asincrono(async (req, res) => {
    const tipo = texto(req.query.tipo);
    const capacidadMinima = parseInt(req.query.capacidadMinima, 10) || '';

    res.render('espacios', {
        espacios: await espaciosRepository.findEspaciosActivos({ tipo, capacidadMinima }),
        tipos: TIPOS_ESPACIO,
        tipo,
        capacidadMinima
    });
}));

router.get('/espacios/:id', requireStandardUser, cargarEspacioActivo, (req, res) => {
    res.render('detalleEspacio', { espacio: req.espacio });
});

router.get('/espacios/:id/disponibilidad', requireStandardUser, cargarEspacioActivo,
    asincrono(async (req, res) => {
        const fechaInicio = texto(req.query.fechaInicio);
        const fechaFin = texto(req.query.fechaFin);
        const datos = { espacio: req.espacio, fechaInicio, fechaFin };

        // Primera visita: solo se muestra el formulario
        if (!fechaInicio && !fechaFin) {
            return res.render('disponibilidadEspacio', datos);
        }
        if (!esFechaValida(fechaInicio) || !esFechaValida(fechaFin) || fechaInicio > fechaFin) {
            return res.status(400).render('disponibilidadEspacio', {
                ...datos,
                errores: ['Indique un rango válido: la fecha inicial no puede ser posterior a la final.']
            });
        }

        const desde = fechaInicio + 'T00:00';
        const hasta = fechaFin + 'T23:59';
        const [reservas, bloqueos] = await Promise.all([
            reservasRepository.findSolapadas(req.params.id, desde, hasta),
            bloqueosRepository.findSolapados(req.params.id, desde, hasta)
        ]);
        // No se pasa a la vista quién ha hecho cada reserva: es información de otro usuario
        const ocupadas = [
            ...reservas.map(({ inicio, fin }) => ({ inicio, fin, estado: 'Reservado' })),
            ...bloqueos.map(({ inicio, fin, motivo }) => ({ inicio, fin, motivo, estado: 'Bloqueado' }))
        ];
        res.render('disponibilidadEspacio', { ...datos, franjas: calcularFranjas(desde, hasta, ocupadas) });
    }));

module.exports = router;
