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
        console.log("Acceso denegado: no es admin. Redirigiendo a la vista del usuario.");
        return res.redirect("/trayectos/user/list");
    }
});

module.exports = adminSessionRouter;
