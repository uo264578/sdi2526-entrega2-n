const jwt = require('jsonwebtoken');
const { secretoJWT, duracionToken } = require('../../../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/config');
const { ROLES } = require('../constantes');

const generarToken = (user) =>
    jwt.sign({ dni: user.dni, rol: user.rol }, secretoJWT, { expiresIn: duracionToken });

/** Exige un token válido en la cabecera "Authorization: Bearer <token>". */
function verifyToken(req, res, next) {
    const [tipo, token] = (req.headers.authorization || '').split(' ');

    if (tipo !== 'Bearer' || !token) {
        return res.status(401).json({ errores: ['Token no proporcionado.'] });
    }
    jwt.verify(token, secretoJWT, (err, user) => {
        if (err) {
            return res.status(401).json({ errores: ['Token inválido o expirado.'] });
        }
        req.user = user;
        next();
    });
}

/** Las reservas de la API son solo para usuarios estándar. Va después de verifyToken. */
function requireStandardToken(req, res, next) {
    if (req.user.rol !== ROLES.ESTANDAR) {
        return res.status(403).json({ errores: ['Solo los usuarios estándar pueden gestionar reservas.'] });
    }
    next();
}

module.exports = { generarToken, verifyToken, requireStandardToken };
