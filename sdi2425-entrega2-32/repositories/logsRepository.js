module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "logs",

    init: function (app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
    },

    insertLog: async function (log) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);

            log.timestamp = new Date();
            await col.insertOne(log);
        } catch (error) {
            throw error;
        }
    },

    find: async function (filter = {}) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);

            return await col.find(filter).sort({ timestamp: -1 }).toArray();
        } catch (error) {
            throw error;
        }
    },

    delete: async function (filter = {}) {
        try {
            await this.dbClient.connect();
            const database = this.dbClient.db(this.database);
            const col = database.collection(this.collectionName);

            return await col.deleteMany(filter);
        } catch (error) {
            throw error;
        }
    }
};
