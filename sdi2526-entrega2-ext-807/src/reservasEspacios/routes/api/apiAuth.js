const express = require('express');
const router = express.Router();

const usersRepository = require('../../modules/repositories/usersRepository');
const { generarToken } = require('../../modules/middlewares/jwtMiddleware');
const { comprobar } = require('../../modules/passwords');
const { texto, asincrono } = require('../../modules/peticiones');
const logger = require('../../modules/logger')('api');

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Autenticación]
 *     summary: Inicia sesión y devuelve un token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [dni, password]
 *             properties:
 *               dni: { type: string, example: 10000001S }
 *               password: { type: string, example: Us3r@1-PASSW }
 *     responses:
 *       200:
 *         description: Credenciales correctas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token: { type: string }
 *                 user:
 *                   type: object
 *                   properties:
 *                     dni: { type: string }
 *                     nombre: { type: string }
 *                     apellidos: { type: string }
 *                     rol: { type: string }
 *       400: { $ref: '#/components/responses/DatosInvalidos' }
 *       401:
 *         description: Credenciales incorrectas
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Errores' }
 */
router.post('/api/auth/login', asincrono(async (req, res) => {
    const dni = texto(req.body.dni).toUpperCase();
    const password = texto(req.body.password);

    if (!dni || !password) {
        return res.status(400).json({ errores: ['El DNI y la contraseña son obligatorios.'] });
    }
    const user = await usersRepository.findUserByDni(dni);
    if (!user || !(await comprobar(password, user.password))) {
        logger.warn(`Inicio de sesión fallido: ${JSON.stringify(dni)}`);
        return res.status(401).json({ errores: ['Inicio de sesión no correcto.'] });
    }
    logger.info(`Token generado para ${dni}`);
    res.status(200).json({
        token: generarToken(user),
        user: { dni: user.dni, nombre: user.nombre, apellidos: user.apellidos, rol: user.rol }
    });
}));

module.exports = router;
