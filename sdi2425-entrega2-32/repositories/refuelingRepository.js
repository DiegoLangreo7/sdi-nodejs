module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "refuelings",

    init: function(app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
    },

    insertRefueling: async function (refueling) {
        try {
            await this.dbClient.connect();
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
            await this.dbClient.connect();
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
            await this.dbClient.connect();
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