const {ObjectId} = require("mongodb");

async function validateVehicle(vehicle, vehiclesRepository) {
    const errors = [];
    // Validar matrícula
    if (!vehicle.plate || vehicle.plate.trim() === '') {
        errors.push('La matrícula es obligatoria.');
    } else if (!/^\d{4}[A-Z]{3}$|^[A-Z]\d{4}[A-Z]{2}$/.test(vehicle.plate)) {
        errors.push('La matrícula no tiene el formato correcto.');
    } else {
        const existingPlate = await vehiclesRepository.findVehicleByPlate(vehicle.plate.trim());
        if (existingPlate) {
            errors.push('La matrícula ya está registrada en el sistema.');
        }
    }
    // Validar VIN
    if (!vehicle.vin || vehicle.vin.trim() === '') {
        errors.push('El VIN es obligatorio.');
    } else if (!/^[A-Za-z0-9]{17}$/.test(vehicle.vin.trim())) {
        errors.push('El VIN no tiene el formato correcto (17 carácteres).');
    } else {
        const existingVin = await vehiclesRepository.findVehicleByVin(vehicle.vin.trim());
        if (existingVin) {
            errors.push('El VIN ya está registrado en el sistema.');
        }
    }
    // Validar marca
    if (!vehicle.brand || vehicle.brand.trim() === '') {
        errors.push('La marca es obligatoria.');
    }
    // Validar modelo
    if (!vehicle.model || vehicle.model.trim() === '') {
        errors.push('El modelo es obligatorio.');
    }
    // Validar tipo de combustible
    if (!vehicle.fuelType || vehicle.fuelType.trim() === '') {
        errors.push('El tipo de combustible es obligatorio.');
    }
    return errors;
}

module.exports = function (app, vehiclesRepository) {

    app.get('/vehicles/list', async function (req, res) {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;

        if (req.session.user) {
            if (req.session.user.role === 'admin') {
                try {
                    const vehicles = await vehiclesRepository.getAllVehicles({},{}, page, limit);
                    res.render('vehicles/list.twig', {
                        vehicles: vehicles.docs,
                        currentPage: page,
                        totalPages: Math.ceil(vehicles.total / limit),
                    });
                } catch (error) {
                    console.error('Error fetching vehicles:', error);
                    res.render("vehicles/list.twig", {
                        vehicles: [],
                        currentPage: 1,
                        totalPages: 1,
                        errors: ["No se pudo cargar la lista."]
                    });
                }
            }
        } else {
            res.redirect('/users/login?message=Acceso denegado&messageType=alert-danger');
        }
    })

    app.get('/vehicles/add', async function (req, res) {
        if (req.session.user) {
            if (req.session.user.role === 'admin') {
                try {
                    res.render('vehicles/add.twig');
                } catch (error) {
                    console.error('Error fetching vehicles:', error);
                    res.status(500).send('Internal Server Error');
                }
            }
        } else {
            res.redirect('/users/login?message=Acceso denegado&messageType=alert-danger');
        }
    });

    app.post('/vehicles/add', async function (req, res) {
        if (req.session.user) {
            if (req.session.user.role === 'admin') {
                try {
                    const vehicle = {
                        plate: req.body.plate,
                        vin: req.body.vin,
                        brand: req.body.brand,
                        model: req.body.model,
                        fuelType: req.body.fuelType,
                        kilometerCount: 0,
                        active: true
                    };
                    const errors = await validateVehicle(vehicle, vehiclesRepository);
                    if (errors.length > 0) {
                        res.render('vehicles/add.twig', { errors, vehicle });
                        return;
                    }
                    await vehiclesRepository.insertVehicle(vehicle);
                    res.redirect('/vehicles/list?message=Vehículo añadido correctamente&messageType=alert-success');
                } catch (error) {
                    console.error('Error adding vehicle:', error);
                    res.status(500).send('Internal Server Error');
                }
            }
        } else {
            res.redirect('/users/login?message=Acceso denegado&messageType=alert-danger');
        }
    });

    app.delete('/vehicles/delete', async function (req, res) {
        if (req.session.user && req.session.user.role === 'admin') {
            try {
                const filter = req.body.filter; // El filtro se envía en el cuerpo de la solicitud
                filter._id.$in = filter._id.$in.map(id => new ObjectId(id)); // Convertir a ObjectId
                const result = await vehiclesRepository.deleteVehicles(filter);
                if (result === 0) {
                    res.status(404).send('No se encontraron vehículos para eliminar');
                } else {
                    res.status(200).send(`${result} vehículo(s) eliminado(s) correctamente`);
                }
            } catch (error) {
                console.error('Error eliminando vehículos:', error);
                res.status(500).send('Error interno del servidor');
            }
        } else {
            res.redirect('/users/login?message=Acceso denegado&messageType=alert-danger');
        }
    });
}