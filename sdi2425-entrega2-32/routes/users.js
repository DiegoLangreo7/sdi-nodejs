module.exports = function (app, usersRepository) {

  app.get('/users/login', function (req, res) {
    res.render('users/login.twig', {
      message: req.query.message,
      messageType: req.query.messageType
    });
  });

  app.post('/users/login', function (req, res) {
    const securePassword = app.get('crypto').createHmac('sha256', app.get('clave'))
        .update(req.body.password || '')
        .digest('hex');

    const filter = {
      email: req.body.email,
      password: securePassword
    };

    usersRepository.findUser(filter, {}).then(user => {
      if (!user) {
        req.session.user = null;
        return res.redirect("/users/login?message=Credenciales incorrectas&messageType=alert-danger");
      } else {
        req.session.user = user.email;
        return res.redirect("/publications");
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

  app.get('/users/signup', function (req, res) {
    res.render('users/signup.twig');
  });

  app.post('/users/signup', function (req, res) {
    const securePassword = app.get('crypto').createHmac('sha256', app.get('clave'))
        .update(req.body.password || '')
        .digest('hex');

    const user = {
      email: req.body.email,
      password: securePassword
    };

    usersRepository.insertUser(user).then(userId => {
      res.redirect("/users/login?message=Usuario registrado correctamente&messageType=alert-info");
    }).catch(error => {
      console.error('Error al insertar usuario:', error);
      res.redirect("/users/signup?message=Error al registrar usuario&messageType=alert-danger");
    });
  });

};
