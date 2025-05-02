module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "refuelings",

    init: async function(app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
        await this.dbClient.connect();

        const database = this.dbClient.db(this.database);
        const refuelingCollection = database.collection(this.collectionName);

        // Insertar refuelings hardcodeados
        await refuelingCollection.deleteMany({});
        try {
            let refueling1 = {
                stationName: "Estación1",
                price: "10.0",
                amount: "10.0",
                tankFull: "true",
                odometer: "101",
                observation: "",
                date: new Date().toISOString().split('T')[0],   // fecha en formato YYYY-MM-DD
                hour: new Date().toISOString().split('T')[1],    // hora en formato HH:mm:ss
                vehiclePlate: "ABC123"
            }
            let refueling2 = {
                stationName: "Estación2",
                price: "10.0",
                amount: "10.0",
                tankFull: "false",
                odometer: "102",
                observation: "",
                date: new Date().toISOString().split('T')[0],   // fecha en formato YYYY-MM-DD
                hour: new Date().toISOString().split('T')[1],    // hora en formato HH:mm:ss
                vehiclePlate: "ABC123"
            }
            await refuelingCollection.insertOne(refueling1);
            await refuelingCollection.insertOne(refueling2);
        } catch (err) {
            console.error("❌ Error inicializando refueling en flotas.refuelings:", err);
        }
    },

    insertRefueling: async function (refueling) {
        try {
            const database = this.dbClient.db(this.database);
            const refuelingCollection = database.collection(this.collectionName);
            const result = await refuelingCollection.insertOne(refueling);
            return result.insertedId;
        } catch (error) {
            throw error;
        }
    },

    deleteRefueling: async function (filter, options) {
        try {
            const db = this.dbClient.db(this.database);
            const refuelingCollection = db.collection(this.collectionName);
            const result = await refuelingCollection.deleteOne(filter, options);
            return result;
        } catch (error) {
            throw error;
        }
    },

    getRefuelings: async function (filter, options) {
        try {
            const database = this.dbClient.db(this.database);
            const refuelingCollection = database.collection(this.collectionName);
            const refuelings = await refuelingCollection.find(filter, options).toArray();
            return refuelings;
        } catch (error) {
            throw (error);
        }
    },

    getPg: async function (filter = {}, options = {}, page = 1, limit = 5) {
        try {
            page = parseInt(page) || 1;
            limit = parseInt(limit) || 5;

            const database = this.dbClient.db(this.database);
            const refuelingCollection = database.collection(this.collectionName);

            const total = await refuelingCollection.countDocuments(filter);

            const docs = await refuelingCollection.find(filter, options)
                .skip((page - 1) * limit)
                .limit(limit)
                .toArray();

            return { docs, total };
        } catch (error) {
            throw error;
        }
    }
};