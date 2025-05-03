module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "vehicles",

    init: async function(app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;

        // 1) Conectamos con Mongo y seleccionamos la BD 'flotas'
        await this.dbClient.connect();
        console.log("Conectado a MongoDB (flotas)");

        const db = this.dbClient.db(this.database);               // <-- usa this.database = 'flotas'
        const vehiclesCol = db.collection(this.collectionName);

        try {
            // 2) Vehículos de prueba a insertar en 'flotas.vehicles'
            const seedVehicles = [
                { plate: "CCC123", vin: "VIN22222222222222", brand: "Ford",   model: "Fiesta",  kilometerCount: 0, fuelType: "GNL" },
                { plate: "HHH098", vin: "VIN44444444444444", brand: "Opel",   model: "Corsa",   kilometerCount: 0, fuelType: "GLP" },
                { plate: "KKK999", vin: "VIN69696969696969", brand: "Dacia",  model: "Duster",  kilometerCount: 0, fuelType: "Gasolina" },
                { plate: "ABC123", vin: "VIN12345678909876", brand: "Toyota", model: "Corolla", kilometerCount: 0, fuelType: "Gasolina" },
                { plate: "DDD456", vin: "VIN78901284637469", brand: "Honda",  model: "Civic",   kilometerCount: 0, fuelType: "Diésel"   }
            ];

            for (const veh of seedVehicles) {
                const exists = await vehiclesCol.findOne({ plate: veh.plate });
                if (!exists) {
                    await vehiclesCol.insertOne(veh);
                    console.log(`🚗 Vehículo ${veh.plate} insertado en flotas.vehicles`);
                } else {
                    console.log(`ℹ️ Vehículo ${veh.plate} ya existe en flotas.vehicles`);
                }
            }
        } catch (err) {
            console.error("❌ Error inicializando vehículos en flotas.vehicles:", err);
        }
    },


    insertVehicle: async function(vehicle) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            const result = await vehiclesCollection.insertOne(vehicle);
            return result.insertedId;
        } catch (error) {
            console.error("❌ Error añadiendo vehículo:", error);
            throw error;
        }
    },

    deleteVehicles: async function (filter) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            const result = await vehiclesCollection.deleteMany(filter);
            return result.deletedCount;
        } catch (error) {
            console.error("❌ Error eliminando vehículos:", error);
            throw error;
        }
    },

    getAllVehiclesNoPg: async function (filter, options) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);
            return await vehiclesCollection.find(filter, options).toArray();
        } catch (error) {
            throw error;
        }
    },

    getAllVehicles: async function (filter = {}, options = {}, page = 1, limit = 5) {
        try {
            page = parseInt(page) || 1;
            limit = parseInt(limit) || 5;

            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            const total = await vehiclesCollection.countDocuments(filter);

            const docs = await vehiclesCollection.find(filter, options)
                .skip((page - 1) * limit)
                .limit(limit)
                .toArray();

            return { docs, total };
        } catch (error) {
            throw error;
        }
    },
    findOne: async function(filter, options) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);
            return col.findOne(filter, options);
        } catch (error) {
            throw error;
        }
    },

    findVehicleByPlate: async function (plate) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            return await vehiclesCollection.findOne({plate});
        } catch (error) {
            console.error("❌ Error buscando vehículo por matrícula:", error);
            throw error;
        }
    },

    findVehicleByVin: async function (vin) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            return await vehiclesCollection.findOne({vin});
        } catch (error) {
            console.error("❌ Error buscando vehículo por VIN:", error);
            throw error;
        }
    },

    findVehicleById: async function (_id) {
        try {
            const database = this.dbClient.db(this.database);
            const vehiclesCollection = database.collection(this.collectionName);

            return await vehiclesCollection.findOne({_id});
        } catch (error) {
            console.error("❌ Error buscando vehículo por _id:", error);
            throw error;
        }
    },

    update: async function (filter, updateFields) {
        try {
            const db = this.dbClient.db(this.database);
            const col = db.collection(this.collectionName);
            return await col.updateMany(
                filter,
                { $set: updateFields }
            );
        } catch (error) {
            console.error("❌ Error actualizando vehículo:", error);
            throw error;
        }
    }
}
