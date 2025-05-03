module.exports = function (app, usersRepository, logsRepository) {

  // Login (Generar login)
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

  // Login (Envío de datos)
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
      return res.redirect("/users/login?message=Error interno&messageType=alert-danger");
    }
  });

  // Logout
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
