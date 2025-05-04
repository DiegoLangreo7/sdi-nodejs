/**
 * Repository module for managing users in the "flotas" MongoDB database.
 * Provides methods to initialize the collection and perform CRUD and paginated queries.
 */

module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "users",

    /**
     * Initializes the repository by connecting to the database and seeding admin and test users if not present.
     * @param {Object} app - The Express application instance.
     * @param {Object} dbClient - The MongoDB client instance.
     */
    init: async function (app, dbClient) {
        this.dbClient = dbClient;
        this.app = app;
        await this.dbClient.connect();

        const database = this.dbClient.db(this.database);
        const usersCollection = database.collection(this.collectionName);

        try {
            // Insert default admin if it does not exist
            const adminUser = await usersCollection.findOne({ dni: "12345678Z" });
            if (!adminUser) {
                const securePassword = app.get("crypto").createHmac('sha256', app.get('clave'))
                    .update("@Dm1n1str@D0r").digest("hex");
                await usersCollection.insertOne({
                    dni: "12345678Z",
                    name: "John",
                    lastName: "Conway",
                    email: "admin@example.com",
                    password: securePassword,
                    role: "admin"
                });
                console.log("✅ Usuario administrador creado correctamente");
            } else {
                console.log("ℹ️ Usuario administrador ya existente");
            }

            // Insert 15 default test employees if they don't exist
            for (let i = 1; i <= 15; i++) {
                const dni = "100000" + (i < 10 ? "0" + i : i) + "S";
                const passwordPlain = `Us3r@${i}-PASSW`;
                const exists = await usersCollection.findOne({ dni });
                if (!exists) {
                    const hashed = app.get("crypto").createHmac('sha256', app.get('clave'))
                        .update(passwordPlain).digest("hex");
                    await usersCollection.insertOne({
                        dni,
                        name: `Empleado${i}`,
                        lastName: `Apellido${i}`,
                        email: `empleado${i}@example.com`,
                        password: hashed,
                        role: "standard"
                    });
                    console.log(`✅ Empleado ${dni} insertado`);
                } else {
                    console.log(`ℹ️ Empleado ${dni} ya existe`);
                }
            }

        } catch (error) {
            console.error("❌ Error inicializando usuarios:", error);
        }
    },

    /**
     * Finds a single user matching the specified filter.
     * @param {Object} filter - MongoDB query filter.
     * @param {Object} [options={}] - Additional query options.
     * @returns {Promise<Object|null>} Found user document or null.
     */
    findUser: async function (filter, options = {}) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            return await usersCollection.findOne(filter, options);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Inserts a new user document into the collection.
     * @param {Object} user - The user object to insert.
     * @returns {Promise<string>} The inserted document's ID.
     */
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

    /**
     * Updates a user document that matches the given filter.
     * @param {Object} filter - MongoDB filter to locate the user.
     * @param {Object} updateDoc - Fields to update.
     * @returns {Promise<void>}
     */
    update: async function (filter, updateDoc) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            await usersCollection.updateOne(filter, { $set: updateDoc });
        } catch (error) {
            throw error;
        }
    },

    /**
     * Deletes a user document that matches the given filter.
     * @param {Object} filter - MongoDB filter to locate the user.
     * @returns {Promise<void>}
     */
    delete: async function (filter) {
        try {
            const database = this.dbClient.db(this.database);
            const usersCollection = database.collection(this.collectionName);
            await usersCollection.deleteOne(filter);
        } catch (error) {
            throw error;
        }
    },

    /**
     * Retrieves a paginated list of users matching a filter.
     * @param {Object} [filter={}] - MongoDB filter.
     * @param {Object} [options={}] - MongoDB find options.
     * @param {number} [page=1] - Page number (1-based).
     * @param {number} [limit=5] - Number of documents per page.
     * @returns {Promise<{docs: Array, total: number}>} Paginated result.
     */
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
