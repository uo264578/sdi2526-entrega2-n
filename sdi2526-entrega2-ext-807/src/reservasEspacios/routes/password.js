const express = require('express');
const router = express.Router();

const { requireStandardUser } = require('../modules/middlewares/authMiddleware');
const usersRepository = require('../modules/repositories/usersRepository');
const { validarPassword } = require('../modules/validators/usuarioValidator');
const { cifrar } = require('../modules/passwords');
const { asincrono } = require('../modules/peticiones');
const logger = require('../modules/logger')('auth');

router.get('/usuarios/password', requireStandardUser, (req, res) => res.render('changePassword'));

router.post('/usuarios/password', requireStandardUser, asincrono(async (req, res) => {
    const { password, passwordConfirm } = req.body;

    const errores = validarPassword(password, passwordConfirm);
    if (errores.length > 0) {
        return res.status(400).render('changePassword', { errores });
    }
    await usersRepository.updatePasswordByDni(req.session.user.dni, await cifrar(password));
    logger.info(`Contraseña modificada: ${req.session.user.dni}`);
    res.render('changePassword', { mensaje: 'Contraseña modificada correctamente.' });
}));

module.exports = router;
