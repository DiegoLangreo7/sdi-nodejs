const {ObjectId} = require("mongodb");
module.exports = {
    mongoClient: null,
    app: null,
    database: "flotas",
    collectionName: "trayectos",

    init: async function(app, dbClient, usersRepo, vehiclesRepo) {
        // Guardamos referencias
        this.app      = app;
        this.dbClient = dbClient;
        // 1) Conectamos a Mongo y seleccionamos la BD
        await this.dbClient.connect();
        const db  = this.dbClient.db(this.database);
        const col = db.collection(this.collectionName);

        // 2) Obtenemos el usuario semilla
        const user = await usersRepo.findUser({ dni: "10000004S" });
        if (!user) {
            console.warn("No existe el usuario de semilla, abortando.");
            return;
        }

        // 3) Listado de placas de los vehículos semilla
        const plates = [
            "CCC123",
            "HHH098",
            "KKK999",
            "ABC123",
            "DDD456"
        ];

        // 4) Para cada placa, asegurarnos de tener 10 trayectos finalizados con odómetro +1
        for (const plate of plates) {
            const vehicle = await vehiclesRepo.findOne({ plate });
            if (!vehicle) {
                console.warn(`ℹ️ Vehículo ${plate} no encontrado, se salta.`);
                continue;
            }

            // Contamos los trayectos ya existentes para este usuario+vehículo
            const existingCount = await col.countDocuments({
                userId:    user._id,
                vehicleId: vehicle._id
            });
            const targetCount = 10;
            const toCreate    = Math.max(0, targetCount - existingCount);

            if (toCreate === 0) {
                console.log(`✅ Ya hay ${existingCount} trayectos para ${plate}, no se crean más.`);
                continue;
            }

            // Insertamos los trayectos faltantes
            for (let i = 1; i <= toCreate; i++) {
                const offset = existingCount + i;
                // Fecha de inicio: hoy menos 'offset' días
                const start = new Date();
                start.setDate(start.getDate() - offset);

                // Odometer sube de 1 en 1
                const odoStart     = offset;
                // Kilómetros recorridos fijos a 1 km
                const kmRecorridos = 1;
                // Fecha de fin = inicio + kmRecorridos minutos
                const endDate = new Date(start.getTime() + kmRecorridos * 60 * 1000);

                const trip = {
                    vehicleId:      vehicle._id,
                    userId:         user._id,
                    active:         false,
                    dateTime:       start,
                    odometer:       odoStart,
                    endDateTime:    endDate,
                    kilometerCount: kmRecorridos,
                    observations:   `Viaje de prueba #${offset}`
                };

                await col.insertOne(trip);
            }

            console.log(`✅ Añadidos ${toCreate} trayectos para ${plate} (total: ${existingCount + toCreate}).`);
        }
    },


    // Crea un nuevo trayecto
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

    // Busca varios trayectos según un filtro y opciones (paginación, proyección, etc.)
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

    // Busca un solo trayecto según un filtro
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

    // Actualiza uno o varios documentos que cumplan el filtro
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

    // Elimina documentos que cumplan el filtro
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

    getPg: async function (filter = {}, options = {}, page = 1, limit = 4) {
        try {
            page  = parseInt(page)  || 1;
            limit = parseInt(limit) || 4;

            await this.dbClient.connect();
            const db  = this.dbClient.db(this.database);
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
