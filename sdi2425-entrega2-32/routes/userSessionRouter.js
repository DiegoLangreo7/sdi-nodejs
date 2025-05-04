const express = require('express');
const userSessionRouter = express.Router();

/**
 * Middleware to protect routes requiring an authenticated session.
 *
 * - If a user session exists, proceeds to the next middleware or route.
 * - If no session is present, logs the attempt and redirects to the login page.
 */
userSessionRouter.use(function(req, res, next) {
    if (req.session.user) {
        // User is authenticated, proceed
        next();
    } else {
        // User is not authenticated, redirect to login
        console.log("Acceso no autorizado. Redirigiendo a login.");
        res.redirect("/users/login");
    }
});

module.exports = userSessionRouter;