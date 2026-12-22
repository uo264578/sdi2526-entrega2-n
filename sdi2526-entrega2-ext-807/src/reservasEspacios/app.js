const express = require('express');
const session = require('express-session');
const path = require('path');
const cors = require('cors');
const Twig = require('twig');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const swaggerSpec = require('./swagger');
const { formatear } = require('./modules/fechas');
const logger = require('./modules/logger')('app');

const app = express();
app.disable('x-powered-by');

// Vistas: autoescape evita que el texto escrito por los usuarios se interprete como HTML
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'twig');
app.set('twig options', { autoescape: true });
Twig.extendFilter('fechaHora', formatear);

app.use((req, res, next) => {
  res.on('finish', () => logger.info(`${req.method} ${req.originalUrl} ${res.statusCode}`));
  next();
});

app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules', 'bootstrap', 'dist')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// API REST: la consume el cliente React, que se sirve desde otro origen
app.use('/api', cors({ origin: config.origenCliente }));
app.use('/', require('./routes/api/apiAuth'));
app.use('/', require('./routes/api/apiEspacios'));
app.use('/', require('./routes/api/apiReservas'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api', (req, res) => res.status(404).json({ errores: ['Recurso no encontrado.'] }));

// Aplicación web
app.use(session({
  secret: config.secretoSesion,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax' }
}));
app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/espacios'));
app.use('/', require('./routes/reservas'));
app.use('/', require('./routes/password'));
app.use('/', require('./routes/espaciosAdmin'));
app.use('/', require('./routes/bloqueosAdmin'));
app.use('/', require('./routes/reservasAdmin'));
app.use('/', require('./routes/usuariosAdmin'));

app.use((req, res) => {
  res.status(404).render('error', { status: 404, message: 'Página no encontrada.' });
});

// Manejador de errores común. Express lo reconoce porque recibe cuatro parámetros.
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.status || 500;
  const message = status < 500 ? 'La petición no es válida.' : 'Se ha producido un error interno.';

  logger.error(`${req.method} ${req.originalUrl}`, err);
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({ errores: [message] });
  }
  res.status(status).render('error', { status, message });
});

module.exports = app;
