/**
 * Defines authentication routes: login and logout.
 *
 * @param {Object} app - The Express application instance.
 * @param {Object} usersRepository - Repository for querying user data.
 * @param {Object} logsRepository - Repository for logging user actions.
 */
module.exports = function (app, usersRepository, logsRepository) {

  /**
   * GET /users/login
   * Renders the login form if the user is not authenticated.
   * If the user is already authenticated, redirects based on role:
   * - Admins go to /employees/list
   * - Standard users go to /trayectos/user/list
   */
  app.get('/users/login', function (req, res) {
    if (req.session.user) {
      if (req.session.user.role === 'admin') {
        return res.redirect('/employees/list');
      } else {
        return res.redirect('/trayectos/user/list');
      }
    }

    res.render('users/login.twig', {
      message: req.query.message,
      messageType: req.query.messageType,
      logoutSuccess: req.query.logout
    });
  });

  /**
   * POST /users/login
   * Handles user authentication.
   * - Encrypts the password.
   * - Verifies credentials against the database.
   * - Creates a session if successful.
   * - Logs the outcome (success or failure).
   *
   * Redirects to:
   * - /employees/list for admins
   * - /trayectos/user/list for standard users
   * - /users/login with error message on failure
   */
  app.post('/users/login', async function (req, res) {
    const securePassword = app.get('crypto').createHmac('sha256', app.get('clave'))
        .update(req.body.password || '')
        .digest('hex');

    const filter = {
      dni: req.body.dni,
      password: securePassword
    };

    try {
      const user = await usersRepository.findUser(filter, {});
      if (!user) {
        await logsRepository.insertLog({
          type: "LOGIN-ERR",
          message: `Intento fallido de login con DNI: ${req.body.dni}`
        });

        req.session.user = null;
        return res.redirect("/users/login?message=Credenciales incorrectas&messageType=alert-danger");
      } else {
        req.session.user = {
          dni: user.dni,
          role: user.role
        };

        await logsRepository.insertLog({
          type: "LOGIN-EX",
          message: `Inicio de sesión exitoso del usuario ${user.dni}`
        });

        if (user.role === "admin") {
          return res.redirect("/employees/list");
        } else {
          return res.redirect("/trayectos/user/list");
        }
      }
    } catch (error) {
      console.error('Error al buscar usuario:', error);
      req.session.user = null;
      return res.redirect("/users/login?message=Internal error&messageType=alert-danger");
    }
  });

  /**
   * GET /users/logout
   * Destroys the current user session and redirects to the login page.
   * Also logs the logout action if the user was authenticated.
   */
  app.get('/users/logout', async function (req, res) {
    const dni = req.session.user?.dni;
    if (dni) {
      await logsRepository.insertLog({
        type: "LOGOUT",
        message: `Cierre de sesión del usuario ${dni}`
      });
    }
    req.session.destroy(() => {
      res.redirect('/users/login?logout=true');
    });
  });
};