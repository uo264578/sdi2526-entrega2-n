const { ROLES } = require('../constantes');
const logger = require('../logger')('seguridad');

/**
 * Crea un middleware que solo deja pasar a los usuarios con sesión y con el rol indicado.
 * Sin sesión redirige al login; con otro rol responde 403.
 */
function requireRol(rol) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login');
        }
        if (req.session.user.rol !== rol) {
            logger.warn(`Acceso denegado a ${req.session.user.dni}: ${req.method} ${req.originalUrl}`);
            return res.status(403).render('error', {
                status: 403,
                message: 'Acceso denegado. No tiene permisos para acceder a este recurso.'
            });
        }
        next();
    };
}

/** Login y registro solo están disponibles para usuarios no autenticados. */
function requireAnonimo(req, res, next) {
    if (req.session.user) {
        return res.redirect('/');
    }
    next();
}

module.exports = {
    requireAdmin: requireRol(ROLES.ADMIN),
    requireStandardUser: requireRol(ROLES.ESTANDAR),
    requireAnonimo
};
