// routes/trayectos.js
module.exports = function(
    app,
    trayectosRepository,
    vehicleService,
    usersService,
    addTrayectoValidator,
    endTrayectoValidator,
    logService
) {

    // Formulario para iniciar un trayecto
    app.get('/trayectos/add', async (req, res, next) => {
        try {
            const vehicles = await vehicleService.getFreeVehicles();
            res.render('trayecto/add.twig', {
                trayecto: {},
                vehiclesList: vehicles
            });
        } catch (err) {
            next(err);
        }
    });

    // Procesar inicio de trayecto
    app.post('/trayectos/add', async (req, res, next) => {
        try {
            const dni  = req.session.user;
            const user = await usersService.findByDni(dni);
            const data = {
                ...req.body,
                user,
                activo: true,
                dateTime: new Date(),
                kilometerCount: 0
            };

            logService.log(
                'PET',
                `Petición de creación de trayecto: User:${dni} - Vehicle:${data.vehicle}`
            );

            const errors = addTrayectoValidator.validate(data);
            if (errors.length) {
                const vehicles = await vehicleService.getFreeVehicles();
                return res.render('trayecto/add.twig', {
                    trayecto: data,
                    vehiclesList: vehicles,
                    errors
                });
            }

            await trayectosRepository.add(data);
            res.redirect('/trayectos/user/list');
        } catch (err) {
            next(err);
        }
    });


    app.get('/trayectos/user/list', async (req, res, next) => {
        try {
            const dni  = req.session.user;

            // ───── página pedida (1 si falta o es inválida) ─────
            let page = parseInt(req.query.page);
            if (!page || page < 1) page = 1;

            const limit = 5;                          // 5 trayectos por página
            const skip  = (page - 1) * limit;

            // ───── filtro y opciones (skip & limit dentro de options) ─────
            const filter  = { dni };
            const options = {
                sort: { fechaInicio: -1 },              // o el campo que quieras
                skip,                                   // ← como pedías
                limit
            };

            // ───── consulta paginada ─────
            const { docs: trayectos, total } =
                await trayectosRepository.getPg(filter, options); // <- solo filter y options

            // ───── calcular páginas a mostrar ─────
            const lastPage = Math.ceil(total / limit);

            const pages = [];
            for (let i = page - 2; i <= page + 2; i++) {
                if (i > 0 && i <= lastPage) pages.push(i);
            }

            // ───── render ─────
            res.render('trayecto/list.twig', {
                trayectosList: trayectos,
                pages,
                currentPage: page
            });

        } catch (err) {
            next(err);
        }
    });


    // Listado de vehículos (para consultar historial)
    app.get('/trayectos/vehicle/list', async (req, res, next) => {
        try {
            const vehicles = await vehicleService.getAll(req.query.page);
            res.render('trayecto/vehicleList.twig', { vehicles });
        } catch (err) {
            next(err);
        }
    });

    // Formulario para finalizar el trayecto activo
    app.get('/trayectos/end', async (req, res, next) => {
        try {
            const dni = req.session.user;
            let filter = {dni:dni, active: true};
            const trayecto = await trayectosRepository.find(filter);
            res.render('trayecto/end.twig', { trayecto:trayecto });
        } catch (err) {
            next(err);
        }
    });

    // Procesar fin de trayecto
    app.post('/trayectos/end/:id', async (req, res, next) => {
        try {
            const data   = req.body;
            const errors = endTrayectoValidator.validate(data);
            if (errors.length) {
                return res.render('trayecto/end.twig', { trayecto: data, errors });
            }

            const newOdo = Number(data.odometer);

            await trayectosRepository.update(
                req.params.id,
                [
                    { $set: {
                            kilometerCount: { $subtract: [ newOdo, "$odometer" ] },
                            odometer: newOdo,
                            activo: false
                        } }
                ]
            );

            // Para redirigir necesitas saber el vehículo:
            const { vehicle } = await trayectosRepository.findById(req.params.id, { projection: { vehicle: 1 } });
            res.redirect(`/trayectos/history/${vehicle}`);

        } catch (err) {
            next(err);
        }
    });


    // Historial de trayectos de un vehículo
    app.get('/trayectos/history/:vehicleId', async (req, res, next) => {
        try {
            const vehicle = await vehicleService.findById(req.params.vehicleId);
            const page    = parseInt(req.query.page) || 1;
            const skip    = (page - 1) * 5;
            const list    = await trayectosRepository.findByVehicleId(req.params.vehicleId, { skip, limit: 5 });
            res.render('trayecto/history.twig', {
                trayectosList: list,
                page: { current: page },
                vehicle
            });
        } catch (err) {
            next(err);
        }
    });

};
