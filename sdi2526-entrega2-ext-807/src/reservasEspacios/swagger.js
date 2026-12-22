const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const { puerto } = require('../../../../../../../Downloads/sdi2526-entrega2-ext-n/sdi2526-entrega2-ext-n/config');

/** Documentación OpenAPI: se genera con los comentarios @openapi de routes/api. */
module.exports = swaggerJsdoc({
    failOnErrors: true,
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'API de reservas de espacios',
            version: '1.0.0',
            description: 'Las fechas se envían en hora local con el formato AAAA-MM-DDTHH:mm.'
        },
        servers: [{ url: `http://localhost:${puerto}` }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
            },
            parameters: {
                ReservaId: {
                    name: 'id', in: 'path', required: true, schema: { type: 'string' },
                    description: 'Identificador de la reserva'
                }
            },
            schemas: {
                Errores: {
                    type: 'object',
                    properties: { errores: { type: 'array', items: { type: 'string' } } }
                },
                Espacio: {
                    type: 'object',
                    properties: {
                        _id: { type: 'string' },
                        nombre: { type: 'string', example: 'Aula 101' },
                        tipo: { type: 'string', enum: ['Sala', 'Aula', 'Coworking'] },
                        ubicacion: { type: 'string' },
                        capacidad: { type: 'integer', minimum: 1 }
                    }
                },
                DatosReserva: {
                    type: 'object',
                    required: ['espacioId', 'inicio', 'fin'],
                    properties: {
                        espacioId: { type: 'string' },
                        inicio: { type: 'string', example: '2030-06-14T10:00' },
                        fin: { type: 'string', example: '2030-06-14T11:00' },
                        motivo: { type: 'string' }
                    }
                },
                Reserva: {
                    allOf: [
                        { $ref: '#/components/schemas/DatosReserva' },
                        {
                            type: 'object',
                            properties: {
                                _id: { type: 'string' },
                                dniUsuario: { type: 'string', example: '10000001S' },
                                nombreEspacio: { type: 'string' },
                                estado: { type: 'string', enum: ['ACTIVA', 'CANCELADA'] }
                            }
                        }
                    ]
                }
            },
            responses: {
                DatosInvalidos: {
                    description: 'Los datos no son válidos',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Errores' } } }
                },
                NoAutenticado: {
                    description: 'Falta el token, es inválido o ha expirado',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Errores' } } }
                },
                Prohibido: {
                    description: 'La reserva es de otro usuario, o el usuario no es estándar',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Errores' } } }
                },
                NoEncontrada: {
                    description: 'La reserva no existe',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Errores' } } }
                }
            }
        }
    },
    // glob solo admite "/" como separador, también en Windows
    apis: [path.join(__dirname, 'routes', 'api', '*.js').split(path.sep).join('/')]
});
