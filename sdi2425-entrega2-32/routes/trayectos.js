const {ObjectId} = require("mongodb");
module.exports = function(
    app,
    trayectosRepository,
    vehiclesRepository,
    usersRepository,
    logsRepository
) {
    // --- Validadores declarados en este archivo ---
    // Valida al iniciar un trayecto
    async function validateAddTrayecto(data) {
        const errors = [];
        if (await trayectosRepository.findOne({userId:data.userId,active:true})) {
            errors.push({ field: 'user', message: 'Tienes un trayecto activo. No puedes iniciar otro hasta finalizarlo.' });
        }
        if (await trayectosRepository.findOne({vehicleId:data.vehicleId,active:true})) {
            errors.push({ field: 'vehicle', message: 'El vehículo seleccionado ya está en un trayecto activo.' });
        }
        return errors;
    }

    async function validateEndTrayecto(data, currentUserDni) {
        const errors = [];
        const ogTrayecto = await trayectosRepository.findOne({ _id: new ObjectId(data.id) });
        const user = await usersRepository.findUser({dni:currentUserDni});

        // 2) Solo el propietario y si está activo
        if (ogTrayecto.userId.toString() !== user._id.toString() || ogTrayecto.active !== true) {
            errors.push({
                field: '_global',
                message: 'No puedes finalizar un trayecto que no es tuyo o que no está activo.'
            });
        }

        const odomFinal = Number(data.odometer);

        if (odomFinal < 0) {
            errors.push({
                field: 'odometer',
                message: 'El valor del odómetro no puede ser negativo.'
            });
        }

        else if (odomFinal <= ogTrayecto.odometer) {
            errors.push({
                field: 'odometer',
                message: 'El valor del odómetro final debe ser mayor que el inicial.'
            });
        }

        return errors;
    }

    // Formulario para iniciar un trayecto
    app.get('/trayectos/add', async (req, res, next) => {
        try {
            const { docs: vehicles } = await vehiclesRepository.getAllVehicles();
            res.render('trayecto/add.twig', {
                trayecto: {},
                vehiclesList: vehicles,
                errors: []
            });
        } catch (err) {
            next(err);
        }
    });


    // Procesar inicio de trayecto
    app.post('/trayectos/add', async (req, res, next) => {
        try {
            const dni = req.session.user.dni || req.session.user;
            const user = await usersRepository.findUser({dni:dni});

            const doc = await trayectosRepository.findOne(
                { vehicleId: new ObjectId(req.body.vehicleId) },
                {
                    sort:       { dateTime: -1 },
                    projection: { odometer: 1, _id: 0 }
                }
            );

            const data = {
                vehicleId: new ObjectId(req.body.vehicleId),
                userId: new ObjectId(user._id),
                active: true,
                dateTime: new Date(),
                kilometerCount: 0 ,
                odometer: doc !== null
                    ? doc.odometer
                    : 0
            };

            const errors = await validateAddTrayecto(data);
            if (errors.length) {
                const { docs: vehicles } = await vehiclesRepository.getAllVehicles();
                return res.render('trayecto/add.twig', {
                    trayecto:      data,
                    vehiclesList:  vehicles,
                    errors
                });
            }


            await logsRepository.insertLog({
                code:    'PET',
                message: `Petición de creación de trayecto: User:${data.userId} - Vehicle:${data.vehicleId}`,
                date:    new Date()
            });


            await trayectosRepository.add(data);
            res.redirect('/trayectos/user/list');
        } catch (err) {
            next(err);
        }
    });

    // Listado de trayectos de usuario
    app.get('/trayectos/user/list', async (req, res, next) => {
        try {
            // 1) Paginación: página actual y tamaño de página
            const page  = parseInt(req.query.page, 10) || 1;
            const limit = 5;

            // 2) Filtro: sólo los trayectos de este usuario
            const dni = req.session.user.dni || req.session.user;
            const user = await usersRepository.findUser({dni:dni});
            const filter = { userId:user._id };

            // 3) Opciones de consulta (ordena por fecha de inicio)
            const options = {
                sort: { dateTime: -1 }   // o el campo que corresponda
            };

            // 4) Llama a getPg con filter, options, page y limit
            const { docs: rawList, total } = await trayectosRepository.getPg(
                filter,
                options,
                page,
                limit
            );

            // 5) Hidratar cada trayecto con user y vehicle completos
            const trayectosList = await Promise.all(
                rawList.map(async t => {
                    const [user, vehicle] = await Promise.all([
                        usersRepository.findUser({ _id: t.userId }),
                        vehiclesRepository.findOne({_id: t.vehicleId})
                    ]);
                    return { ...t, user, vehicle };
                })
            );

            // 6) Calcula total de páginas
            const totalPages = Math.ceil(total / limit);

            // 7) Renderiza pasándole trayectosList, page y totalPages
            res.render('trayecto/list.twig', {
                trayectosList,
                currentPage: page,
                totalPages
            });

        } catch (err) {
            next(err);
        }
    });

    app.get('/trayectos/vehicle/list', async (req, res, next) => {
        try {
            const page  = parseInt(req.query.page, 10) || 1;
            const limit = 5;

            // Llama correctamente a getAllVehicles con filtro vacío y opciones default
            const { docs: vehicles, total } = await vehiclesRepository.getAllVehicles(
                {},           // filtro (vacío = todos)
                {},           // options (sort, projection…)
                page,         // página actual
                limit         // tamaño de página
            );

            const totalPages = Math.max(1, Math.ceil(total / limit));

            res.render('trayecto/vehicleList.twig', {
                vehicles,       // ahora es un array de vehículos
                currentPage: page,
                totalPages
            });
        } catch (err) {
            next(err);
        }
    });


    // Formulario para finalizar el trayecto activo
    app.get('/trayectos/end', async (req, res, next) => {
        try {

            const dni = req.session.user.dni || req.session.user;
            const user = await usersRepository.findUser({dni:dni});
            const filter = { userId:user._id , active: true};
            const trayecto = await trayectosRepository.findOne(filter);
            let vehicle = null;
            if(trayecto != null){
                vehicle  = await vehiclesRepository.findOne({ _id:trayecto.vehicleId});
            }

            res.render('trayecto/end.twig', { vehicle,trayecto, errors: [] });
        } catch (err) {
            next(err);
        }
    });

    // Procesar fin de trayecto
    app.post('/trayectos/end/:id', async (req, res, next) => {
        try {
            const id              = req.params.id;
            const currentUserDni  = req.session.user.dni;
            const data            = { id, odometer: req.body.odometer };

            // Lanzamos validaciones
            const errors = await validateEndTrayecto(data, currentUserDni);
            if (errors.length) {
                // Si hay errores, recargamos el formulario con datos y mensajes
                const ogTrayecto = await trayectosRepository.findOne({ _id: new ObjectId(id) });
                const vehicle    = ogTrayecto
                    ? await vehiclesRepository.findOne({ _id: ogTrayecto.vehicleId })
                    : null;

                return res.render('trayecto/end.twig', {
                    trayecto: {
                        _id:      id,
                        odometer: data.odometer,
                        dateTime: ogTrayecto?.dateTime
                    },
                    vehicle,
                    errors
                });
            }

            // Si pasa validación, calculamos kilómetros recorridos
            const og           = await trayectosRepository.findOne({ _id: new ObjectId(id) });
            const newOdo       = Number(data.odometer);
            const kilometerCount = newOdo - og.odometer;

            // Actualizamos en BD
            await trayectosRepository.update(
                { _id: new ObjectId(id) },
                {
                    kilometerCount,
                    odometer:       newOdo,
                    active:         false,
                    endDateTime: new Date(),
                    observations: req.body.observations
                }
            );

            // Actualizamos el odómetro del vehículo en la base de datos
            await vehiclesRepository.update(
                { _id: og.vehicleId },
                { kilometerCount: newOdo }
            );

            // Redirigimos al historial de ese vehículo
            res.redirect(`/trayectos/history/${og.vehicleId}`);
        } catch (err) {
            next(err);
        }
    });

    // Historial de trayectos de un vehículo
    app.get("/trayectos/history/:vehicleId", async (req, res, next) => {
        try {

            const vehicleId = new ObjectId(req.params.vehicleId);
            const vehicle   = await vehiclesRepository.findOne({ _id: vehicleId });
            if (!vehicle) {
                return res.status(404).send("Vehículo no encontrado");
            }


            const page  = parseInt(req.query.page, 10) || 1;
            const limit = 5;
            const skip  = (page - 1) * limit;


            const filter  = { vehicleId };
            const options = {
                sort: { dateTime: -1 },
                skip,
                limit
            };

            const { docs: rawList, total } =
                await trayectosRepository.getPg(filter, options, page, limit);

            const trayectosList = await Promise.all(
                rawList.map(async t => {
                    const user = await usersRepository.findUser({ _id: t.userId });
                    return { ...t, user };
                })
            );

            res.render("trayecto/history.twig", {
                trayectosList,
                page: { current: page, totalPages: Math.max(1, Math.ceil(total / limit)) },
                vehicle
            });
        } catch (err) {
            next(err);
        }
    });
};
