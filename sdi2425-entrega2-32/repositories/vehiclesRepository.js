module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "vehicles",

    init: async function(app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
        await this.dbClient.connect();

        const database = this.dbClient.db(this.database);
        const vehiclesCollection = database.collection(this.collectionName);

        // Insertar refuelings hardcodeados
        await vehiclesCollection.deleteMany({});
        try {
            let vehicle = {
                plate: "ABC123",
                vin: "VIN123456",
                brand: "Toyota",
                model: "Corolla",
                fuelType: "Gasolina",
                kilometerCount: "0",
                active: "true"
            }
            await vehiclesCollection.insertOne(vehicle);
        } catch (error) {
            throw error;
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
    }
}