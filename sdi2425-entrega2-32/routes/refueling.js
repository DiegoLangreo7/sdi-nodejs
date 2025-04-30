const crypto = require("crypto");
module.exports = function (app, refuelingRepository) {

    /*
        /refueling/add get
        /refueling/add post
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
            await refuelingRepository.insertRefueling(refueling);
            // TODO: mostrar listado de repostajes de un vehiculo
            res.render("refueling/list.twig", {
                successMessage: `Repostaje registrado correctamente.`,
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


    function checkWhitespacesStartEnd(valor, campo) {
        if (valor.charAt(0) === ' ') {
            return "El campo '" + campo + "' no puede comenzar con espacio en blanco.";
        } else if (valor.charAt(valor.length() - 1 ) === ' ') {
            return "El campo '" + campo + "' no puede acabar en espacio en blanco.";
        }
        return "";
    }
};