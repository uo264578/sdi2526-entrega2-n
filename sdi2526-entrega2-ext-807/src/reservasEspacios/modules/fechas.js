/**
 * Utilidades de fecha. Las fechas se guardan como texto en hora local con el formato
 * de los campos datetime-local ("2026-06-14T10:00"). Ese formato se ordena
 * alfabéticamente igual que cronológicamente, así que las comparaciones de Mongo
 * ($lt, $gt, sort) funcionan directamente y no hay desfases por zona horaria.
 */
const FORMATO_FECHA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

const dosCifras = (n) => String(n).padStart(2, '0');

/** Comprueba formato y existencia real de la fecha (rechaza, p. ej., el 30 de febrero). */
function esFechaHoraValida(texto) {
    if (typeof texto !== 'string' || !FORMATO_FECHA_HORA.test(texto)) {
        return false;
    }
    const fecha = new Date(texto + 'Z');
    return !isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 16) === texto;
}

function esFechaValida(texto) {
    return typeof texto === 'string' && FORMATO_FECHA.test(texto)
        && esFechaHoraValida(texto + 'T00:00');
}

/** Pasa un Date a texto en hora local. */
function aTexto(fecha) {
    return `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`
        + `T${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;
}

const ahora = () => aTexto(new Date());

/**
 * Suma n periodos a una fecha manteniendo la hora. Se calcula en UTC para que el cambio
 * de hora de verano no la altere. Si el mes resultante no tiene ese día se usa el último
 * (31 de enero + 1 mes = 28 de febrero).
 */
function sumarFrecuencia(texto, frecuencia, n) {
    const fecha = new Date(texto + 'Z');

    if (frecuencia === 'DIARIA') {
        fecha.setUTCDate(fecha.getUTCDate() + n);
    } else if (frecuencia === 'SEMANAL') {
        fecha.setUTCDate(fecha.getUTCDate() + 7 * n);
    } else {
        const dia = fecha.getUTCDate();
        fecha.setUTCMonth(fecha.getUTCMonth() + (frecuencia === 'ANUAL' ? 12 * n : n));
        if (fecha.getUTCDate() !== dia) {
            fecha.setUTCDate(0);
        }
    }
    return fecha.toISOString().slice(0, 16);
}

/** "2026-06-14T10:00" -> "14/06/2026 10:00", para mostrar en las vistas. */
function formatear(texto) {
    if (!esFechaHoraValida(texto)) {
        return texto || '';
    }
    const [fecha, hora] = texto.split('T');
    return fecha.split('-').reverse().join('/') + ' ' + hora;
}

module.exports = {
    esFechaHoraValida, esFechaValida, aTexto, ahora, sumarFrecuencia, formatear
};
