$(document).ready(function() {
    const API = '/api/v1.0';
    let token = getCookie('token') || '';

    function showNav(auth) {
        $('#nav-login')[ auth ? 'addClass' : 'removeClass' ]('d-none');
        $('#nav-vehicles, #nav-mytrips, #nav-logout')[ auth ? 'removeClass' : 'addClass' ]('d-none');
    }

    function loadWidget(file, callback) {
        $('#widget-container').load(file, callback);
    }

    // --- Navegación ---
    $('#btn-login').click(() => loadWidget('widget-login.html'));
    $('#btn-vehicles').click(() => loadWidget('widget-vehicles.html', loadVehicles));
    $('#btn-mytrips').click(() => loadWidget('widget-trayectos-usuario.html', loadMyTrips));
    $('#btn-logout').click(() => {
        deleteCookie('token');
        token = '';
        showNav(false);
        loadWidget('widget-login.html');
    });

    // Arranque
    if (token) {
        showNav(true);
        loadWidget('widget-vehicles.html', loadVehicles);
    } else {
        showNav(false);
        loadWidget('widget-login.html');
    }

    // --- C1 Login ---
    $(document).on('click', '#do-login', function() {
        const email = $('#inp-email').val(), pwd = $('#inp-pass').val();
        $.ajax({
            url: API + '/users/login',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ email, password: pwd })
        })
            .done(function(res) {
                token = res.token;
                setCookie('token', token, 1);
                showNav(true);
                loadWidget('widget-vehicles.html', loadVehicles);
            })
            .fail(function(xhr) {
                $('#login-error').html(
                    `<div class="alert alert-danger">` +
                    (xhr.status === 401
                        ? 'Credenciales incorrectas'
                        : 'Error de servidor') +
                    `</div>`
                );
            });
    });

    // --- C2 Listar Vehículos Disponibles ---
    function loadVehicles() {
        $('#vehicles-error').empty();
        $.ajax({
            url: API + '/vehicles/available',
            type: 'GET',
            headers: { token: token }          // ← aquí
        })
            .done(function(list) {
                const $b = $('#vehicles-body').empty();
                list.forEach(v => {
                    $b.append(
                        `<tr>
                     <td>${v.plate}</td>
                     <td>${v.brand} ${v.model}</td>
                     <td>
                       <button class="btn btn-sm btn-success btn-start" data-id="${v._id}">
                         Iniciar trayecto
                       </button>
                       <button class="btn btn-sm btn-info btn-view" data-id="${v._id}">
                         Ver trayectos
                       </button>
                     </td>
                   </tr>`
                    );
                });
            })
            .fail(() => {
                $('#vehicles-error').html('<div class="alert alert-danger">No autorizado</div>');
            });
    }

    // Acciones de fila Vehículos
    $(document).on('click', '.btn-start', function() {
        window.currentVehicle = $(this).data('id');
        loadWidget('widget-start-trayecto.html', initStartForm);
    });
    $(document).on('click', '.btn-view', function() {
        window.currentVehicle = $(this).data('id');
        loadWidget('widget-trayectos-vehiculo.html', loadTripsByVehicle);
    });

    // --- C3 Iniciar Trayecto ---
    function initStartForm() {
        $('#start-error').empty();
        $('#start-title').text(`Iniciar Trayecto (${window.currentVehicle})`);
    }
    $(document).on('click', '#do-start-trip', function() {
        const odo = Number($('#inp-odo').val());
        const obs = $('#inp-obs').val();
        $.ajax({
            url: API + '/trayectos/start',
            type: 'POST',
            contentType: 'application/json',
            headers: { token: token },       // ← aquí
            data: JSON.stringify({
                plate: window.currentVehicle,
                odometer: odo,
                observations: obs
            })
        })
            .done(() => {
                loadWidget('widget-trayectos-vehiculo.html', loadTripsByVehicle);
            })
            .fail(xhr => {
                $('#start-error').html(`<div class="alert alert-danger">${xhr.responseJSON.message}</div>`);
            });
    });
    $(document).on('click', '#back-to-vehicles', () => loadWidget('widget-vehicles.html', loadVehicles));

    // --- C4 Listar Trayectos por Vehículo ---
    function loadTripsByVehicle() {
        $('#trips-vehicle-error').empty();
        $('#trips-vehicle-title').text(`Trayectos de Vehículo ${window.currentVehicle}`);
        $.ajax({
            url: API + `/trayectos/vehicle/${window.currentVehicle}`,
            type: 'GET',
            headers: { token: token }       // ← aquí
        })
            .done(function(list) {
                const $b = $('#trips-vehicle-body').empty();
                list.forEach(t => {
                    $b.append(
                        `<tr>
                     <td>${new Date(t.dateTime).toLocaleString()}</td>
                     <td>${t.endDateTime
                            ? new Date(t.endDateTime).toLocaleString()
                            : '—'}</td>
                     <td>${t.kilometerCount != null
                            ? t.kilometerCount
                            : '—'}</td>
                     <td>${t.userId}</td>
                   </tr>`
                    );
                });
            })
            .fail(() => {
                $('#trips-vehicle-error').html('<div class="alert alert-danger">No autorizado</div>');
            });
    }
    $(document).on('click', '#back-to-vehicles-2', () => loadWidget('widget-vehicles.html', loadVehicles));

    // --- C5 Mis Trayectos de Usuario ---
    function loadMyTrips() {
        $('#trips-user-error').empty();
        $.ajax({
            url: API + '/trayectos/user',
            type: 'GET',
            headers: { token: token }       // ← aquí
        })
            .done(function(list) {
                const $b = $('#trips-user-body').empty();
                list.forEach(t => {
                    $b.append(
                        `<tr>
                     <td>${t.vehicleId}</td>
                     <td>${new Date(t.dateTime).toLocaleString()}</td>
                     <td>${t.endDateTime
                            ? new Date(t.endDateTime).toLocaleString()
                            : '—'}</td>
                     <td>${t.kilometerCount != null
                            ? t.kilometerCount + ' km'
                            : '—'}</td>
                   </tr>`
                    );
                });
            })
            .fail(() => {
                $('#trips-user-error').html('<div class="alert alert-danger">No autorizado</div>');
            });
    }
});
