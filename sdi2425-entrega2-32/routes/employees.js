/**
 * Generates a strong 12-character password including:
 * at least one uppercase letter, one lowercase letter, one digit,
 * and one special character.
 * @returns {string} A secure random password
 */
function generateStrongPassword() {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const specials = "@#$%&*+!?";
    const all = upper + lower + numbers + specials;

    let password = '';
    password += upper[Math.floor(Math.random() * upper.length)];
    password += lower[Math.floor(Math.random() * lower.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += specials[Math.floor(Math.random() * specials.length)];

    for (let i = 4; i < 12; i++) {
        password += all[Math.floor(Math.random() * all.length)];
    }

    // Shuffle characters to avoid predictable patterns
    return password.split('').sort(() => 0.5 - Math.random()).join('');
}

/**
 * Configures employee-related routes in the Express app.
 *
 * @param {Express.Application} app - The Express application instance.
 * @param {Object} usersRepository - Data access layer for user-related operations.
 * @param {Object} logsRepository - Repository used to log events (e.g., user creation).
 */
module.exports = function (app, usersRepository, logsRepository) {

    /**
     * GET /employees/add
     * Renders the form to add a new employee.
     */
    app.get("/employees/add", function (req, res) {
        res.render("employees/add.twig", { errors: [] });
    });

    /**
     * POST /employees/add
     * Processes the employee creation form. Validates input,
     * generates a password, encrypts it, stores the employee, and logs the action.
     */
    app.post("/employees/add", async function (req, res) {
        const { dni, name, lastName, email } = req.body;
        const errors = [];

        // Basic field validations
        if (!dni || !name || !lastName || !email ||
            dni.trim() === '' || name.trim() === '' || lastName.trim() === '' || email.trim() === '') {
            errors.push("Todos los campos son obligatorios.");
        }

        if (dni.trim() !== dni || name.trim() !== name || lastName.trim() !== lastName || email.trim() !== email) {
            errors.push("Los campos no deben empezar ni terminar con espacios.");
        }

        if (!/^\d{8}[A-Z]$/i.test(dni)) {
            errors.push("Formato de DNI incorrecto.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("Formato de email incorrecto.");
        }

        // Check for duplicate DNI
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
            return res.render("employees/add.twig", { errors, dni, name, lastName, email });
        }

        // Generate and encrypt password
        const passwordRaw = generateStrongPassword();
        const securePassword = app.get("crypto").createHmac('sha256', app.get('clave'))
            .update(passwordRaw)
            .digest("hex");

        // Build user object
        const user = {
            dni,
            name,
            lastName,
            email,
            password: securePassword,
            role: "standard"
        };

        // Save to database and log the event
        try {
            await usersRepository.insertUser(user);
            await logsRepository.insertLog({
                type: "ALTA",
                message: `Alta de usuario: ${dni}`
            });

            res.render("employees/add.twig", {
                successMessage: "Empleado creado correctamente.",
                passwordGenerated: passwordRaw,
                errors: []
            });
        } catch (error) {
            console.error("Error insertando empleado:", error);
            res.render("employees/add.twig", {
                errors: ["Error al registrar el empleado."],
                dni,
                name,
                lastName,
                email
            });
        }
    });

    /**
     * GET /employees/list
     * Displays a paginated list of employees.
     */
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
            res.render("employees/list.twig", {
                employees: [],
                currentPage: 1,
                totalPages: 1,
                errors: ["No se pudo cargar la lista."]
            });
        }
    });

    /**
     * GET /employees/edit/:dni
     * Loads the form to edit an employee's details.
     */
    app.get("/employees/edit/:dni", async function (req, res) {
        try {
            const employee = await usersRepository.findUser({ dni: req.params.dni });
            if (!employee) return res.redirect("/employees/list");
            res.render("employees/edit.twig", {
                employee,
                errors: [],
                sessionUser: req.session.user
            });
        } catch (err) {
            console.error("Error cargando empleado:", err);
            res.redirect("/employees/list");
        }
    });

    /**
     * POST /employees/edit/:dni
     * Processes the submitted form to update an employee's data.
     */
    // POST /employees/edit/:dni
    app.post("/employees/edit/:dni", async function (req, res) {
        const { dni, name, lastName, email, role } = req.body;
        const dniOriginal = req.params.dni;
        const errors = [];

        // Validaciones básicas
        if (!dni || !name || !lastName || !email ||
            dni.trim() === '' || name.trim() === '' || lastName.trim() === '' || email.trim() === '') {
            errors.push("Todos los campos son obligatorios.");
        }

        if (dni.trim() !== dni || name.trim() !== name || lastName.trim() !== lastName || email.trim() !== email) {
            errors.push("Los campos no deben empezar ni terminar con espacios.");
        }

        if (!/^\d{8}[A-Z]$/i.test(dni)) {
            errors.push("Formato de DNI incorrecto.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("Formato de email incorrecto.");
        }

        try {
            if (dni !== dniOriginal) {
                const existingUser = await usersRepository.findUser({ dni });
                if (existingUser) {
                    errors.push("El DNI ya está registrado por otro empleado.");
                }
            }
        } catch (err) {
            console.error("Error comprobando DNI:", err);
            errors.push("Error interno comprobando DNI.");
        }

        if (errors.length > 0) {
            return res.render("employees/edit.twig", {
                employee: { dni, name, lastName, email, role },
                errors,
                sessionUser: req.session.user
            });
        }

        const updateFields = { dni, name, lastName, email };

        if (req.session.user && req.session.user.role === 'admin') {
            if (req.session.user.dni !== dniOriginal) {
                updateFields.role = role;
            } else {
                updateFields.role = 'admin'; // Protege al admin actual de degradarse
            }
        }

        try {
            await usersRepository.update({ dni: dniOriginal }, updateFields);

            const updatedEmployee = { ...updateFields };

            res.render("employees/edit.twig", {
                employee: updatedEmployee,
                successMessage: "Empleado modificado correctamente.",
                errors: [],
                sessionUser: req.session.user
            });
        } catch (err) {
            console.error("Error actualizando empleado:", err);
            res.render("employees/edit.twig", {
                employee: { dni, name, lastName, email, role },
                errors: ["Error al modificar el empleado."],
                sessionUser: req.session.user
            });
        }
    });


    /**
     * GET /employees/delete/:dni
     * Deletes an employee based on DNI.
     */
    app.get("/employees/delete/:dni", async function (req, res) {
        const dni = req.params.dni;

        try {
            await usersRepository.delete({ dni });
            res.redirect("/employees/list");
        } catch (err) {
            console.error("Error eliminando empleado:", err);
            res.redirect("/employees/list");
        }
    });

    /**
     * GET /employees/details/:dni
     * Displays the detailed view of an employee.
     */
    app.get("/employees/details/:dni", async function (req, res) {
        try {
            const employee = await usersRepository.findUser({ dni: req.params.dni });
            if (!employee) {
                return res.redirect("/employees/list");
            }
            res.render("employees/details.twig", { employee });
        } catch (err) {
            console.error("Error mostrando detalles:", err);
            res.redirect("/employees/list");
        }
    });
};