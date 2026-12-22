const express = require('express');
const router = express.Router();

const { requireAnonimo } = require('../modules/middlewares/authMiddleware');
const usersRepository = require('../modules/repositories/usersRepository');
const { validarRegistro } = require('../modules/validators/usuarioValidator');
const { cifrar, comprobar } = require('../modules/passwords');
const { texto, asincrono } = require('../modules/peticiones');
const { ROLES } = require('../modules/constantes');
const logger = require('../modules/logger')('auth');

/** Abre una sesión nueva; cambiar el id evita la fijación de sesión. */
function iniciarSesion(req, res, next, user) {
    req.session.regenerate((err) => {
        if (err) {
            return next(err);
        }
        req.session.user = { dni: user.dni, nombre: user.nombre, rol: user.rol };
        res.redirect('/');
    });
}

// Página de inicio según el rol
router.get('/', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    res.redirect(req.session.user.rol === ROLES.ADMIN ? '/admin/reservas' : '/espacios');
});

router.get('/login', requireAnonimo, (req, res) => {
    res.render('login', {
        mensaje: req.query.logout === 'true' ? 'Ha cerrado sesión correctamente' : null
    });
});

router.post('/login', requireAnonimo, asincrono(async (req, res, next) => {
    const dni = texto(req.body.dni).toUpperCase();
    const password = texto(req.body.password);

    if (!dni || !password) {
        return res.status(400).render('login', { error: 'El DNI y la contraseña son obligatorios.', dni });
    }
    const user = await usersRepository.findUserByDni(dni);
    if (!user || !(await comprobar(password, user.password))) {
        logger.warn(`Inicio de sesión fallido: ${JSON.stringify(dni)}`);
        return res.status(401).render('login', { error: 'Credenciales incorrectas.', dni });
    }
    logger.info(`Inicio de sesión: ${dni}`);
    iniciarSesion(req, res, next, user);
}));

router.get('/signup', requireAnonimo, (req, res) => res.render('signup'));

router.post('/signup', requireAnonimo, asincrono(async (req, res, next) => {
    const { password, passwordConfirm } = req.body;
    const datos = {
        dni: texto(req.body.dni).toUpperCase(),
        nombre: texto(req.body.nombre),
        apellidos: texto(req.body.apellidos)
    };

    const errores = await validarRegistro({ ...datos, password, passwordConfirm });
    if (errores.length > 0) {
        return res.status(400).render('signup', { errores, ...datos });
    }

    const user = { ...datos, password: await cifrar(password), rol: ROLES.ESTANDAR };
    await usersRepository.insertUser(user);
    logger.info(`Usuario registrado: ${user.dni}`);
    iniciarSesion(req, res, next, user);
}));

router.get('/logout', (req, res, next) => {
    req.session.destroy((err) => (err ? next(err) : res.redirect('/login?logout=true')));
});

module.exports = router;
