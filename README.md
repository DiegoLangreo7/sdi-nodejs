```text
+--------------------------------------------------------------+
|                                                              |
|         _____      ___ _    ___ _____ _   ___                |
|       _/ |_| \_   | __| |  / _ \_   _/_\ / __|               |
|      |  _____  |  | _|| |_| (_) || |/ _ \\__ \               |
|      '-O-----O-'  |_| |____\___/ |_/_/ \_\___/               |
|                                                              |
|    > Gestion de Flotas Web & API REST (Node.js + MongoDB)    |
|                                                              |
+--------------------------------------------------------------+
```

---

## Qué es

Aplicación web y **API REST** para la gestión de flotas de vehículos corporativos construida con **Node.js**, **Express** y **MongoDB**, combinando vistas renderizadas en servidor (**Twig**) con un **cliente SPA** que consume los endpoints autenticados por **JWT**.

- **Web MVC (Express + Twig):** gestión de empleados, vehículos, trayectos, repostajes y logs con sesiones (`express-session`), hashing HMAC-SHA256 y control de acceso por rol mediante middlewares.
- **Persistencia NoSQL (MongoDB):** base de datos `flotas` con inicialización automática de administrador y 15 empleados de prueba al arrancar.
- **API REST v1.0 (`/api/v1.0/...`):** endpoints protegidos con **JSON Web Tokens (JWT)** para consultar vehículos, iniciar/consultar trayectos y gestionar repostajes.
- **Cliente SPA (`public/apiclient/`):** interfaz desacoplada por widgets HTML/JS que consume la API REST.
- **Pruebas E2E:** proyecto Maven independiente (`sdi2425-entrega2-test-32/`) con tests funcionales en **Selenium** y **JUnit 5**.

```text
EII-SDI-NodeJS/
|-- sdi2425-entrega2-32/          # Aplicacion principal (Express + MongoDB)
|   |-- app.js                    # Configuracion, middlewares y montaje de rutas
|   |-- bin/www                   # Arranque del servidor HTTP (:3000)
|   |-- repositories/             # Acceso a colecciones de MongoDB
|   |-- routes/                   # Rutas web + routes/api/apiV1.0.js (JWT)
|   |-- views/                    # Plantillas Twig
|   +-- public/
|       +-- apiclient/            # Cliente SPA (client.html + widgets)
+-- sdi2425-entrega2-test-32/     # Suite de pruebas E2E (Selenium + JUnit 5)
```

---

## Tecnologías

![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-NoSQL-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Twig](https://img.shields.io/badge/Twig-Templates-BACF29?style=flat-square&logoColor=black)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![REST API](https://img.shields.io/badge/API-REST%20v1.0-2B5B84?style=flat-square)
![Selenium](https://img.shields.io/badge/Selenium-JUnit%205-43B02A?style=flat-square&logo=selenium&logoColor=white)

---

## Cómo probarlo

Requiere **Node.js** y una instancia local de **MongoDB** escuchando en `mongodb://localhost:27017`.

```bash
git clone https://github.com/DiegoLangreo7/EII-SDI-NodeJS.git
cd EII-SDI-NodeJS/sdi2425-entrega2-32
npm install
npm start
```

- **Aplicación web (Twig):** `http://localhost:3000`
- **Cliente SPA (API REST):** `http://localhost:3000/apiclient/client.html`

**Usuarios de prueba** (creados automáticamente en MongoDB):
- **Administrador:** `12345678Z` / `@Dm1n1str@D0r`
- **Empleados estándar:** `10000001S` .. `10000015S` / `Us3r@1-PASSW` .. `Us3r@15-PASSW`

---

## Autores

- **Diego García González** ([@DiegoLangreo7](https://github.com/DiegoLangreo7))
- **Fernando Begega Suárez** ([@fernandoBegegaS](https://github.com/fernandoBegegaS))
- **Daniel Álvarez Blanco** ([@DanielAB95](https://github.com/DanielAB95))
- **Carlos Cabrera Moral** ([@germandelallana](https://github.com/germandelallana))
