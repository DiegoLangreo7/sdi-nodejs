const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const { MongoClient } = require("mongodb");
const crypto = require('crypto');

const indexRouter = require('./routes/index');
const trayectosRepository = require("./repositories/trayectosRepository.js");
const usersRepository = require("./repositories/usersRepository.js");

const userSessionRouter = require('./routes/userSessionRouter');
const adminSessionRouter = require('./routes/adminSessionRouter');

const app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'twig');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de seguridad
app.set('crypto', crypto);
app.set('clave', 'abcdefg');

// Conexión a MongoDB
const connectionString = "mongodb://localhost:27017";
const dbClient = new MongoClient(connectionString);

// Inicializar Repositorios
trayectosRepository.init(app, dbClient);
usersRepository.init(app, dbClient);

// PROTEGER rutas a partir de aquí (usuarios logueados only)
app.use("/user", userSessionRouter);
app.use("/vehicle", userSessionRouter);
app.use("/trayectos", userSessionRouter);
app.use("/refueling", userSessionRouter);
app.use("/logs", userSessionRouter);

// PROTEGER rutas de administración (usuarios admin only)
app.use("/employees", adminSessionRouter);

// Rutas públicas
app.use('/', indexRouter);

// Rutas funcionales
require("./routes/trayectos.js")(app, trayectosRepository);
require("./routes/users.js")(app, usersRepository);
require("./routes/employees.js")(app, usersRepository);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
