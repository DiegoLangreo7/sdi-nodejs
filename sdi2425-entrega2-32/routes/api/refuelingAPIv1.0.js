const {ObjectId} = require("mongodb");
module.exports = function (app, refuelingRepository, userRepository, vehicleRepository, trayectoRepository) {

    /*
    Json de ejemplo:
    {
      "stationName": "Repsol Avenida",
      "price": "1.45",
      "amount": "35.2",
      "tankFull": "true",
      "odometer": "78500",
      "observation": "Repostaje antes del viaje",
      "vehicleId": "663385f8e4b92dbf3c2b183a",
      "dni": "10000001S"
    }
     */
    app.post("/api/v1.0/refueling", async function (req, res) {
        try {
            let refueling = {
                stationName: req.body.stationName,
                price: req.body.price,
                amount: req.body.amount,
                tankFull: req.body.tankFull,
                odometer: req.body.odometer,
                observation: req.body.observation,
                date: new Date().toISOString().split('T')[0],
                hour: new Date().toISOString().split('T')[1],
                vehiclePlate: req.body.vehicleId
            }

            let user = await userRepository.findUser({dni: req.body.dni}, {});
            let trayecto = await trayectoRepository.findOne({userId: user._id, active: true});

            if (!trayecto) {
                res.status(400);
                res.json({
                    error: "Usuario sin trayecto activo"
                });
                return;
            } else if (!refueling.stationName || !refueling.price || !refueling.amount || !refueling.tankFull || !refueling.odometer || !refueling.vehiclePlate || refueling.stationName.trim() === '' || refueling.price.trim() === '' || refueling.amount.trim() === '' || refueling.tankFull.trim() === '' || refueling.odometer.trim() === '' || refueling.vehiclePlate.trim() === '') {
                res.status(400);
                res.json({
                    error: "Validación fallida",
                    details: "Todos los campos son obligatorios, menos las observaciones"
                })
                return;
            }


            let vehicle = await vehicleRepository.findVehicleById(new ObjectId(refueling.vehiclePlate));

            let stationNameWrong = refueling.stationName.charAt(0) === ' ' || refueling.stationName.charAt(refueling.stationName.length - 1) === ' ';
            let priceWrong = refueling.price.charAt(0) === ' ' || refueling.price.charAt(refueling.price.length - 1) === ' ' || parseFloat(refueling.price) < 0;
            let amountWrong = refueling.amount.charAt(0) === ' ' || refueling.amount.charAt(refueling.amount.length - 1) === ' ' || parseFloat(refueling.amount) < 0;
            let tankFullWrong = typeof refueling.tankFull === "boolean";
            let vehicleIdWrong = !vehicle;
            let odometerWrong = refueling.odometer.charAt(0) === ' ' || refueling.odometer.charAt(refueling.odometer.length - 1) === ' ' || parseInt(refueling.odometer) < parseInt(trayecto.odometer);

            if (stationNameWrong || priceWrong || amountWrong || tankFullWrong || vehicleIdWrong || odometerWrong) {
                res.status(400).json({
                    error: "Validación fallida",
                    details: [
                        ...(stationNameWrong ? [{ field: "stationName", message: "El nombre de la estación no puede contener espacios en blanco al principio o al final"}] : []),
                        ...(priceWrong ? [{ field: "price", message: "El precio del combustible no puede contener espacios en blanco al principio o al final o ser negativo"}] : []),
                        ...(amountWrong ? [{ field: "amount", message: "La cantidad de combustible no puede contener espacios en blanco al principio o al final o ser negativa"}] : []),
                        ...(tankFullWrong ? [{ field: "tankFull", message: "El campo tanque lleno debe ser booleano"}] : []),
                        ...(vehicleIdWrong ? [{ field: "vehicleId", message: "La id del vehiculo no puede contener espacios en blanco al principio o no se asocia a ningún vehiculo"}] : []),
                        ...(odometerWrong ? [{ field: "odometer", message: "El odómetro debe ser mayor que el odómetro inicial del trayecto"}] : [])
                    ]
                });
                return;
            }

            refueling.vehiclePlate = vehicle.plate;

            await refuelingRepository.insertRefueling(refueling);

            res.status(200);
            res.json({
                message: "Repostaje añadido correctamente.",
                result: refueling
            })
        } catch (error) {
            res.status(500);
            res.json({error: "Se ha producido un error al intentar crear el repostaje: " + error});
        }
    });
}