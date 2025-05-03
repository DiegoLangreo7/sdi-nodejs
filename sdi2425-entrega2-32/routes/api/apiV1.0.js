const { ObjectId } = require('mongodb');

module.exports = function(app, usersRepository, vehiclesRepository, trayectosRepository) {

    // --- S1: Autenticación por email ---
    app.post("/api/v1.0/users/login", async function (req, res) {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ message: "Email y contraseña son requeridos" });
            }

            const securePassword = app.get("crypto")
                .createHmac("sha256", app.get("clave"))
                .update(password).digest("hex");

            const user = await usersRepository.findUser({ email, password: securePassword });

            if (!user) {
                return res.status(401).json({
                    message: "usuario no autorizado",
                    authenticated: false
                });
            }

            const token = app.get("jwt").sign(
                { user: user.dni, time: Date.now() / 1000 },
                "secreto"
            );

            return res.status(200).json({
                message: "usuario autorizado",
                authenticated: true,
                token
            });

        } catch (e) {
            console.error("Error en login:", e);
            return res.status(500).json({
                message: "Se ha producido un error al verificar credenciales",
                authenticated: false
            });
        }
    });

    // --- S2: Listar vehículos disponibles ---
    app.get("/api/v1.0/vehicles/available", async (req, res) => {
        try {
            const { docs: allVehicles } = await vehiclesRepository.getAllVehicles({}, {}, 1, 1000);
            const available = [];

            for (const v of allVehicles) {
                const active = await trayectosRepository.findOne({ vehicleId: v._id, active: true });
                if (!active) available.push(v);
            }

            return res.status(200).json(available);
        } catch (error) {
            console.error("Error S2:", error);
            return res.status(500).json({ message: "Error interno" });
        }
    });

    // --- S3: Iniciar trayecto ---
    app.post("/api/v1.0/trayectos/start", async (req, res) => {
        try {
            const dni = req.user;
            const plate = req.body.plate;
            if (!plate) return res.status(400).json({ message: 'matricula requerida' });

            const user = await usersRepository.findUser({ dni });
            if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

            const hasUserTrip = await trayectosRepository.findOne({ userId: user._id, active: true });
            if (hasUserTrip) return res.status(409).json({ message: 'Ya tienes un trayecto activo' });

            const vehicle = await vehiclesRepository.findOne({ plate });
            const hasVehTrip = await trayectosRepository.findOne({ vehicleId: vehicle._id, active: true });
            if (hasVehTrip) return res.status(409).json({ message: 'Vehículo ya en trayecto activo' });

            const lastTrip = await trayectosRepository.findOne(
                { vehicleId: vehicle._id },
                { sort: { dateTime: -1 }, projection: { odometer: 1, _id: 0 } }
            );

            const newTrip = {
                vehicleId: vehicle._id,
                userId: user._id,
                active: true,
                dateTime: new Date(),
                odometer: lastTrip ? lastTrip.odometer : 0,
                kilometerCount: 0
            };

            const id = await trayectosRepository.add(newTrip);
            const allTrips = await trayectosRepository.find({ vehicleId: vehicle._id }, { sort: { dateTime: -1 } });

            return res.status(201).json({ message: 'Trayecto iniciado', _id: id, trayectos: allTrips });
        } catch (error) {
            console.error("Error S3:", error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });

    // --- S4: Trayectos de un vehículo ---
    app.get("/api/v1.0/trayectos/vehicle/:plate", async (req, res) => {
        try {
            const vehicle = await vehiclesRepository.findOne({ plate: req.params.plate });
            const trips = await trayectosRepository.find({ vehicleId: vehicle._id }, { sort: { dateTime: -1 } });
            return res.status(200).json(trips);
        } catch (error) {
            console.error("Error S4:", error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });

    // --- S5: Trayectos del usuario autenticado ---
    app.get("/api/v1.0/trayectos/user", async (req, res) => {
        try {
            const user = await usersRepository.findUser({ dni: req.user });
            const trips = await trayectosRepository.find({ userId: user._id }, { sort: { dateTime: -1 } });
            return res.status(200).json(trips);
        } catch (error) {
            console.error("Error S5:", error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });

    // --- S7: Finalizar trayecto ---
    app.put("/api/v1.0/trayectos/end", async (req, res) => {
        try {
            const user = await usersRepository.findUser({ dni: req.user });
            const finalOdo = Number(req.body.odometer);
            const observations = req.body.observations || '';

            const trip = await trayectosRepository.findOne({ userId: user._id, active: true });
            if (!trip) return res.status(409).json({ message: 'El trayecto no existe o ya está finalizado.' });

            if (isNaN(finalOdo) || finalOdo <= trip.odometer || finalOdo <= 0) {
                return res.status(400).json({ message: 'El odómetro final debe ser mayor que el inicial.' });
            }

            await trayectosRepository.update(
                { _id: trip._id },
                {
                    active: false,
                    endDateTime: new Date(),
                    odometer: finalOdo,
                    kilometerCount: finalOdo - trip.odometer,
                    observations
                }
            );

            return res.status(200).json({ message: 'Trayecto finalizado correctamente.' });
        } catch (error) {
            console.error("Error S7:", error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });

    // --- Trayecto activo actual del usuario ---
    app.get("/api/v1.0/trayectos/active", async (req, res) => {
        try {
            const user = await usersRepository.findUser({ dni: req.user });
            if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

            const activeTrip = await trayectosRepository.findOne({ userId: user._id, active: true });
            if (!activeTrip) return res.status(200).json({ active: false, state: 'No hay trayectos activos' });

            const vehicle = await vehiclesRepository.findOne({ _id: activeTrip.vehicleId });
            const plate = vehicle?.plate || null;

            return res.status(200).json({
                active: true,
                plate,
                ...activeTrip,
            });
        } catch (error) {
            console.error("Error trayecto activo:", error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });
};
