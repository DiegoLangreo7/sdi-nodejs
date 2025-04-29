const express = require('express');
const router = express.Router();

router.use(function (req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
        next();
    } else {
        res.status(403).render("error", {
            message: "Acceso denegado: solo disponible para administradores."
        });
    }
});

module.exports = router;
