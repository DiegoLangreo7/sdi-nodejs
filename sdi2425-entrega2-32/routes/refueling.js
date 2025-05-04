function checkWhitespacesStartEnd(valor, campo) {
    if (valor.charAt(0) === ' ') {
        return "El campo '" + campo + "' no puede comenzar con espacio en blanco.";
    } else if (valor.charAt(valor.length - 1 ) === ' ') {
        return "El campo '" + campo + "' no puede acabar en espacio en blanco.";
    }
    return "";
}

function validateRefueling(refueling, odometer) {
    const errors = [];
    if (!refueling.stationName || !refueling.price || !refueling.amount || !refueling.tankFull || !refueling.odometer
        || refueling.stationName.trim() === '' || refueling.price.trim() === '' || refueling.amount.trim() === ''
        || refueling.tankFull.trim() === '' || refueling.odometer.trim() === '') {
        errors.push("Todos los campos, menos las observaciones, son obligatorios.");
    }

    let mensaje = checkWhitespacesStartEnd(refueling.stationName, "Nombre de la estación");
    if (mensaje.length > 1) {
        errors.push(mensaje);
    }
    mensaje = checkWhitespacesStartEnd(refueling.price, "Precio del combustible");
    if (mensaje.length > 1) {
        errors.push(mensaje);
    }
    mensaje = checkWhitespacesStartEnd(refueling.amount, "Cantidad de combustible repostado");
    if (mensaje.length > 1) {
        errors.push(mensaje);
    }
    mensaje = checkWhitespacesStartEnd(refueling.odometer, "Odómetro");
    if (mensaje.length > 1) {
        errors.push(mensaje);
    }
    if (parseFloat(refueling.price) < 0) {
        errors.push("El precio del combustible debe ser positivo.")
    }
    if (parseFloat(refueling.amount) < 0) {
        errors.push("La cantidad de combustible repostado debe ser positivo.")
    }
    if (parseInt(refueling.odometer) <= odometer) {
        errors.push("El odómetro debe ser mayor que el odómetro al inicio del trayecto.")
    }
    return errors;
}


module.exports = function (app, refuelingRepository, vehicleRepository, usersRepository, trayectoRepository) {
    app.get('/refueling/add', async function (req, res) {
        let user = await usersRepository.findUser({ dni: req.session.user.dni }, {});
        let trayecto = await trayectoRepository.findOne({userId: user._id, active: true});
        if (!trayecto) {
            res.render("index.twig", {error: ["No tienes un trayecto activo"]});
        } else {
            res.render("refueling/add.twig", { errors: [] });
        }
    });

    app.post("/refueling/add", async function (req, res) {
        const { stationName, price, amount, tankFull, odometer, observation } = req.body;

        let user = await usersRepository.findUser({ dni: req.session.user.dni }, {});
        let trayecto = await trayectoRepository.findOne({userId: user._id, active: true});
        let vehicle = await vehicleRepository.findOne({ _id: trayecto.vehicleId });

        const refueling = {
            stationName,
            price,
            amount,
            tankFull,
            odometer,
            observation,
            date: new Date().toISOString().split('T')[0],   // fecha en formato YYYY-MM-DD
            hour: new Date().toISOString().split('T')[1],    // hora en formato HH:mm:ss
            vehiclePlate: vehicle.plate
        };

        const errors = validateRefueling(refueling, trayecto.odometer);

        if (errors.length > 0) {
            return res.render("refueling/add.twig", {
                errors,
                stationName,
                price,
                amount,
                tankFull,
                odometer,
                observation
            });
        }

        try {
            await refuelingRepository.insertRefueling(refueling);
            res.redirect("/refueling/list/" + refueling.vehiclePlate);
        } catch (error) {
            console.error("Error insertando repostaje:", error);
            res.render("refueling/add.twig", {
                errors: ["Error al registrar el repostaje."],
                stationName,
                price,
                amount,
                tankFull,
                odometer,
                observation
            });
        }
    });

    app.get('/refueling/list', async (req, res) => {
        try {
            const vehicles = await vehicleRepository.getAllVehiclesNoPg({}, {});
            res.render('plate/list.twig', { vehicles });
        } catch (err) {
            console.error("Error accediendo al listado de matrículas:", err);
            res.render("employees/edit.twig", {
                errors: ["Error al listado de las matriculas."]
            });
        }
    });

    app.get('/refueling/list/:vehiclePlate', async (req, res) => {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        try {
            const vehicle = await vehicleRepository.findVehicleByPlate(req.params.vehiclePlate);
            const result = await refuelingRepository.getPg({ vehiclePlate: req.params.vehiclePlate }, {}, page, limit);
            res.render("refueling/list.twig", {
                fuel: vehicle.fuelType,
                refuelings: result.docs,
                currentPage: page,
                totalPages: Math.ceil(result.total / limit)
            });
        } catch (error) {
            console.error("Error listando repostajes:", error);
            res.render("refueling/list.twig", { refuelings: [], currentPage: 1, totalPages: 1, errors: ["No se pudo cargar la lista."] });
        }
    });
};