module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "users",

    init: async function (app, dbClient) {
        this.dbClient = dbClient;
        this.app = app;
        await this.dbClient.connect(); // Conectamos aquí UNA VEZ
        console.log("Conectado a MongoDB (flotas)");

        const database = this.dbClient.db(this.database);
        const usersCollection = database.collection(this.collectionName);

        try {
            // Verificar si ya existe el admin
            const adminUser = await usersCollection.findOne({ dni: "12345678Z" });

            if (!adminUser) {
                const securePassword = this.app.get("crypto").createHmac('sha256', this.app.get('clave'))
                    .update("@Dm1n1str@D0r").digest("hex");

                const user = {
                    dni: "12345678Z",
                    name: "Administrador",
                    lastName: "Sistema",
                    password: securePassword,
                    role: "admin"
                };

                await usersCollection.insertOne(user);
                console.log("✅ Usuario administrador creado correctamente");
            } else {
                console.log("ℹ️ Usuario administrador ya existente");
            }
        } catch (error) {
            console.error("❌ Error comprobando/creando admin:", error);
        }
    },

    findUser: async function (filter, options = {}) {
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
    },

    update: async function (filter, updateDoc) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            await usersCollection.updateOne(filter, { $set: updateDoc });
        } catch (error) {
            throw error;
        }
    },

    delete: async function (filter) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            await usersCollection.deleteOne(filter);
        } catch (error) {
            throw error;
        }
    },

    getPg: async function (filter = {}, options = {}, page = 1, limit = 5) {
        try {
            page = parseInt(page) || 1;
            limit = parseInt(limit) || 5;

            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);

            const total = await usersCollection.countDocuments(filter);

            const docs = await usersCollection.find(filter, options)
                .skip((page - 1) * limit)
                .limit(limit)
                .toArray();

            return { docs, total };
        } catch (error) {
            throw error;
        }
    }
};
