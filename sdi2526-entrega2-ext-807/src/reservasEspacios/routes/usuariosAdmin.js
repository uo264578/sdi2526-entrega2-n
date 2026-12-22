const express = require('express');
const router = express.Router();

const { requireAdmin } = require('../modules/middlewares/authMiddleware');
const usersRepository = require('../modules/repositories/usersRepository');
const { pagina, asincrono } = require('../modules/peticiones');
const { elementosPorPagina } = require('../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/config');

router.get('/admin/usuarios', requireAdmin, asincrono(async (req, res) => {
    const totalPaginas = Math.ceil(await usersRepository.countUsers() / elementosPorPagina);
    const paginaActual = pagina(req.query.pagina, totalPaginas);

    res.render('adminUsuarios', {
        usuarios: await usersRepository.findUsersPaginated(paginaActual, elementosPorPagina),
        paginaActual,
        totalPaginas
    });
}));

module.exports = router;
