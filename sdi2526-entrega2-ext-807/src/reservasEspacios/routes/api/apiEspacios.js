const express = require('express');
const router = express.Router();

const { verifyToken } = require('../../modules/middlewares/jwtMiddleware');
const espaciosRepository = require('../../modules/repositories/espaciosRepository');
const { asincrono } = require('../../modules/peticiones');

/**
 * @openapi
 * /api/espacios:
 *   get:
 *     tags: [Espacios]
 *     summary: Lista los espacios activos, los que se pueden reservar
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Espacios activos ordenados por nombre
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 espacios:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Espacio' }
 *       401: { $ref: '#/components/responses/NoAutenticado' }
 */
router.get('/api/espacios', verifyToken, asincrono(async (req, res) => {
    res.status(200).json({ espacios: await espaciosRepository.findEspaciosActivos() });
}));

module.exports = router;
