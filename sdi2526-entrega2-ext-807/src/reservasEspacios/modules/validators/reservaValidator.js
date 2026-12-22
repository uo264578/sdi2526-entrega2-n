const espaciosRepository = require('../repositories/espaciosRepository');
const reservasRepository = require('../repositories/reservasRepository');
const bloqueosRepository = require('../repositories/bloqueosRepository');
const { esFechaHoraValida, ahora } = require('../fechas');

/** Comprobaciones comunes a reservas y bloqueos: fechas correctas e inicio anterior a fin. */
function validarFranja(inicio, fin) {
    if (!inicio || !fin) {
        return ['Las fechas de inicio y fin son obligatorias.'];
    }
    if (!esFechaHoraValida(inicio) || !esFechaHoraValida(fin)) {
        return ['Las fechas no tienen un formato válido (AAAA-MM-DDTHH:mm).'];
    }
    if (inicio >= fin) {
        return ['La fecha de inicio debe ser anterior a la fecha de fin.'];
    }
    return [];
}

/**
 * Valida una reserva. La usan tanto la aplicación web como la API REST, para que las
 * reglas sean las mismas en las dos.
 * @param idEditada id de la reserva si se está editando, para que no choque consigo misma.
 * @returns {Promise<{errores: string[], espacio: Object|null}>}
 */
async function validarReserva({ espacioId, inicio, fin }, idEditada) {
    const errores = validarFranja(inicio, fin);
    const espacio = await espaciosRepository.findEspacioById(espacioId);

    if (!espacio) {
        errores.push(espacioId ? 'El espacio seleccionado no existe.' : 'El espacio es obligatorio.');
    } else if (!espacio.activo) {
        errores.push('No se puede reservar un espacio desactivado.');
    }
    if (errores.length > 0) {
        return { errores, espacio };
    }

    if (inicio < ahora()) {
        errores.push('No se pueden hacer reservas en el pasado.');
    }
    if ((await reservasRepository.findSolapadas(espacioId, inicio, fin, idEditada)).length > 0) {
        errores.push('La reserva se solapa con otra reserva activa.');
    }
    if ((await bloqueosRepository.findSolapados(espacioId, inicio, fin)).length > 0) {
        errores.push('La reserva se solapa con un bloqueo de mantenimiento activo.');
    }
    return { errores, espacio };
}

/** Valida un bloqueo de mantenimiento. Devuelve lo mismo que validarReserva. */
async function validarBloqueo({ espacioId, inicio, fin, motivo }) {
    const errores = validarFranja(inicio, fin);
    const espacio = await espaciosRepository.findEspacioById(espacioId);

    if (!espacio) {
        errores.push('El espacio seleccionado no existe.');
    }
    if (!motivo) {
        errores.push('El motivo es obligatorio.');
    }
    if (errores.length > 0) {
        return { errores, espacio };
    }

    if ((await bloqueosRepository.findSolapados(espacioId, inicio, fin)).length > 0) {
        errores.push('El bloqueo se solapa con otro bloqueo activo.');
    }
    if ((await reservasRepository.findSolapadas(espacioId, inicio, fin)).length > 0) {
        errores.push('El bloqueo se solapa con una reserva activa.');
    }
    return { errores, espacio };
}

module.exports = { validarReserva, validarBloqueo };
