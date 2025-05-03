const { ObjectId } = require('mongodb');

module.exports = function(
    app,
    usersRepository,
    vehiclesRepository,
    trayectosRepository,
) {
    // --- S1: Autenticación (login) ---
    app.post("/api/v1.0/users/login", function (req, res) {
        try {
            let securePassword = app.get("crypto").createHmac("sha256", app.get("clave"))
                .update(req.body.password).digest("hex");
            let filter = {
                dni: req.body.dni,
                password: securePassword
            };
            let options = {};
            usersRepository.findUser(filter, options).then(user => {
                if (user == null) {
                    res.status(401);
                    res.json({
                        message: "usuario no autorizado",
                        authenticated: false
                    });
                } else {


                    let token = app.get("jwt").sign(
                        {user: user.dni, time: Date.now() / 1000},
                        "secreto"
                    );
                    res.status(200);
                    res.json({
                        message: "usuario autorizado",
                        authenticated: true,
                        token: token
                    });
                }
            }).catch(error => {
                res.status(401);
                res.json({
                    message: "Se ha producido un error al verificar credenciales",
                    authenticated: false
                });
            });
        } catch (e) {
            res.status(500);
            res.json({
                message: "Se ha producido un error al verificar credenciales",
                authenticated: false
            });
        }
    });



    // --- S2: Listar vehículos disponibles ---
    app.get(
        '/api/v1.0/vehicles/available',
        async (req, res) => {
            try {
                // Obtener TODOS los vehículos (paginación amplia)
                const { docs: all } = await vehiclesRepository.getAllVehicles(
                    {},
                    {},
                    1,
                    1000
                );
                const available = [];
                for (const v of all) {
                    const active = await trayectosRepository.findOne({
                        vehicleId: v._id,
                        active: true
                    });
                    if (!active) available.push(v);
                }
                return res.status(200).json(available);
            } catch (error) {
                console.error('Error S2:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    // --- S3: Iniciar trayecto ---
    app.post(
        '/api/v1.0/trayectos/start',
        async (req, res) => {
            try {
                const dni = req.user;
                const plate = req.body.plate;
                if (!plate) {
                    return res.status(400).json({ message: 'matricula requerida' });
                }
                const user = await usersRepository.findUser({ dni });
                // Validaciones
                const hasUserTrip = await trayectosRepository.findOne({
                    userId: user._id,
                    active: true
                });
                if (hasUserTrip) {
                    return res
                        .status(409)
                        .json({ message: 'Ya tienes un trayecto activo' });
                }
                const vehicle = await vehiclesRepository.findOne({plate:plate});
                const hasVehTrip = await trayectosRepository.findOne({
                    vehicleId: vehicle._id,
                    active: true
                });
                if (hasVehTrip) {
                    return res
                        .status(409)
                        .json({ message: 'Vehículo ya en trayecto activo' });
                }
                const doc = await trayectosRepository.findOne(
                    { vehicleId: vehicle._id },
                    {
                        sort:       { dateTime: -1 },
                        projection: { odometer: 1, _id: 0 }
                    }
                );
                const newTrip = {
                    vehicleId:   vehicle._id,
                    userId:      user._id,
                    active:      true,
                    dateTime:    new Date(),
                    odometer: doc !== null
                        ? doc.odometer
                        : 0 ,
                    kilometerCount: 0
                };

                const id = await trayectosRepository.add(newTrip);

                const allTrips = await trayectosRepository.find(
                    { vehicleId: vehicle._id },
                    { sort: { dateTime: -1 } }
                );

                return res.status(201).json({
                    message: 'Trayecto iniciado',
                    _id:     id,
                    trayectos:   allTrips
                });
            } catch (error) {
                console.error('Error S3:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    // --- S4: Listar trayectos de un vehículo ---
    app.get(
        '/api/v1.0/trayectos/vehicle/:plate',
        async (req, res) => {
            try {

                const vehicle = await vehiclesRepository.findOne( { plate:req.params.plate })
                const trips = await trayectosRepository.find(
                    { vehicleId:vehicle._id },
                    { sort: { dateTime: -1 } }
                );
                return res.status(200).json(trips);
            } catch (error) {
                console.error('Error S4:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    // --- S5: Listar trayectos del usuario autenticado ---
    app.get(
        '/api/v1.0/trayectos/user',
        async (req, res) => {
            try {
                const user = await usersRepository.findUser({ dni: req.user });
                const trips = await trayectosRepository.find(
                    { userId: user._id },
                    { sort: { dateTime: -1 } }
                );
                return res.status(200).json(trips);
            } catch (error) {
                console.error('Error S5:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    // --- S7 (opcional): Finalizar un trayecto ---
    app.put(
        '/api/v1.0/trayectos/end',
        async (req, res) => {
            try {
                const user = await  usersRepository.findUser({dni:req.user});

                const finalOdo    = Number(req.body.odometer);
                const observations = req.body.observations || '';

                // 1) Consultar el trayecto
                const trip = await trayectosRepository.findOne({ userId: user._id,active: true });
                if (!trip) {
                    return res
                        .status(409)
                        .json({ message: 'El trayecto no existe o ya está finalizado.' });
                }

                // 2) Validar odómetro
                if (isNaN(finalOdo) || finalOdo <= trip.odometer || finalOdo <= 0) {
                    return res
                        .status(400)
                        .json({ message: 'El odómetro final debe ser un número mayor que el inicial.' });
                }

                // 3) Calcular kilómetros recorridos
                const kmCount = finalOdo - trip.odometer;

                // 4) Actualizar en la base de datos
                await trayectosRepository.update(
                    { _id: trip._id },
                    {
                        active: false,
                        endDateTime: new Date(),    // marca la hora de finalización
                        odometer: finalOdo,
                        kilometerCount: kmCount,
                        observations
                    }
                );

                // 5) Responder OK
                return res
                    .status(200)
                    .json({ message: 'Trayecto finalizado correctamente.' });
            } catch (error) {
                console.error('Error S7:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    app.get(
        '/api/v1.0/trayectos/active',
        /* asumes que ya has puesto aquí tu middleware de autenticación que llena req.user = dni */
        async (req, res) => {
            try {
                // 1) Busca el usuario a partir del DNI del token
                const user = await usersRepository.findUser({ dni: req.user });
                if (!user) {
                    return res.status(404).json({ message: 'Usuario no encontrado' });
                }

                // 2) Busca su trayecto activo
                const activeTrip = await trayectosRepository.findOne({
                    userId: user._id,
                    active: true
                });

                // 3) Si no hay ninguno activo, devolvemos sólo active:false
                if (!activeTrip) {
                    return res.status(200).json({ active: false , state: "No hay trayectos activos" });
                }

                // 4) Si existe, traemos la matrícula del vehículo
                const vehicle = await vehiclesRepository.findOne({
                    _id: activeTrip.vehicleId
                });
                const plate = vehicle ? vehicle.plate : null;

                // 5) Componemos la respuesta: todo el documento del trayecto + la matrícula
                //    Convertimos ObjectId a string si lo necesitas en tu cliente
                const tripResponse = {
                    active:        true,
                    plate,                                      // matrícula
                    _id:           activeTrip._id,
                    vehicleId:     activeTrip.vehicleId,
                    userId:        activeTrip.userId,
                    dateTime:      activeTrip.dateTime,
                    odometer:      activeTrip.odometer,
                    kilometerCount: activeTrip.kilometerCount,
                    // si ya tienes endDateTime u observaciones en tu esquema, también los incluirá:
                    ...(activeTrip.endDateTime     != null && { endDateTime: activeTrip.endDateTime }),
                    ...(activeTrip.observations     && { observations: activeTrip.observations })
                };

                return res.status(200).json(tripResponse);
            } catch (err) {
                console.error('Error al obtener el trayecto activo:', err);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );




};
