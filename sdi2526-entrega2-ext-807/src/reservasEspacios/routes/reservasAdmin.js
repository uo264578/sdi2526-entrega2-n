const express = require('express');
const router = express.Router();

const { requireAdmin } = require('../modules/middlewares/authMiddleware');
const reservasRepository = require('../modules/repositories/reservasRepository');
const espaciosRepository = require('../modules/repositories/espaciosRepository');
const { esFechaValida, formatear } = require('../modules/fechas');
const { texto, pagina, asincrono } = require('../modules/peticiones');
const { elementosPorPagina } = require('../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/config');

/**
 * Lee los filtros de la URL. Lo comparten el listado y la exportación a CSV.
 * @returns valores para volver a rellenar el formulario, consulta de Mongo y errores.
 */
function leerFiltros(query) {
    const valores = {
        espacioId: texto(query.espacioId),
        fechaInicio: texto(query.fechaInicio),
        fechaFin: texto(query.fechaFin)
    };
    const { espacioId, fechaInicio, fechaFin } = valores;

    if ((fechaInicio && !esFechaValida(fechaInicio)) || (fechaFin && !esFechaValida(fechaFin))) {
        return { valores, consulta: {}, errores: ['Las fechas del filtro no son válidas.'] };
    }
    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
        return { valores, consulta: {}, errores: ['La fecha "Desde" no puede ser posterior a "Hasta".'] };
    }

    // Se buscan las reservas que ocupan algún momento del rango, con ambos días incluidos
    const consulta = {};
    if (espacioId) {
        consulta.espacioId = espacioId;
    }
    if (fechaInicio) {
        consulta.fin = { $gt: fechaInicio + 'T00:00' };
    }
    if (fechaFin) {
        consulta.inicio = { $lte: fechaFin + 'T23:59' };
    }
    return { valores, consulta, errores: [] };
}

/**
 * Prepara un valor para el CSV. Las comillas interiores se duplican, y se antepone una comilla
 * simple a los textos que Excel interpretaría como fórmulas (=, +, -, @).
 */
function celdaCSV(valor) {
    const contenido = String(valor || '').replace(/"/g, '""');
    return `"${/^[=+\-@\t\r]/.test(contenido) ? "'" : ''}${contenido}"`;
}

router.get('/admin/reservas', requireAdmin, asincrono(async (req, res) => {
    const { valores, consulta, errores } = leerFiltros(req.query);
    const total = errores.length > 0 ? 0 : await reservasRepository.countReservas(consulta);
    const totalPaginas = Math.ceil(total / elementosPorPagina);
    const paginaActual = pagina(req.query.pagina, totalPaginas);

    res.status(errores.length > 0 ? 400 : 200).render('adminReservas', {
        ...valores,
        errores,
        reservas: total === 0 ? []
            : await reservasRepository.findReservasPaginadas(consulta, paginaActual, elementosPorPagina),
        espacios: await espaciosRepository.findAllEspacios(),
        total,
        paginaActual,
        totalPaginas,
        filtros: new URLSearchParams(valores).toString()
    });
}));

router.get('/admin/reservas/csv', requireAdmin, asincrono(async (req, res) => {
    const { consulta, errores } = leerFiltros(req.query);
    if (errores.length > 0) {
        return res.status(400).render('error', { status: 400, message: errores[0] });
    }

    const reservas = await reservasRepository.findReservasFiltradas(consulta);
    const filas = [
        ['Espacio', 'Usuario', 'Inicio', 'Fin', 'Estado', 'Motivo'],
        ...reservas.map((r) =>
            [r.nombreEspacio, r.dniUsuario, formatear(r.inicio), formatear(r.fin), r.estado, r.motivo])
    ];
    // Punto y coma y BOM: así el Excel en español separa bien las columnas y muestra los acentos
    res.type('text/csv; charset=utf-8')
        .attachment('reservas.csv')
        .send('\uFEFF' + filas.map((fila) => fila.map(celdaCSV).join(';')).join('\r\n'));
}));

module.exports = router;
