const usersRepository = require('../repositories/usersRepository');

const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const FORMATO_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{12,20}$/;

/** Un DNI es válido si tiene 8 dígitos y la letra que corresponde a su número. */
function esDniValido(dni) {
    return /^\d{8}[A-Z]$/.test(dni) && LETRAS_DNI[parseInt(dni, 10) % 23] === dni[8];
}

function validarPassword(password, passwordConfirm) {
    if (typeof password !== 'string' || password.trim() === '') {
        return ['La contraseña no puede estar vacía.'];
    }
    const errores = [];
    if (!FORMATO_PASSWORD.test(password)) {
        errores.push('La contraseña debe tener entre 12 y 20 caracteres, una mayúscula, '
            + 'una minúscula, un dígito, un carácter especial y no contener espacios.');
    }
    if (password !== passwordConfirm) {
        errores.push('Las contraseñas no coinciden.');
    }
    return errores;
}

/** Valida los datos del formulario de registro. Devuelve la lista de errores. */
async function validarRegistro({ dni, nombre, apellidos, password, passwordConfirm }) {
    const errores = [];

    if (!dni) {
        errores.push('El DNI es obligatorio.');
    } else if (!esDniValido(dni)) {
        errores.push('El DNI no es válido.');
    } else if (await usersRepository.findUserByDni(dni)) {
        errores.push('Ya existe un usuario con ese DNI.');
    }
    if (!nombre) {
        errores.push('El nombre es obligatorio.');
    }
    if (!apellidos) {
        errores.push('Los apellidos son obligatorios.');
    }
    return errores.concat(validarPassword(password, passwordConfirm));
}

module.exports = { validarRegistro, validarPassword };
