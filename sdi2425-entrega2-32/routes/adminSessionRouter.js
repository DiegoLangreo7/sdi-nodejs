const express = require('express');
const adminSessionRouter = express.Router();

/**
 * Middleware that restricts access to routes requiring administrator privileges.
 *
 * - If no user session is present, the request is redirected to the login page.
 * - If a user is logged in but does not have the 'admin' role, an "Access denied" message is shown.
 * - If the user is authenticated as an admin, the request proceeds to the next middleware or route.
 *
 * @name adminSessionRouter
 * @function
 * @memberof module:middlewares
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Callback to pass control to the next middleware
 */
adminSessionRouter.use(function (req, res, next) {
    if (!req.session.user) {
        console.log("No autenticado. Redirigiendo a login.");
        return res.redirect("/users/login");
    }

    if (req.session.user.role === 'admin') {
        // User has admin role, proceed to next handler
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
