const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const { MongoClient } = require("mongodb");
const crypto = require('crypto');
const session = require('express-session');

const indexRouter = require('./routes/index');
const usersRepository = require("./repositories/usersRepository.js");
const vehiclesRepository = require("./repositories/vehiclesRepository.js");
const trayectosRepository = require("./repositories/trayectosRepository.js");
const refuelingRepository = require("./repositories/refuelingRepository.js");
const logsRepository = require("./repositories/logsRepository.js");


const userSessionRouter = require('./routes/userSessionRouter');   // Protege sesión activa
const adminSessionRouter = require('./routes/adminSessionRouter'); // Protege rol admin

const app = express();

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'twig');

// Middleware base
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));


app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "POST, GET, DELETE, UPDATE, PUT");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type,Accept, token");
  // Debemos especificar todas las headers que se aceptan. Content-Type, token
  next();
});

let jwt = require('jsonwebtoken');
app.set('jwt', jwt);

// Seguridad y sesiones
app.set('crypto', crypto);
app.set('clave', 'abcdefg');

app.use(session({
  secret: 'clave_super_segura_123',
  resave: true,
  saveUninitialized: true
}));

// Middleware global: pasar user a las vistas
app.use(function (req, res, next) {
  res.locals.sessionUser = req.session.user;
  next();
});


// MongoDB
const connectionString = "mongodb://localhost:27017";
const dbClient = new MongoClient(connectionString);

(async () => {
  try {
    await dbClient.connect();

    // Inicializar repositorios
    await usersRepository.init(app, dbClient);
    await vehiclesRepository.init(app, dbClient);
    await trayectosRepository.init(app, dbClient, usersRepository, vehiclesRepository);
    await refuelingRepository.init(app, dbClient);
    await logsRepository.init(app, dbClient);

  } catch (err) {
    console.error("❌ Error al conectar con MongoDB:", err);
    process.exit(1);
  }
})();

// Middleware para registrar todas las peticiones
const logPetMiddleware = require("./routes/logPetRouter");
app.use(logPetMiddleware(logsRepository));

// Rutas para usuarios logueados
app.use("/user", userSessionRouter);
app.use("/trayectos", userSessionRouter);
app.use("/refueling", userSessionRouter);

// Rutas solo para admin
app.use("/vehicle", adminSessionRouter);
app.use("/employees", adminSessionRouter);
app.use("/logs", adminSessionRouter);

// Rutas públicas
app.use('/', indexRouter);

// Rutas funcionales (requieren haber hecho init antes)
require("./routes/users.js")(app, usersRepository, logsRepository);
require("./routes/vehicles.js")(app, vehiclesRepository);
require("./routes/trayectos.js")(app, trayectosRepository,vehiclesRepository,usersRepository,logsRepository);
require("./routes/employees.js")(app, usersRepository, logsRepository);
require("./routes/refueling.js")(app, refuelingRepository, vehiclesRepository, usersRepository, trayectosRepository);
require("./routes/logs.js")(app, logsRepository);



// Rutas para API REST

const userTokenRouter2 = require('./routes/userTokenRouter');
app.use("/api/v1.0/vehicles", userTokenRouter2);
app.use("/api/v1.0/trayectos", userTokenRouter2);
app.use("/api/v1.0/refueling", userTokenRouter2);
require("./routes/api/apiV1.0.js")(app,usersRepository, vehiclesRepository, trayectosRepository,refuelingRepository);


// catch 404
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;