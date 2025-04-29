module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "users",

    init: async function (app, dbClient) {
        this.dbClient = dbClient;
        this.app = app;
        await this.dbClient.connect(); // Conectamos aquí UNA VEZ como en el proyecto de clase
        console.log("Conectado a MongoDB (flotas)");
    },

    findUser: async function (filter, options) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            const user = await usersCollection.findOne(filter, options);
            return user;
        } catch (error) {
            throw error;
        }
    },

    insertUser: async function (user) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            const result = await usersCollection.insertOne(user);
            return result.insertedId;
        } catch (error) {
            throw error;
        }
    }
};