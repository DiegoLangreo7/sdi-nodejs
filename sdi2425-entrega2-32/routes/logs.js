module.exports = function (app, logsRepository) {

    // Mostrar logs (todos o filtrados por tipo)
    app.get("/logs/get", async function (req, res) {
        const type = req.query.type;
        try {
            const logs = await logsRepository.find(type ? { type } : {});
            res.render("logs/list.twig", {
                logs,
                filterType: type
            });
        } catch (error) {
            console.error("Error mostrando logs:", error);
            res.render("logs/list.twig", {
                logs: [],
                filterType: type,
                errors: ["Error al cargar los logs."]
            });
        }
    });

    // Borrar logs por tipo
    app.post("/logs/delete", async function (req, res) {
        const type = req.body.type;
        try {
            await logsRepository.delete({ type });
            res.redirect("/logs/get");
        } catch (error) {
            console.error("Error borrando logs:", error);
            res.redirect("/logs/get?type=" + type);
        }
    });
};
