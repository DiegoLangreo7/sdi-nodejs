const express = require('express');
const userSessionRouter = express.Router();

userSessionRouter.use(function(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        console.log("Acceso no autorizado. Redirigiendo a login.");
        res.redirect("/users/login");
    }
});

module.exports = userSessionRouter;