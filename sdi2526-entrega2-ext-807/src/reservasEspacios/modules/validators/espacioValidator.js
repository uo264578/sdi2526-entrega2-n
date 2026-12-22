const espaciosRepository = require('../repositories/espaciosRepository');
const { TIPOS_ESPACIO } = require('../constantes');

/**
 * Valida los datos de un espacio nuevo o editado.
 * @param idEditado id del espacio si se está editando.
 */
async function validarEspacio({ nombre, tipo, ubicacion, capacidad }, idEditado) {
    const errores = [];

    if (!nombre) {
        errores.push('El nombre no puede estar vacío.');
    } else if (await espaciosRepository.findActivoByNombre(nombre, idEditado)) {
        errores.push('Ya existe un espacio activo con ese nombre.');
    }
    if (!TIPOS_ESPACIO.includes(tipo)) {
        errores.push('El tipo de espacio no es válido.');
    }
    if (!ubicacion) {
        errores.push('La ubicación no puede estar vacía.');
    }
    if (!/^\d{1,6}$/.test(capacidad) || parseInt(capacidad, 10) < 1) {
        errores.push('La capacidad debe ser un número entero mayor o igual que 1.');
    }
    return errores;
}

module.exports = { validarEspacio };
