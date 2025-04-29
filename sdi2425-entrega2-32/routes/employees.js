const crypto = require('crypto');

module.exports = function (app, usersRepository) {

    // Mostrar formulario de alta de empleado
    app.get("/employees/add", function (req, res) {
        res.render("employees/add.twig", { errors: [] });
    });

    // Procesar alta de empleado
    app.post("/employees/add", async function (req, res) {
        const { dni, name, lastName } = req.body;
        const errors = [];

        if (!dni || !name || !lastName || dni.trim() === '' || name.trim() === '' || lastName.trim() === '') {
            errors.push("Todos los campos son obligatorios.");
        }

        if (!/^\d{8}[A-Z]$/i.test(dni)) {
            errors.push("Formato de DNI incorrecto.");
        }

        try {
            const existingUser = await usersRepository.findUser({ dni });
            if (existingUser) {
                errors.push("Ese DNI ya existe en el sistema.");
            }
        } catch (err) {
            console.error("Error comprobando DNI:", err);
            errors.push("Error interno al comprobar el DNI.");
        }

        if (errors.length > 0) {
            return res.render("employees/add.twig", { errors, dni, name, lastName });
        }

        const passwordRaw = crypto.randomBytes(6).toString('base64') + "@Aa1!";
        const securePassword = app.get("crypto").createHmac('sha256', app.get('clave')).update(passwordRaw).digest("hex");

        const user = {
            dni,
            name,
            lastName,
            password: securePassword,
            role: "standard"
        };

        try {
            await usersRepository.insertUser(user);
            res.render("employees/add.twig", {
                successMessage: `Empleado creado con contraseña: ${passwordRaw}`,
                errors: []
            });
        } catch (error) {
            console.error("Error insertando empleado:", error);
            res.render("employees/add.twig", {
                errors: ["Error al registrar el empleado."],
                dni,
                name,
                lastName
            });
        }
    });

    // Listado paginado de empleados
    app.get("/employees/list", async function (req, res) {
        const page = parseInt(req.query.page) || 1;
        const limit = 5;

        try {
            const result = await usersRepository.getPg({}, {}, page, limit);
            res.render("employees/list.twig", {
                employees: result.docs,
                currentPage: page,
                totalPages: Math.ceil(result.total / limit)
            });
        } catch (error) {
            console.error("Error listando empleados:", error);
            res.render("employees/list.twig", { employees: [], currentPage: 1, totalPages: 1, errors: ["No se pudo cargar la lista."] });
        }
    });

    // Editar empleado
    app.get("/employees/edit/:dni", async function (req, res) {
        try {
            const employee = await usersRepository.findUser({ dni: req.params.dni });
            if (!employee) return res.redirect("/employees/list");
            res.render("employees/edit.twig", { employee, errors: [] });
        } catch (err) {
            console.error("Error cargando empleado:", err);
            res.redirect("/employees/list");
        }
    });

    app.post("/employees/edit/:dni", async function (req, res) {
        const { name, lastName, role } = req.body;
        const dni = req.params.dni;
        const errors = [];

        if (!name || !lastName || name.trim() === '' || lastName.trim() === '') {
            errors.push("Nombre y apellidos no pueden estar vacíos.");
        }

        if (errors.length > 0) {
            return res.render("employees/edit.twig", { employee: { dni, name, lastName, role }, errors });
        }

        try {
            await usersRepository.update({ dni }, { name, lastName, role });
            res.redirect("/employees/list");
        } catch (err) {
            console.error("Error actualizando empleado:", err);
            res.render("employees/edit.twig", {
                employee: { dni, name, lastName, role },
                errors: ["Error al actualizar el empleado."]
            });
        }
    });
};
