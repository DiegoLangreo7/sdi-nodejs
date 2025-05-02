const { ObjectId } = require('mongodb');

module.exports = function(
    app,
    usersRepository,
    vehiclesRepository,
    trayectosRepository
) {
    // --- S1: Autenticación (login) ---
    app.post('/api/v1.0/auth/login', async (req, res) => {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ message: 'Email y contraseña son requeridos' });
            }
            // HMAC-SHA256 con la clave de la app
            const securePass = app
                .get('crypto')
                .createHmac('sha256', app.get('clave'))
                .update(password)
                .digest('hex');
            const user = await usersRepository.findUser({ dni: email, password: securePass });
            if (!user) {
                return res
                    .status(401)
                    .json({ message: 'Credenciales inválidas', authenticated: false });
            }
            const token = app.get('jwt').sign(
                { dni: user.dni, time: Date.now() / 1000 },
                'secreto'
            );
            return res.status(200).json({ message: 'Autenticado', authenticated: true, token });
        } catch (error) {
            console.error('Login error:', error);
            return res.status(500).json({ message: 'Error interno' });
        }
    });

    // Middleware para verificar JWT
    function authenticate(req, res, next) {
        const header = req.headers['authorization'] || '';
        const [type, token] = header.split(' ');
        if (type !== 'Bearer' || !token) {
            return res.status(401).json({ message: 'Token no proporcionado o inválido' });
        }
        try {
            const payload = app.get('jwt').verify(token, 'secreto');
            req.dni = payload.dni;
            next();
        } catch {
            return res.status(401).json({ message: 'Token inválido o expirado' });
        }
    }

    // --- S2: Listar vehículos disponibles ---
    app.get(
        '/api/v1.0/vehicles/available',
        authenticate,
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
        authenticate,
        async (req, res) => {
            try {
                const dni = req.dni;
                const { vehicleId } = req.body;
                if (!vehicleId) {
                    return res.status(400).json({ message: 'vehicleId es requerido' });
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
                const hasVehTrip = await trayectosRepository.findOne({
                    vehicleId: new ObjectId(vehicleId),
                    active: true
                });
                if (hasVehTrip) {
                    return res
                        .status(409)
                        .json({ message: 'Vehículo ya en trayecto activo' });
                }
                // Calcular odómetro inicial
                const lastDoc = await trayectosRepository.findOne(
                    { vehicleId: new ObjectId(vehicleId) },
                    { sort: { dateTime: -1 }, projection: { odometer: 1, _id: 0 } }
                );
                const odo = lastDoc ? lastDoc.odometer : 0;
                // Crear trayecto
                const newTrip = {
                    vehicleId:   new ObjectId(vehicleId),
                    userId:      user._id,
                    active:      true,
                    dateTime:    new Date(),
                    odometer:    odo,
                    kilometerCount: 0
                };
                const id = await trayectosRepository.add(newTrip);
                return res.status(201).json({ message: 'Trayecto iniciado', _id: id });
            } catch (error) {
                console.error('Error S3:', error);
                return res.status(500).json({ message: 'Error interno' });
            }
        }
    );

    // --- S4: Listar trayectos de un vehículo ---
    app.get(
        '/api/v1.0/trayectos/vehicle/:vehicleId',
        authenticate,
        async (req, res) => {
            try {
                const vehicleId = new ObjectId(req.params.vehicleId);
                const trips = await trayectosRepository.find(
                    { vehicleId },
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
        authenticate,
        async (req, res) => {
            try {
                const user = await usersRepository.findUser({ dni: req.dni });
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
};
