const crypto = require("crypto");
module.exports = function (app, refuelingRepository, vehicleRepository) {

    /*
        /refueling/list get (paginado)
        /refueling/list/:id get (paginado)
     */

    app.get('/refueling/add', function (req, res) {
        // TODO: comprobaccion trayecto activo
        res.render("refueling/add.twig", { errors: [] });
    });

    app.post("/refueling/add", async function (req, res) {
        const { stationName, price, amount, tankFull, odometer, observation } = req.body;
        const errors = [];

        if (!stationName || !price || !amount || !tankFull || !odometer || stationName.trim() === '' || price.trim() === '' || amount.trim() === '' || tankFull.trim() === '' || odometer.trim() === '') {
            errors.push("Todos los campos, menos las observaciones, son obligatorios.");
        }

        let mensaje = checkWhitespacesStartEnd(stationName, "Nombre de la estación");
        if (mensaje.length > 1) {
            errors.push(mensaje);
        }
        mensaje = checkWhitespacesStartEnd(price, "Precio del combustible");
        if (mensaje.length > 1) {
            errors.push(mensaje);
        }
        mensaje = checkWhitespacesStartEnd(amount, "Cantidad de combustible repostado");
        if (mensaje.length > 1) {
            errors.push(mensaje);
        }
        mensaje = checkWhitespacesStartEnd(odometer, "Odómetro");
        if (mensaje.length > 1) {
            errors.push(mensaje);
        }
        if (parseFloat(price) < 0) {
            errors.push("El precio del combustible debe ser positivo.")
        }
        if (parseFloat(amount) < 0) {
            errors.push("La cantidad de combustible repostado debe ser positivo.")
        }

        // TODO: comprobar odometro inicial menor que el pasado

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

        const refueling = {
            stationName,
            price,
            amount,
            tankFull,
            odometer,
            observation,
            date: new Date().toISOString().split('T')[0],   // fecha en formato YYYY-MM-DD
            hour: new Date().toISOString().split(' ')[0],    // hora en formato HH:mm:ss
            vehiclePlate
        };

        try {
            let idRepostaje = await refuelingRepository.insertRefueling(refueling);
            // TODO: mostrar listado de repostajes de un vehiculo
            res.render("refueling/list.twig", {
                successMessage: `Repostaje registrado correctamente: ` + idRepostaje,
                errors: []
            });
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
            // TODO: listar todos los vehiculos
            const vehicles = await vehicleRepository.getAll(req.query.page);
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
            // TODO: encontrar el vehiculo por la placa y sacar el tipo de combustible
            const vehicle = await vehicleRepository.getVehicle({plate: req.params.vehiclePlate}, {});
            const result = await refuelingRepository.getPg({ vehiclePlate: req.params.vehiclePlate }, {}, page, limit);
            res.render("refueling/list.twig", {
                fuel: vehicle.fuel,
                refuelings: result.docs,
                currentPage: page,
                totalPages: Math.ceil(result.total / limit)
            });
        } catch (error) {
            console.error("Error listando repostajes:", error);
            res.render("refueling/list.twig", { refuelings: [], currentPage: 1, totalPages: 1, errors: ["No se pudo cargar la lista."] });
        }
    });


    function checkWhitespacesStartEnd(valor, campo) {
        if (valor.charAt(0) === ' ') {
            return "El campo '" + campo + "' no puede comenzar con espacio en blanco.";
        } else if (valor.charAt(valor.length() - 1 ) === ' ') {
            return "El campo '" + campo + "' no puede acabar en espacio en blanco.";
        }
        return "";
    }
};