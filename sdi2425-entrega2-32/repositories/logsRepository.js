/**
 * Log repository module for interacting with the "logs" collection in the "flotas" database.
 * Provides methods to initialize the repository, insert logs, find logs, and delete logs.
 */

module.exports = {
    dbClient: null,
    app: null,
    database: "flotas",
    collectionName: "logs",

    /**
     * Initializes the repository with the application instance and database client.
     * @param {Object} app - The Express application instance.
     * @param {Object} dbClient - The MongoDB client instance.
     */
    init: function (app, dbClient) {
        this.app = app;
        this.dbClient = dbClient;
    },

    /**
     * Inserts a new log entry into the logs collection. Adds a timestamp automatically.
     * @param {Object} log - The log object to insert. Should contain at least `type` and `message`.
     * @returns {Promise<void>}
     * @throws {Error} If the insertion fails.
     */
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

    /**
     * Retrieves logs matching a filter, sorted by timestamp (newest first).
     * @param {Object} [filter={}] - The filter to apply to the query.
     * @returns {Promise<Array>} Array of log entries matching the filter.
     * @throws {Error} If the query fails.
     */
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

    /**
     * Deletes all logs matching the specified filter.
     * @param {Object} [filter={}] - The filter to determine which logs to delete.
     * @returns {Promise<Object>} The result of the deletion operation.
     * @throws {Error} If the deletion fails.
     */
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
