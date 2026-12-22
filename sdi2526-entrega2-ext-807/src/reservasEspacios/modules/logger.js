const path = require('path');
const log4js = require('log4js');

const formato = { type: 'pattern', pattern: '[%d{yyyy-MM-dd hh:mm:ss}] [%p] %c - %m' };

log4js.configure({
    appenders: {
        consola: { type: 'console', layout: formato },
        fichero: {
            type: 'file',
            filename: path.join(__dirname, '..', 'logs', 'app.log'),
            maxLogSize: 1048576,
            backups: 3,
            layout: formato
        }
    },
    categories: { default: { appenders: ['consola', 'fichero'], level: 'info' } }
});

/** Devuelve un logger con el nombre del módulo que lo utiliza. */
module.exports = (nombre) => log4js.getLogger(nombre);
