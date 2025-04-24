// repositories/trayectosRepository.js
const { ObjectId } = require('mongodb');

module.exports = {
    mongoClient: null,
    app: null,
    database: "flotas",
    collectionName: "trayectos",

    init: function(app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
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
