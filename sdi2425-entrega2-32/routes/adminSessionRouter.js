const express = require('express');
const adminSessionRouter = express.Router();

adminSessionRouter.use(function(req, res, next) {
    if (!req.session.user) {
        console.log("No autenticado. Redirigiendo a login.");
        return res.redirect("/users/login");
    }

    if (req.session.user.role === 'admin') {
        next();
    } else {
        console.log("Acceso denegado: no es admin. Mostrando mensaje de acción no permitida.");
        return res.status(403).render("trayecto/list.twig", {
            trayectosList: [],
            totalPages: 1,
            currentPage: 1,
            forbiddenMessage: "Acción no permitida"
        });
    }
});

module.exports = adminSessionRouter;
