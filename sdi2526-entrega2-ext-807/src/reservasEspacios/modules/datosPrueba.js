const { coleccion } = require('./db');
const { cifrar } = require('./passwords');
const { aTexto } = require('./fechas');
const { ROLES, ESTADO_RESERVA, ESTADO_BLOQUEO } = require('./constantes');
const logger = require('./logger')('datosPrueba');

const DNIS = [
    '10000001S', '10000002Q', '10000003V', '10000004H', '10000005L',
    '10000006C', '10000007K', '10000008E', '10000009T', '10000010R',
    '10000011W', '10000012A', '10000013G', '10000014M', '10000015Y'
];

const ESPACIOS = [
    ['Sala Asturias', 'Sala', 'Edificio A, planta 1', 10, true],
    ['Sala Cantábrico', 'Sala', 'Edificio A, planta 2', 6, true],
    ['Sala Naranco', 'Sala', 'Edificio B, planta 1', 20, true],
    ['Aula 101', 'Aula', 'Edificio C, planta 1', 40, true],
    ['Aula 102', 'Aula', 'Edificio C, planta 1', 60, true],
    ['Coworking Norte', 'Coworking', 'Edificio D, planta baja', 1, true],
    ['Coworking Sur', 'Coworking', 'Edificio D, planta baja', 4, true],
    ['Aula 201 (en obras)', 'Aula', 'Edificio C, planta 2', 30, false]
];

/** Fecha y hora a "dias" días de hoy. Las fechas son relativas para que no caduquen. */
function dentroDe(dias, hora) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    fecha.setHours(hora, 0, 0, 0);
    return aTexto(fecha);
}

async function crearUsuarios() {
    const estandar = DNIS.map((dni, i) => ({
        dni,
        nombre: `Usuario${i + 1}`,
        apellidos: `Apellido${i + 1}`,
        password: `Us3r@${i + 1}-PASSW`,
        rol: ROLES.ESTANDAR
    }));
    const admin = {
        dni: '12345678Z',
        nombre: 'Administrador',
        apellidos: 'Principal',
        password: '@Dm1n1str@D0r',
        rol: ROLES.ADMIN
    };
    return Promise.all([admin, ...estandar].map(async (usuario) =>
        ({ ...usuario, password: await cifrar(usuario.password) })));
}

/**
 * Cinco reservas por usuario: una pasada, tres futuras y una cancelada. Cada reserva cae
 * en un día distinto, así que nunca se solapan entre ellas.
 */
function crearReservas(espacios) {
    return DNIS.flatMap((dniUsuario, u) => [0, 1, 2, 3, 4].map((r) => {
        const espacio = espacios[(u + r) % espacios.length];
        const dia = r === 0 ? -(u + 1) : u * 4 + r + 1;
        return {
            dniUsuario,
            espacioId: espacio._id.toString(),
            nombreEspacio: espacio.nombre,
            inicio: dentroDe(dia, 10),
            fin: dentroDe(dia, 12),
            motivo: `Reserva ${r + 1} de Usuario${u + 1}`,
            estado: r === 4 ? ESTADO_RESERVA.CANCELADA : ESTADO_RESERVA.ACTIVA
        };
    }));
}

/** Los bloqueos son por la tarde, para que no choquen con las reservas de la mañana. */
function crearBloqueos(espacios) {
    return [
        [espacios[0], 5, 'Revisión del proyector', ESTADO_BLOQUEO.ACTIVO],
        [espacios[3], 8, 'Pintura', ESTADO_BLOQUEO.ACTIVO],
        [espacios[5], 10, 'Limpieza a fondo', ESTADO_BLOQUEO.CANCELADO]
    ].map(([espacio, dia, motivo, estado]) => ({
        espacioId: espacio._id.toString(),
        nombreEspacio: espacio.nombre,
        inicio: dentroDe(dia, 16),
        fin: dentroDe(dia, 19),
        motivo,
        estado
    }));
}

/** Borra el contenido de la base de datos y vuelve a crear los datos de prueba. */
module.exports = async function poblarBaseDeDatos() {
    const colecciones = ['usuarios', 'espacios', 'reservas', 'bloqueos'];
    await Promise.all(colecciones.map((nombre) => coleccion(nombre).deleteMany({})));

    const espacios = ESPACIOS.map(([nombre, tipo, ubicacion, capacidad, activo]) =>
        ({ nombre, tipo, ubicacion, capacidad, activo, descripcion: `${tipo} para ${capacidad} personas` }));
    await coleccion('espacios').insertMany(espacios); // añade el _id a cada espacio

    await coleccion('usuarios').insertMany(await crearUsuarios());
    await coleccion('reservas').insertMany(crearReservas(espacios.filter((e) => e.activo)));
    await coleccion('bloqueos').insertMany(crearBloqueos(espacios));
    logger.info('Base de datos poblada con los datos de prueba.');
};
