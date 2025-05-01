module.exports = function(logsRepository) {
    return async function (req, res, next) {
        if (req.path !== "/favicon.ico") {
            try {
                // Crea una copia segura del body
                const safeBody = { ...req.body };
                if (safeBody.password) safeBody.password = "************";

                await logsRepository.insertLog({
                    type: "PET",
                    message: `[${req.method}] ${req.originalUrl} - body: ${JSON.stringify(safeBody)}`
                });
            } catch (e) {
                console.error("Error registrando log PET:", e);
            }
        }
        next();
    };
};
