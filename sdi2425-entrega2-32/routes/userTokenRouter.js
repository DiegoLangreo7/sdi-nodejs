const jwt = require("jsonwebtoken");
const express = require('express');
const userTokenRouter = express.Router();

/**
 * Middleware to validate a JWT token for protected API routes.
 *
 * - Checks for the presence of a token in headers, body, or query parameters.
 * - Verifies the token using the secret key.
 * - Rejects requests if the token is invalid or older than 240 seconds.
 * - If valid, attaches the user info to `req.user` and continues to the next middleware or route.
 *
 * Responses:
 * - 403 Forbidden with error message if token is missing, invalid, or expired.
 */
userTokenRouter.use(function (req, res, next) {
    console.log("userAuthorRouter");
    let token = req.headers['token'] || req.body.token || req.query.token;

    if (token != null) {
        jwt.verify(token, 'secreto', {}, function (err, infoToken) {
            if (err || (Date.now() / 1000 - infoToken.time) > 240) {
                res.status(403).json({
                    authorized: false,
                    error: 'Token inválido o caducado'
                });
            } else {
                req.user = infoToken.user;
                next();
            }
        });
    } else {
        res.status(403).json({
            authorized: false,
            error: 'No hay Token'
        });
    }
});

module.exports = userTokenRouter;