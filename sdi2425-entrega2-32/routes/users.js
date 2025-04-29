module.exports = function (app, usersRepository) {

  app.get('/users/login', function (req, res) {
    if (req.session.user) {

      // Ya está logueado: redirigirlo a su zona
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


  app.post('/users/login', function (req, res) {
    const securePassword = app.get('crypto').createHmac('sha256', app.get('clave'))
        .update(req.body.password || '')
        .digest('hex');

    const filter = {
      dni: req.body.dni,
      password: securePassword
    };

    usersRepository.findUser(filter, {}).then(user => {
      if (!user) {
        req.session.user = null;
        return res.redirect("/users/login?message=Credenciales incorrectas&messageType=alert-danger");
      } else {
        req.session.user = {
          dni: user.dni,
          role: user.role
        };

        if (user.role === "admin") {
          return res.redirect("/employees/list");
        } else {
          return res.redirect("/trayectos/user/list");
        }
      }
    }).catch(error => {
      console.error('Error al buscar usuario:', error);
      req.session.user = null;
      return res.redirect("/users/login?message=Error interno&messageType=alert-danger");
    });
  });

  app.get('/users/logout', function (req, res) {
    req.session.destroy(() => {
      res.redirect('/users/login?logout=true');
    });
  });
};
