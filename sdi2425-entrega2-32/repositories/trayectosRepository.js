const {ObjectId} = require("mongodb");
module.exports = {
    mongoClient: null,
    app: null,
    database: "flotas",
    collectionName: "trayectos",

    init: async function(app, dbClient, usersRepo, vehiclesRepo) {
        this.app = app;
        this.dbClient = dbClient;
        await this.dbClient.connect();
        const db = this.dbClient.db(this.database);
        const col = db.collection(this.collectionName);

        await col.deleteMany({});
        console.log("🗑️  Colección de trayectos vaciada");

        const user = await usersRepo.findUser({ dni: "10000004S" });
        if (!user) {
            console.warn("No existe el usuario de semilla, abortando.");
            return;
        }

        const plates = [
            "1234CCC",
            "0987HHH",
            "9999KKK",
            "1234ABC",
            "4567DDD"
        ];

        for (const plate of plates) {
            const vehicle = await vehiclesRepo.findOne({ plate });
            if (!vehicle) {
                console.warn(`ℹ️ Vehículo ${plate} no encontrado, se salta.`);
                continue;
            }

            for (let i = 1; i <= 10; i++) {
                const start = new Date();
                start.setDate(start.getDate() - i);

                const odoStart = i;
                const kmRecorridos = 1;
                const endDate = new Date(start.getTime() + kmRecorridos * 60 * 1000);

                const trip = {
                    vehicleId: vehicle._id,
                    userId: user._id,
                    active: false,
                    dateTime: start,
                    odometer: odoStart,
                    endDateTime: endDate,
                    kilometerCount: kmRecorridos,
                    observations: `Viaje de prueba #${i}`
                };

                await col.insertOne(trip);
            }

            console.log(`✅ Creado 10 trayectos para ${plate}`);
        }
    },

    add: async function(trayecto) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);
            const result = await col.insertOne(trayecto);
            return result.insertedId;
        } catch (error) {
            throw error;
        }
    },

    find: async function(filter, options) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);
            return col.find(filter, options).toArray();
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

    update: async function(filter, updateDoc) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);
            await col.updateOne(filter, { $set: updateDoc });
        } catch (error) {
            throw error;
        }
    },

    delete: async function(filter) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);
            await col.deleteMany(filter);
        } catch (error) {
            throw error;
        }
    },

    getPg: async function(filter = {}, options = {}, page = 1, limit = 4) {
        try {
            page = parseInt(page) || 1;
            limit = parseInt(limit) || 4;

            await this.dbClient.connect();
            const db = this.dbClient.db(this.database);
            const col = db.collection(this.collectionName);

            const total = await col.countDocuments(filter);

            const docs = await col
                .find(filter, options)
                .skip((page - 1) * limit)
                .limit(limit)
                .toArray();

            return { docs, total };
        } catch (error) {
            throw error;
        }
    }
};
