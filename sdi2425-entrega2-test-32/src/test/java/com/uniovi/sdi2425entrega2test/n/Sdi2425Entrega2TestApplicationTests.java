package com.uniovi.sdi2425entrega2test.n;

import com.uniovi.sdi2425entrega2test.n.pageobjects.*;
import com.uniovi.sdi2425entrega2test.n.util.SeleniumUtils;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.json.simple.JSONObject;
import org.junit.jupiter.api.*;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.support.ui.Select;

import java.util.*;

@SuppressWarnings("unchecked")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class Sdi2425Entrega2TestApplicationTests {

    static String PathFirefox = "C:\\Program Files\\Mozilla Firefox\\firefox.exe";
    static String Geckodriver = Objects.requireNonNull(Sdi2425Entrega2TestApplicationTests.class
                    .getClassLoader()
                    .getResource("drivers/geckodriver-v0.30.0-win64.exe"))
                    .getPath();
    static WebDriver driver = getDriver(PathFirefox, Geckodriver);
    static String URL = "http://localhost:3000";
    static String URL_API = URL + "/apiclient/client.html";

    public static WebDriver getDriver(String PathFirefox, String Geckodriver) {
        System.setProperty("webdriver.firefox.bin", PathFirefox);
        System.setProperty("webdriver.gecko.driver", Geckodriver);
        driver = new FirefoxDriver();
        return driver;
    }

    @BeforeEach
    public void setUp() {
        driver.navigate().to(URL);
    }

    //Después de cada prueba se borran las cookies del navegador
    @AfterEach
    public void tearDown() {
        driver.manage().deleteAllCookies();
    }

    //Antes de la primera prueba
    @BeforeAll
    static public void begin() {
    }

    //Al finalizar la última prueba
    @AfterAll
    static public void end() {
//Cerramos el navegador al finalizar las pruebas
        driver.quit();
    }

    @Test
    @Order(1)
    public void PR01() {
        // Inicio de sesión con datos válidos (administrador)
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Comprobamos que aparece el texto de la vista de empleados
        String checkText = "Gestión de Usuarios";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
    }

    @Test
    @Order(2)
    public void PR02() {
        // Ir al login
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");

        // Login con empleado estándar
        PO_LoginView.fillLoginForm(driver, "10000003S", "Us3r@3-PASSW");

        // Comprobar que aparece el título correcto
        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");
    }


    @Test
    @Order(3)
    public void PR03() {
        // Ir al login
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");

        // Enviar formulario vacío
        PO_LoginView.fillLoginForm(driver, "", "");

        // Comprobar que sigue en la vista de login y aparece el mensaje de error
        SeleniumUtils.textIsPresentOnPage(driver, "Iniciar sesión");
    }

    @Test
    @Order(4)
    public void PR04() {
        // Ir al login
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");

        // Login con contraseña incorrecta
        PO_LoginView.fillLoginForm(driver, "10000001S", "incorrecta");

        // Comprobar que sigue en la vista de login con mensaje de error
        SeleniumUtils.textIsPresentOnPage(driver, "Iniciar sesión");
        SeleniumUtils.textIsPresentOnPage(driver, "Credenciales incorrectas");
    }

    @Test
    @Order(5)
    public void PR05() {
        // Login con usuario estándar
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Clic en cerrar sesión
        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");

        // Verificar mensaje de confirmación de cierre
        SeleniumUtils.textIsPresentOnPage(driver, " Sesión cerrada exitosamente.");

        // Verificar que está en la vista de login
        SeleniumUtils.textIsPresentOnPage(driver, "Iniciar sesión");
    }

    @Test
    @Order(6)
    public void PR06() {
        // Ir a página de inicio (sin login)
        driver.navigate().to(URL);

        // Comprobar que el botón "Cerrar sesión" NO está presente
        SeleniumUtils.textIsNotPresentOnPage(driver, "Cerrar sesión");
    }

    @Test
    @Order(7)
    public void PR07() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder a Agregar empleado
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/add']", 0);

        // Datos únicos válidos
        String dni = "99999999R";
        String name = "Test";
        String lastName = "Empleado";
        String email = "testempleado@uniovi.es";

        PO_AddEmpleadoView.fillForm(driver, dni, name, lastName, email);

        // Ver mensaje de éxito
        SeleniumUtils.textIsPresentOnPage(driver, "Empleado creado correctamente");

        // Volver al listado
        PO_PrivateView.checkClick(driver, "//a[contains(text(),'Volver al listado')]", 0);

        // Ir directamente a la página 4
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list?page=4']", 0);

        // Eliminar al usuario
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/delete/" + dni + "']", 0);
    }
    @Test
    @Order(8)
    public void PR08() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de registro
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/add']", 0);

        // Intentar registrar con todos los campos vacíos
        PO_AddEmpleadoView.fillForm(driver, "", "", "", "");

        // Comprobar que siguen en la misma vista y se muestran errores
        SeleniumUtils.textIsPresentOnPage(driver, "Agregar usuario");
    }

    @Test
    @Order(9)
    public void PR09() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de registro
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/add']", 0);

        // Intentar registrar con DNI inválido
        String dni = "123"; // Formato incorrecto
        PO_AddEmpleadoView.fillForm(driver, dni, "Nombre", "Apellido", "correo@uniovi.es");

        // Comprobar error de validación
        SeleniumUtils.textIsPresentOnPage(driver, "Formato de DNI incorrecto.");
    }

    @Test
    @Order(10)
    public void PR10() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de registro
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/add']", 0);

        // Intentar registrar con un DNI ya existente
        String dniExistente = "10000001S";
        PO_AddEmpleadoView.fillForm(driver, dniExistente, "Nombre", "Apellido", "correo@uniovi.es");

        // Comprobar error de duplicado
        SeleniumUtils.textIsPresentOnPage(driver, "Ese DNI ya existe en el sistema.");
    }

    @Test
    @Order(11)
    public void PR11() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        String plate = "O2425AA";
        String vin = "VIN99999999999999";
        String brand = "Lamborghini";
        String model = "Murciélago";
        String fuel = "Gasolina";

        PO_AddVehicleView.fillForm(driver, plate, vin, brand, model, fuel);

        // Ir a la última página de la lista de vehículos
        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();

        // Esperar a que se carguen los elementos de la tabla
        List<WebElement> vehicleLst = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr", PO_View.getTimeout());
        Assertions.assertEquals(2, vehicleLst.size());

        List<WebElement> checkboxes = driver.findElements(By.cssSelector("input[type='checkbox'][name='selectedVehicles']"));
        checkboxes.get(checkboxes.size()-1).click();

        // Borramos el vehículo para que no de colisión con las siguientes pruebas
        WebElement deleteButton = driver.findElement(By.xpath("//*[@id=\"deleteButton\"]"));
        deleteButton.click();

        // Ir a la última página de la lista de vehículos
        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[1]/a"));
        lastPageLink.click();
        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();

        // Revisar que se elimino
        vehicleLst = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr", PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleLst.size());
    }

    /**
     * Registro de un vehículo con datos inválidos (todos los campos vacíos)
     */
    @Test
    @Order(12)
    public void PR12() {
        // Iniciamos sesión como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        // Rellenamos el formulario con datos vacíos
        PO_AddVehicleView.fillForm(driver, "", "", "", "", "Gasolina");

        //Volvemos y vemos que no se ha creado nada
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);
        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();
        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleList.size());
    }

    /**
     * Registro de un vehículo con datos inválidos (formato de matrícula inválido)
     */
    @Test
    @Order(13)
    public void PR13() {
        // Iniciamos sesión como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        // Rellenamos el formulario con la matrícula incorrecta
        PO_AddVehicleView.fillForm(driver,"556ASDF", "76543210987654321", "Seat", "Ibiza", "Gasolina");

        //Vemos el error correspondiente
        String checkText =  "La matrícula no tiene el formato correcto.";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Volvemos y vemos que no se ha creado nada
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);
        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();
        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleList.size());
    }

    /**
     * Registro de un vehículo con datos inválidos (longitud de vin inválido)
     */
    @Test
    @Order(14)
    public void PR14() {
        // Iniciamos sesión como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        // Rellenamos el formulario con la longitud del vin incorrecta
        PO_AddVehicleView.fillForm(driver,"5567KJT", "7654321098765432", "Seat", "Ibiza", "Gasolina");

        //Vemos el error correspondiente
        String checkText = "El VIN no tiene el formato correcto (17 carácteres).";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Volvemos y vemos que no se ha creado nada
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);
        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();
        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleList.size());
    }

    /**
     * Registro de un vehículo con datos inválidos (matrícula existente)
     */
    @Test
    @Order(15)
    public void PR15() {
        // Iniciamos sesión como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        //Rellenamos el formulario con datos inválidos
        PO_AddVehicleView.fillForm(driver,"1234CCC", "76543210987654321", "Seat", "Ibiza", "Gasolina");

        //Vemos el error correspondiente
        String checkText = "La matrícula ya está registrada en el sistema.";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Volvemos y vemos que no se ha creado nada
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);

        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();
        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleList.size());
    }

    /**
     * Registro de un vehículo con datos válidos (vim existente)
     */
    @Test
    @Order(16)
    public void PR16() {
        // Iniciamos sesión como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        PO_AddVehicleView.fillForm(driver,"7890XYZ", "VIN69696969696969", "Seat", "Ibiza", "Gasolina");

        //Vemos el error correspondiente
        String checkText = "El VIN ya está registrado en el sistema.";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Volvemos y vemos que no se ha creado nada
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);

        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[4]/a"));
        lastPageLink.click();
        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(1, vehicleList.size());
    }

    @Test
    @Order(17)
    public void PR17() {
        // Login como admin
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al listado de empleados
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list']", 0);

        // Comprobamos que estamos en la vista de listado
        SeleniumUtils.textIsPresentOnPage(driver, "Listado de Usuarios");

        // Comprobamos que están los usuarios
        SeleniumUtils.textIsPresentOnPage(driver, "12345678Z");
        SeleniumUtils.textIsPresentOnPage(driver, "10000001S");
        SeleniumUtils.textIsPresentOnPage(driver, "10000002S");
        SeleniumUtils.textIsPresentOnPage(driver, "10000003S");
        SeleniumUtils.textIsPresentOnPage(driver, "10000004S");

    }

    @Test
    @Order(18)
    public void PR18() {
        // 1. Login como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // 2. Ir a listado de empleados
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list']", 0);

        // 3. Ir a editar el empleado con DNI 10000001S
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/edit/10000001S']", 0);

        // 4. Modificar nombre, apellidos y rol a administrador
        String newName = "NuevoNombre";
        String newLastName = "NuevoApellido";
        String newDni = "10000001S";
        String newRole = "admin";

        PO_EditEmpleadoView.fillForm(driver, newDni, newName, newLastName, newRole);

        // 5. Comprobar mensaje de éxito
        SeleniumUtils.textIsPresentOnPage(driver, "Empleado modificado correctamente.");

        // 6. Logout
        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");

        // 7. Login como usuario modificado
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, newDni, "Us3r@1-PASSW");

        // 8. Comprobar acceso al menú de administrador
        SeleniumUtils.textIsPresentOnPage(driver, "Listado de Usuarios");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list']", 0);

        PO_PrivateView.checkClick(driver, "//a[@href='/employees/edit/10000001S']", 0);

        newName = "Empleado1";
        newLastName = "Apellido1";
        newDni = "10000001S";
        newRole = "standard";

        PO_EditEmpleadoView.fillForm(driver, newDni, newName, newLastName, newRole);

    }

    @Test
    @Order(19)
    public void PR19() {
        // 1. Login como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // 2. Ir a listado de empleados
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list']", 0);

        // 3. Editar al usuario 10000001S, usando DNI ya registrado por otro (e.g. 10000002S)
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/edit/10000001S']", 0);

        String duplicateDni = "10000002S";
        String name = "";
        String lastName = "";
        String newRole = "admin";

        PO_EditEmpleadoView.fillForm(driver, duplicateDni, name, lastName, newRole);

        SeleniumUtils.textIsPresentOnPage(driver, "Editar Usuario");

        name = "Empleado1";
        lastName = "Apellido1";

        PO_EditEmpleadoView.fillForm(driver, duplicateDni, name, lastName, newRole);

        SeleniumUtils.textIsPresentOnPage(driver, "El DNI ya está registrado por otro empleado.");

        SeleniumUtils.textIsPresentOnPage(driver, "Editar Usuario");
    }

    @Test
    @Order(20)
    void PR20() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Primero, hacer clic en el dropdown para desplegar el menú
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);

        // Ahora hacer clic en "Agregar vehiculo"
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);

        //Comprobamos que existen todos los vehículos
        List<String> vehiclePlatesList = new ArrayList<>(Arrays.asList("1234AAA", "1234ABC", "9999KKK", "0987HHH", "4567DDD"));
        vehiclePlatesList.forEach(plate -> {
            List<WebElement> vehicleElements = driver.findElements(By.xpath("//tbody/tr/td[contains(text(),'" + plate + "')]"));
            Assertions.assertFalse(vehicleElements.isEmpty(), "El vehículo " + plate + " no está en la lista");
        });

        String secondPagePlate = "1234CCC";
        // Ir a la última página de la lista de vehículos
        WebElement lastPageLink = driver.findElement(By.xpath("//a[@class='page-link' and contains(text(), 'Última')]"));
        lastPageLink.click();

        List<WebElement> vehicleElements = driver.findElements(By.xpath("//tbody/tr/td[contains(text(),'" + secondPagePlate + "')]"));
        Assertions.assertFalse(vehicleElements.isEmpty(), "El vehículo " + secondPagePlate + " no está en la lista");
    }

    /**
     * Ir a la lista de vehículos, borrar el primer vehículo y comprobamos que ya no existe dicho vehículo.
     */
    @Test
    @Order(21)
    void PR21() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Acceder al formulario de vehículos
        PO_PrivateView.checkClick(driver, "//*[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);

        // Seleccionamos el primer coche y lo eliminamos
        List<WebElement> checkboxes = driver.findElements(By.cssSelector("input[type='checkbox'][name='selectedVehicles']"));
        checkboxes.get(0).click();
        WebElement deleteButton = driver.findElement(By.xpath("//*[@id=\"deleteButton\"]"));
        deleteButton.click();

        // Ir a la última página de la lista de vehículos
        WebElement lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[1]/a"));
        lastPageLink.click();
        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[3]/a"));
        lastPageLink.click();

        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(5, vehicleList.size());
    }

    /**
     * Ir a la lista de vehículos, borrar el último vehículo y comprobamos que ya no existe dicho vehículo.
     */
    @Test
    @Order(22)
    void PR22() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Primero, hacer clic en el dropdown para desplegar el menú
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);

        // Ahora hacer clic en "Agregar vehiculo"
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);

        // Rellenamos el formulario con datos válidos
        PO_AddVehicleView.fillForm(driver,"5567KJT", "76543210987654321", "Seat", "Ibiza", "Gasolina");

        // Ir a la lista de vehículos
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/list']", 0);

        // Ir a la última página de la lista de vehículos
        WebElement lastPageLink = driver.findElement(By.xpath("//a[@class='page-link' and contains(text(), 'Última')]"));
        lastPageLink.click();

        List<WebElement> checkboxes = driver.findElements(By.cssSelector("input[type='checkbox'][name='selectedVehicles']"));
        checkboxes.get(checkboxes.size()-1).click();

        WebElement deleteButton = driver.findElement(By.xpath("//*[@id='deleteButton']"));
        deleteButton.click();

        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[1]/a"));
        lastPageLink.click();
        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[3]/a"));
        lastPageLink.click();

        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(5, vehicleList.size());
    }

    /**
     * Ir a la lista de vehículos, borrar el último vehículo y comprobar que ya no existe dicho vehículo.
     */
    @Test
    @Order(23)
    void PR23() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // Añadimos 3 vehículos que vamos a borrar
        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);
        PO_AddVehicleView.fillForm(driver,"5567KJT", "76543210987654321", "Seat", "Ibiza", "Gasolina");

        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);
        PO_AddVehicleView.fillForm(driver,"5567KJK", "76543210987654322", "Seat", "Ibiza", "Gasolina");

        PO_PrivateView.checkClick(driver, "//a[@id='vehicleDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/vehicles/add']", 0);
        PO_AddVehicleView.fillForm(driver,"5567KJY", "76543210987654323", "Seat", "Ibiza", "Gasolina");

        WebElement lastPageLink = driver.findElement(By.xpath("//a[@class='page-link' and contains(text(), 'Última')]"));
        lastPageLink.click();

        // Seleccionamos 3 coches y los eliminamos
        List<WebElement> checkboxes = driver.findElements(By.cssSelector("input[type='checkbox'][name='selectedVehicles']"));
        checkboxes.get(checkboxes.size()-3).click();
        checkboxes.get(checkboxes.size()-2).click();
        checkboxes.get(checkboxes.size()-1).click();

        WebElement deleteButton = driver.findElement(By.xpath("//*[@id='deleteButton']"));
        deleteButton.click();

        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[1]/a"));
        lastPageLink.click();
        lastPageLink = driver.findElement(By.xpath("/html/body/div/div/nav/ul/li[3]/a"));
        lastPageLink.click();

        List<WebElement> vehicleList = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        Assertions.assertEquals(5, vehicleList.size());
    }

    /**
     * [Prueba24]
     * Se usan los 40 trayectos añadidos a la base de datos para la prueba, estos estaban añadidos al usuario 10000004S,revisando todas las páginas
     * comprobando que todos los trayectos asignados a Empleado4 Apellido4, por último se suman, siendo el total 50.
     */
    @Test
    @Order(24)
    void PR24() {

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000004S", "Us3r@4-PASSW");

        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");

        String conductor =  "Empleado4 Apellido4";
        List<WebElement> result1  = PO_View.checkElementBy(driver, "text", conductor);
        int size = result1.size();
        for (int i = 1; i < 10; i++) {
            PO_PrivateView.checkClick(driver, "//ul[contains(@class,'pagination')]//a[contains(@href,'?page="+ i +"')]", 0);
            size  += PO_View.checkElementBy(driver, "text", conductor).size();
        }

        Assertions.assertEquals(50, size);
    }

    /**
     * [Prueba25]
     * Añade un trayecto al usuario 10000001S con el coche CCC123 y posteriormente comprueba que le envía a la página de listado de trayectos personal.
     */
    @Test
    @Order(25)
    void PR25() {

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");

        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");

        PO_EndTrayectoView.endTrayecto(driver, 50);

        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba26]
     * Añade un trayecto al usuario 10000001S con el coche CCC123 y posteriormente comprueba que le envía a la página de listado de trayectos personal,
     * seguido intenta añadir otro trayecto al usuario con un coche libre ABC123, comprueba que le reenvía a la pàgina de crear trayecto.
     */
    @Test
    @Order(26)
    void PR26() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");

        PO_AddTrayectoView.addTrayecto(driver, "1234ABC");


        SeleniumUtils.textIsPresentOnPage(driver, "Registrar inicio de trayecto");


        PO_EndTrayectoView.endTrayecto(driver, 100);

        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba27]
     * Se crea un trayecto para el usuario 10000001S y el coche CCC123, se cierra sesión y se inicia con 10000002S, se intenta añadir un trayecto con el coche CCC123
     * que está ocupado, se comprueba que lo redirige de nuevo a la página de creación.
     */
    @Test
    @Order(27)
    void PR27() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000002S", "Us3r@2-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");

        SeleniumUtils.textIsPresentOnPage(driver, "Registrar inicio de trayecto");


        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");
        PO_EndTrayectoView.endTrayecto(driver, 150);

        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba33]
     * Se añade trayecto al usuario 10000001S y el vehículo CCC123, se termina con un valor de odómetro válido y se comprueba
     * que se muestra la vista del historial de trayectos del vehículo
     */
    @Test
    @Order(28)
    void PR28() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");


        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");

        //Se termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, 200); //

        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }
    /**
     * [Prueba34]
     * Se añade trayecto al usuario 10000001S y el Vehículo CCC123, se termina con un valor de odómetro inválido, se comprueba que se muestra nuevamente la vista de terminar trayecto.
     */
    @Test
    @Order(29)
    void PR29() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");


        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");

        //Se termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, 0); //Valor inválido, ya que el último trayecto el odómetro es de 150 por lo que tiene que ser mayor

        SeleniumUtils.textIsPresentOnPage(driver, "Finalizar Trayecto");

        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@class='dropdown-item' and normalize-space(text())='Listado de Trayectos']", 0);

        PO_EndTrayectoView.endTrayecto(driver, 250); //Finalizarlo correctamente
        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba35]
     * Se añade trayecto al usuario 10000001S y el Vehículo CCC123, se termina con un valor de odómetro inválido, se comprueba que se muestra nuevamente la vista de terminar trayecto.
     */
    @Test
    @Order(30)
    void PR30() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "1234CCC");


        SeleniumUtils.textIsPresentOnPage(driver, "Mis Trayectos");

        //Se termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, -5); //Valor inválido, ya que es negativo

        SeleniumUtils.textIsPresentOnPage(driver, "Finalizar Trayecto");

        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@class='dropdown-item' and normalize-space(text())='Listado de Trayectos']", 0);

        PO_EndTrayectoView.endTrayecto(driver, 300); //Finalizarlo correctamente
        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba36]
     * Se inicia sesión con un usuario sin trayectos y se accede a la vista de terminar, se comprueba que se muestra un texto que indica que no hay trayectos
     */
    @Test
    @Order(31)
    void PR31() {
        //Inicio de sesión con usuario que no tiene asignado ningún viaje
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_EndTrayectoView.endTrayectoWithNoTrayecto(driver);

        //Si no tiene ningún trayecto activo se mostrará el siguiente mensaje.
        SeleniumUtils.textIsPresentOnPage(driver, "No hay ningún trayecto activo en este momento.");

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * [Prueba32]
     * Se añade un trayecto al usuario 10000008S y el vehículo KKK999, por último accedemos al listado de vehículos y comprobamos que efectivamente 
     * se ha añadido correctamente al Empleado8 Apellido8.
     */
    @Test
    @Order(32)
    void PR32() {
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000008S", "Us3r@8-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "9999KKK");

        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@class='dropdown-item' and normalize-space(text())='Listado de Trayectos']", 0);

        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@class='dropdown-item' and normalize-space(text())='Listado de Vehículos']", 0);

        SeleniumUtils.textIsPresentOnPage(driver, "Listado de Vehículos");

        String plate =  "9999KKK";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", plate);
        result.get(0).click();

        SeleniumUtils.textIsPresentOnPage(driver, "Historial de Trayectos");

        //Comprueba que el trayecto que se ha añadido está contenido
        String conductor =  "Empleado8 Apellido8";
        result = PO_View.checkElementBy(driver, "text", conductor);
        Assertions.assertEquals(1, result.size());

        //Termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, 350);
    }

    @Test
    @Order(33)
    public void PR33() {
        // Acceder directamente a /employees/list sin estar autenticado
        driver.navigate().to("http://localhost:3000/employees/list");

        // Comprobar que redirige al formulario de login
        SeleniumUtils.textIsPresentOnPage(driver, "Iniciar sesión");
    }

    @Test
    @Order(34)
    public void PR34() {
        // Login como usuario estándar
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Acceder directamente a la funcionalidad restringida
        driver.navigate().to("http://localhost:3000/logs");

        // Comprobar que se muestra mensaje de acción prohibida
        SeleniumUtils.textIsPresentOnPage(driver, "Acción no permitida");
    }

    @Test
    @Order(35)
    public void PR35() {
        // Generar varias interacciones
        // 1. Login correcto
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");
        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");

        // 2. Login fallido
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "incorrecta");

        // 3. Alta de usuario
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/add']", 0);
        PO_AddEmpleadoView.fillForm(driver, "99999998X", "LogTest", "User", "logtest@uniovi.es");

        // Ir a ver los logs
        PO_PrivateView.checkClick(driver, "//*[@id='logDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/logs/get']", 0);

        // Comprobar que están presentes logs de tipo ALTA, LOGIN-EX, LOGIN-ERR, LOGOUT
        SeleniumUtils.textIsPresentOnPage(driver, "ALTA");
        SeleniumUtils.textIsPresentOnPage(driver, "LOGIN-EX");
        SeleniumUtils.textIsPresentOnPage(driver, "LOGIN-ERR");
        SeleniumUtils.textIsPresentOnPage(driver, "LOGOUT");

        // Volver al listado
        PO_PrivateView.checkClick(driver, "//*[@id='userDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list']", 0);


        // Ir directamente a la página 4
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/list?page=4']", 0);

        // Eliminar al usuario
        PO_PrivateView.checkClick(driver, "//a[@href='/employees/delete/99999998X']", 0);
    }

    @Test
    @Order(36)
    public void PR36() {
        // 1. Login como administrador
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "12345678Z", "@Dm1n1str@D0r");

        // 2. Ir a la sección de logs desde el navbar
        PO_PrivateView.checkClick(driver, "//*[@id='logDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/logs/get']", 0);

        // 3. Seleccionar el tipo LOGIN-ERR
        Select dropdown = new Select(driver.findElement(By.id("type")));
        dropdown.selectByValue("LOGIN-ERR");

        // 4. Pulsar el botón de buscar
        WebElement buscarBtn = driver.findElement(By.xpath("//form[@action='/logs/get']//button[@type='submit']"));
        buscarBtn.click();

        // 5. Comprobar que hay logs del tipo
        SeleniumUtils.textIsPresentOnPage(driver, "LOGIN-ERR");

        // 6. Pulsar el botón de borrar logs de ese tipo
        WebElement borrarBtn = driver.findElement(By.xpath("//form[@action='/logs/delete']//button[@type='submit']"));
        borrarBtn.click();

        // 7. Volver a aplicar el filtro LOGIN-ERR
        dropdown = new Select(driver.findElement(By.id("type")));
        dropdown.selectByValue("LOGIN-ERR");
        buscarBtn = driver.findElement(By.xpath("//form[@action='/logs/get']//button[@type='submit']"));
        buscarBtn.click();

        // 8. Confirmar que ya no hay logs de ese tipo
        SeleniumUtils.textIsPresentOnPage(driver, "No hay logs para mostrar.");

        // 9. Logout
        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
    }

    /**
     * Realizar un repostaje válido
     */
    @Test
    @Order(37)
    public void PR37() {
        // iniciamos sesión con usuario 10000001S y le creamos un trayecto con el coche DDD456
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000005S", "Us3r@5-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//*[@id=\"mynavbar\"]/ul[1]/li[1]/div/a[1]", 0);

        // Rellenar formulario y ver que sale a lista de repostajes del vehículo
        PO_AddRefuelingView.fillForm(driver, "Station", 20.0, 20, true, 10000, "");
        String checkText =  "Los repostajes para esa matrícula son:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        PO_EndTrayectoView.endTrayecto(driver, 1);  // finalizamos trayecto correctamente
    }

    /**
     * Realizar un repostaje inválido, no hay trayecto en curso por lo que no deja entrar a la vista de
     * añadir repostaje
     */
    @Test
    @Order(38)
    public void PR38() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario con un usuario que no tiene trayecto asignado
        PO_LoginView.fillLoginForm(driver, "10000006S", "Us3r@6-PASSW");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//a[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);


        // ver que se va a la pantalla de ver listado de trayectos
        String checkText = "Bienvenidos a Uniovi Carpooling";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
    }

    /**
     * Realizar un repostaje inválido, nombre de la estación, precio, cantidad y odómetro vacíos
     */
    @Test
    @Order(39)
    public void PR39() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000005S", "Us3r@5-PASSW");
        // añadimos un trayecto
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//a[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);

        // no rellenar nada y ver que se sigue en la misma página al darle aceptar
        PO_AddRefuelingView.summitForm(driver);

        // ver que estamos en la misma pantalla que antes
        String checkText = "Nombre de la Estación de Servicio:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        PO_EndTrayectoView.endTrayecto(driver, 2);  // finalizamos trayecto correctamente
    }

    /**
     * Realizar un repostaje inválido, precio y cantidad negativos
     */
    @Test
    @Order(40)
    public void PR40() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000005S", "Us3r@5-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);

        // Rellenar formulario
        PO_AddRefuelingView.fillForm(driver, "Station", -20.0, -20, true, 10000, "");

        // ver que estamos en la misma pantalla que antes
        String checkText = "Nombre de la Estación de Servicio:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        // comprobar que nos salen dos mensajes de error
        checkText = "La cantidad de combustible repostado debe ser positivo.";
        result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        checkText = "El precio del combustible debe ser positivo.";
        result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        PO_EndTrayectoView.endTrayecto(driver, 3);  // finalizamos trayecto correctamente
    }

    /**
     * Realizar un repostaje inválido, odómetro anterior al del inicio del proyecto
     */
    @Test
    @Order(41)
    public void PR41() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000005S", "Us3r@5-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);

        // Rellenar formulario
        PO_AddRefuelingView.fillForm(driver, "Station", 20.0, 20, true, 0, "");

        // ver que estamos en la misma pantalla que antes
        String checkText = "Nombre de la Estación de Servicio:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        PO_EndTrayectoView.endTrayecto(driver, 4);  // finalizamos trayecto correctamente
    }

    /**
     * Mostrar el listado de repostajes y comprobar que se muestran todos los realizados por el Vehículo con matrícula seleccionada.
     * Vehículo: DDD456, repostaje con nombre de estación "Station"
     */
    @Test
    @Order(42)
    public void PR42() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000005S", "Us3r@5-PASSW");

        // Entramos en la opción de ver repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//*[@id=\"mynavbar\"]/ul[1]/li[1]/div/a[2]", 0);

        // Comprobar que nos encontramos en la vista de listado de matrículas
        String checkText = "Seleccione una matrícula para ver su historial de repostajes:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        // Seleccionamos la matrícula del coche
        PO_PrivateView.checkClick(driver, "//*[@id=\"plateTable\"]/tbody/tr[4]/td[2]/a", 0);

        // Comprobar que nos encontramos en la vista de listado de repostajes
        checkText = "Los repostajes para esa matrícula son:";
        result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        // Confirmar que está el repostaje hecho en el test 37
        SeleniumUtils.textIsPresentOnPage(driver, "Station");
    }

    //PRUEBAS API REST

    private static final String LOGIN_URL       = "http://localhost:3000/api/v1.0/users/login";
    private static final String AVAILABLE_URL   = "http://localhost:3000/api/v1.0/vehicles/available";
    private static final String TRIPS_URL    = "http://localhost:3000/api/v1.0/trayectos/vehicle/1234CCC";
    private static final String USER_TRIPS_URL = "http://localhost:3000/api/v1.0/trayectos/user";

    /**
     * [PR44]
     * Realiza login con credenciales válidas y comprueba que devuelve 200 OK,
     * que el campo `authenticated` es true y que se recibe un token.
     */
    @Test
    @Order(44)
    public void PR44() {

        JSONObject body = new JSONObject();
        body.put("email",    "empleado1@example.com");
        body.put("password", "Us3r@1-PASSW");

        Response resp = RestAssured.given()
                .contentType("application/json")
                .body(body.toJSONString())
                .post(LOGIN_URL);

        // Debe devolver 200 OK
        Assertions.assertEquals(200, resp.getStatusCode());

        // JSON: authenticated true y token presente
        Assertions.assertTrue (resp.jsonPath().getBoolean("authenticated"),
                "authenticated debe ser true");
        Assertions.assertNotNull(resp.jsonPath().getString("token"),
                "Debe devolver un token");

    }

    /**
     * [PR45]
     * Intenta login con contraseña incorrecta, verifica que devuelve 401 Unauthorized,
     * que `authenticated` es false y que el mensaje de error es el esperado.
     */
    @Test
    @Order(45)
    public void PR45() {

        JSONObject body = new JSONObject();
        body.put("email",    "empleado1@example.com");
        body.put("password", "ContraseñaEquivocada");

        Response resp = RestAssured.given()
                .contentType("application/json")
                .body(body.toJSONString())
                .post(LOGIN_URL);

        // Debe devolver 401 Unauthorized
        Assertions.assertEquals(401, resp.getStatusCode());

        // JSON: authenticated false y mensaje de error
        Assertions.assertFalse(resp.jsonPath().getBoolean("authenticated"),
                "authenticated debe ser false");
        Assertions.assertEquals("usuario no autorizado",
                resp.jsonPath().getString("message"));

    }

    /**
     * [PR46]
     * Prueba los casos de login con email o contraseña vacíos,
     * comprobando que retorna 400 Bad Request y el mensaje “Email y contraseña son requeridos”.
     */
    @Test
    @Order(46)
    public void PR46() {

        // Caso A: email vacío
        JSONObject bodyA = new JSONObject();
        bodyA.put("email",    "");
        bodyA.put("password", "cualquier");

        Response respA = RestAssured.given()
                .contentType("application/json")
                .body(bodyA.toJSONString())
                .post(LOGIN_URL);

        Assertions.assertEquals(400, respA.getStatusCode());
        Assertions.assertEquals("Email y contraseña son requeridos",
                respA.jsonPath().getString("message"));

        // Caso B: password vacío
        JSONObject bodyB = new JSONObject();
        bodyB.put("email",    "empleado1@example.com");
        bodyB.put("password", "");

        Response respB = RestAssured.given()
                .contentType("application/json")
                .body(bodyB.toJSONString())
                .post(LOGIN_URL);

        Assertions.assertEquals(400, respB.getStatusCode());
        Assertions.assertEquals("Email y contraseña son requeridos",
                respB.jsonPath().getString("message"));

    }

    /**
     * [PR47]
     * Obtiene el listado de vehículos disponibles tras login,
     * verifica código 200, presencia de todas las matrículas semilla y ausencia de duplicados.
     */
    @Test
    @Order(47)
    public void PR47() {

        // 1) LOGIN para obtener token
        JSONObject loginBody = new JSONObject();
        loginBody.put("email",    "empleado1@example.com");
        loginBody.put("password", "Us3r@1-PASSW");

        Response loginResp = RestAssured.given()
                .contentType("application/json")
                .body(loginBody.toJSONString())
                .post(LOGIN_URL);

        Assertions.assertEquals(200, loginResp.getStatusCode(), "Login debe devolver 200 OK");
        String token = loginResp.jsonPath().getString("token");
        Assertions.assertNotNull(token, "Debe retornar un token válido");

        // 2) GET vehículos disponibles
        RequestSpecification availableReq = RestAssured.given()
                .contentType("application/json")
                .header("token", token);

        Response availResp = availableReq.get(AVAILABLE_URL);
        Assertions.assertEquals(200, availResp.getStatusCode(), "Listado disponible debe devolver 200");

        // Comprobamos que es un array y contiene las matrículas esperadas
        List<String> plates = availResp.jsonPath().getList("plate");

        // Sabemos que inicialmente no hay trayectos en curso, así que
        // deben aparecer todas las matrículas semilla:
        String[] expectedPlates = { "1234CCC", "0987HHH", "9999KKK", "1234ABC", "4567DDD" };

        for (String expected : expectedPlates) {
            Assertions.assertTrue(
                    plates.contains(expected),
                    "Debe contener la matrícula disponible: " + expected
            );
        }

        // Además, comprobamos que no se incluyan duplicados
        long uniqueCount = plates.stream().distinct().count();
        Assertions.assertEquals(plates.size(), uniqueCount, "No debe haber duplicados en la lista");

    }

    /**
     * [PR48]
     * Registra el inicio de un trayecto vía API,
     * comprueba login, código 201 y recepción de un nuevo `_id`, y luego finaliza el trayecto por UI.
     */
    @Test
    @Order(48)
    public void PR48() {
        String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        String BASE = "http://localhost:3000/api/v1.0";
        // 1) LOGIN para obtener token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado7@example.com");
        requestParams.put("password", "Us3r@7-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // 2) INICIAR un trayecto (S3)
        RequestSpecification startReq = RestAssured.given();
        startReq.header("Content-Type", "application/json")
                .header("token", token);
        JSONObject startBody = new JSONObject();
        startBody.put("plate", "1234CCC");
        startReq.body(startBody.toJSONString());

        Response startResp = startReq.post(BASE + "/trayectos/start");
        Assertions.assertEquals(201, startResp.getStatusCode(), "Start trayecto devuelve 201");
        String newTripId = startResp.jsonPath().getString("_id");
        Assertions.assertNotNull(newTripId, "Debe venir el _id del nuevo trayecto");

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000007S", "Us3r@7-PASSW");
        PO_EndTrayectoView.endTrayecto(driver, 50);
    }


    /**
     * [PR49]
     * Recupera los trayectos del vehículo `CCC123` vía API,
     * validando login, código 200 y que el número de trayectos coincide con el histórico esperado.
     */
    @Test
    @Order(49)
    public void PR49() {
        // 1) LOGIN para obtener el token
        JSONObject loginBody = new JSONObject();
        loginBody.put("email",    "empleado1@example.com");
        loginBody.put("password", "Us3r@1-PASSW");

        Response loginResp = RestAssured.given()
                .contentType("application/json")
                .body(loginBody.toJSONString())
                .post(LOGIN_URL);
        Assertions.assertEquals(200, loginResp.getStatusCode(), "Login debe devolver 200 OK");

        String token = loginResp.jsonPath().getString("token");
        Assertions.assertNotNull(token, "Debe retornar un token válido");

        // 2) GET trayectos del vehículo CCC123
        Response tripsResp = RestAssured.given()
                .contentType("application/json")
                .header("token", token)
                .get(TRIPS_URL);

        // 3) Comprobaciones de la respuesta
        Assertions.assertEquals(200, tripsResp.getStatusCode(), "Listado de trayectos debe devolver 200 OK");


        List<Map<String, Object>> trips = tripsResp.jsonPath().getList("$");

        // Para este punto de los test el Vehículo  1234CCC tendrá un historial de 17 trayectos
        Assertions.assertEquals(
                17,
                trips.size(),
                "El número de trayectos devueltos para el vehículo 1234CCC debe ser 10"
        );


    }

    /**
     * [PR50]
     * Lista los trayectos del usuario autenticado vía API,
     * comprueba login, código 200 y que se devuelven exactamente 50 trayectos.
     */
    @Test
    @Order(50)
    public void PR50() {
        // 1) LOGIN para obtener token usando el usuario 1
        JSONObject loginBody = new JSONObject();
        loginBody.put("email",    "empleado4@example.com");
        loginBody.put("password", "Us3r@4-PASSW");

        Response loginResp = RestAssured.given()
                .contentType("application/json")
                .body(loginBody.toJSONString())
                .post(LOGIN_URL);
        Assertions.assertEquals(200, loginResp.getStatusCode(), "Login debe devolver 200 OK");

        String token = loginResp.jsonPath().getString("token");
        Assertions.assertNotNull(token, "Debe retornar un token válido");

        // 2) GET trayectos del usuario con ese token
        Response tripsResp = RestAssured.given()
                .contentType("application/json")
                .header("token", token)
                .get(USER_TRIPS_URL);

        // 3) Comprobaciones
        Assertions.assertEquals(200, tripsResp.getStatusCode(), "Listado de trayectos debe devolver 200 OK");


        List<Map<String, Object>> trips = tripsResp.jsonPath().getList("$");

        // Debe haber 50 trayectos (5 vehículos × 10 cada uno)
        Assertions.assertEquals(
                50,
                trips.size(),
                "El número de trayectos para el usuario 1 debe ser 50"
        );


    }

    /**
     * Prueba API REST
     * Repostaje válido
     */
    @Test
    @Order(51)
    public void PR51() {
        final String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        final String URLPostRefueling = "http://localhost:3000/api/v1.0/refueling";

        // Añadimos el trayecto sobre el que se va a hacer el repostaje
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000006S", "Us3r@6-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Iniciamos sesión como el usuario 10000001S y guardamos el token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado6@example.com");
        requestParams.put("password", "Us3r@6-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // realizamos el repostaje pasando el token en el header y los datos correctos para realizar repostaje
        RequestSpecification request2 = RestAssured.given();
        request2.header("token", token);
        request2.header("Content-Type", "application/json");
        JSONObject requestParams2 = new JSONObject();
        requestParams2.put("stationName", "Repsol Avenida");
        requestParams2.put("price", "1.45");
        requestParams2.put("amount", "35.2");
        requestParams2.put("tankFull", "true");
        requestParams2.put("odometer", "78500");
        requestParams2.put("observation", "Repostaje antes del viaje");
        requestParams2.put("vehiclePlate", "4567DDD");
        request2.body(requestParams2.toJSONString());
        response = request2.post(URLPostRefueling);

        // comprobamos que se añadió correctamente
        Assertions.assertEquals(200, response.getStatusCode());

        // finalizamos el trayecto creado
        PO_EndTrayectoView.endTrayecto(driver, 200);
    }

    /**
     * Prueba API REST
     * Repostaje inválido, no hay trayecto activo
     */
    @Test
    @Order(52)
    public void PR52() {
        final String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        final String URLPostRefueling = "http://localhost:3000/api/v1.0/refueling";

        // Iniciamos sesión como el usuario 12345678Z y guardamos el token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "admin@example.com");
        requestParams.put("password", "@Dm1n1str@D0r");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // intentamos realizar un repostaje, pero el usuario no tiene trayecto activo
        RequestSpecification request2 = RestAssured.given();
        request2.header("token", token);
        request2.header("Content-Type", "application/json");
        JSONObject requestParams2 = new JSONObject();
        requestParams2.put("stationName", "Repsol Avenida");
        requestParams2.put("price", "1.45");
        requestParams2.put("amount", "35.2");
        requestParams2.put("tankFull", "true");
        requestParams2.put("odometer", "78500");
        requestParams2.put("observation", "Repostaje antes del viaje");
        requestParams2.put("vehiclePlate", "4567DDD");
        request2.body(requestParams2.toJSONString());
        response = request2.post(URLPostRefueling);

        // comprobamos que se añadió correctamente
        Assertions.assertEquals(400, response.getStatusCode());
        Assertions.assertTrue(response.getBody().asString().contains("Usuario sin trayecto activo"));
    }

    /**
     * Prueba API REST
     * Repostaje inválido, nombre de la estación vacío, precio vacío, cantidad vacía, odómetro vacío
     */
    @Test
    @Order(53)
    public void PR53() {
        final String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        final String URLPostRefueling = "http://localhost:3000/api/v1.0/refueling";

        // Añadimos el trayecto sobre el que se va a hacer el repostaje
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000006S", "Us3r@6-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Iniciamos sesión como el usuario 10000001S y guardamos el token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado6@example.com");
        requestParams.put("password", "Us3r@6-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // realizamos el repostaje pasando el token en el header y los datos correctos para realizar repostaje
        RequestSpecification request2 = RestAssured.given();
        request2.header("token", token);
        request2.header("Content-Type", "application/json");
        JSONObject requestParams2 = new JSONObject();
        requestParams2.put("tankFull", "true");
        requestParams2.put("vehiclePlate", "4567DDD");
        request2.body(requestParams2.toJSONString());
        response = request2.post(URLPostRefueling);

        // comprobamos que se añadió correctamente
        Assertions.assertEquals(400, response.getStatusCode());
        Assertions.assertTrue(response.getBody().asString().contains("Todos los campos son obligatorios, menos las observaciones"));

        // finalizamos el trayecto creado
        PO_EndTrayectoView.endTrayecto(driver, 201);
    }

    /**
     * Prueba API REST
     * Repostaje inválido, precio y cantidad negativos
     */
    @Test
    @Order(54)
    public void PR54() {
        final String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        final String URLPostRefueling = "http://localhost:3000/api/v1.0/refueling";

        // Añadimos el trayecto sobre el que se va a hacer el repostaje
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000006S", "Us3r@6-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Iniciamos sesión como el usuario 10000001S y guardamos el token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado6@example.com");
        requestParams.put("password", "Us3r@6-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // realizamos el repostaje pasando el token en el header y los datos correctos para realizar repostaje
        RequestSpecification request2 = RestAssured.given();
        request2.header("token", token);
        request2.header("Content-Type", "application/json");
        JSONObject requestParams2 = new JSONObject();
        requestParams2.put("stationName", "Repsol Avenida");
        requestParams2.put("price", "-1.45");
        requestParams2.put("amount", "-35.2");
        requestParams2.put("tankFull", "true");
        requestParams2.put("odometer", "78500");
        requestParams2.put("observation", "Repostaje antes del viaje");
        requestParams2.put("vehiclePlate", "4567DDD");
        request2.body(requestParams2.toJSONString());
        response = request2.post(URLPostRefueling);

        // comprobamos que se añadió correctamente
        Assertions.assertEquals(400, response.getStatusCode());
        Assertions.assertTrue(response.getBody().asString().contains("El precio del combustible no puede contener espacios en blanco al principio o al final o ser negativo"));
        Assertions.assertTrue(response.getBody().asString().contains("La cantidad de combustible no puede contener espacios en blanco al principio o al final o ser negativa"));

        // finalizamos el trayecto creado
        PO_EndTrayectoView.endTrayecto(driver, 202);
    }

    /**
     * Prueba API REST
     * Repostaje inválido, odómetro anterior al del inicio del trayecto
     */
    @Test
    @Order(55)
    public void PR55() {
        final String URLLogin = "http://localhost:3000/api/v1.0/users/login";
        final String URLPostRefueling = "http://localhost:3000/api/v1.0/refueling";

        // Añadimos el trayecto sobre el que se va a hacer el repostaje
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000006S", "Us3r@6-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");

        // Iniciamos sesión como el usuario 10000001S y guardamos el token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado6@example.com");
        requestParams.put("password", "Us3r@6-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(URLLogin);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");

        // realizamos el repostaje pasando el token en el header y los datos correctos para realizar repostaje
        RequestSpecification request2 = RestAssured.given();
        request2.header("token", token);
        request2.header("Content-Type", "application/json");
        JSONObject requestParams2 = new JSONObject();
        requestParams2.put("stationName", "Repsol Avenida");
        requestParams2.put("price", "1.45");
        requestParams2.put("amount", "35.2");
        requestParams2.put("tankFull", "true");
        requestParams2.put("odometer", "0");
        requestParams2.put("observation", "Repostaje antes del viaje");
        requestParams2.put("vehiclePlate", "4567DDD");
        request2.body(requestParams2.toJSONString());
        response = request2.post(URLPostRefueling);

        // comprobamos que se añadió correctamente
        Assertions.assertEquals(400, response.getStatusCode());
        Assertions.assertTrue(response.getBody().asString().contains("El odómetro debe ser mayor que el odómetro inicial del trayecto"));

        // finalizamos el trayecto creado
        PO_EndTrayectoView.endTrayecto(driver, 203);
    }

    /**
     * [PR56]
     * Inicia un trayecto por UI y lo finaliza vía API, comprobando que el endpoint devuelve 200 OK
     * con mensaje de éxito, y que la consulta de trayecto activo indica que no hay ninguno.
     */
    @Test
    @Order(56)
    public void PR56() {


        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000007S", "Us3r@7-PASSW");
        PO_AddTrayectoView.addTrayecto(driver, "4567DDD");


        // 1) LOGIN para obtener token
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "empleado7@example.com");
        requestParams.put("password", "Us3r@7-PASSW");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        Response response = request.post(LOGIN_URL);
        Assertions.assertEquals(200, response.getStatusCode());
        String token = response.jsonPath().getString("token");



        // 3) FINALIZAR el trayecto (S7)
        // Elegimos un odómetro > 0 (inicial)
        int finalOdo = 10020;
        RequestSpecification endReq = RestAssured.given();
        endReq.header("Content-Type", "application/json")
                .header("token", token);
        JSONObject endBody = new JSONObject();
        endBody.put("odometer", finalOdo);
        // puedes añadir observaciones si quieres:
        endBody.put("observations", "Fin automático de prueba");
        endReq.body(endBody.toJSONString());

        Response endResp = endReq.put("http://localhost:3000/api/v1.0/trayectos/end");
        Assertions.assertEquals(200, endResp.getStatusCode(), "End trayecto devuelve 200");
        Assertions.assertEquals("Trayecto finalizado correctamente.",
                endResp.jsonPath().getString("message"));

        // 4) COMPROBAR que no hay trayecto activo (GET /trayectos/active)
        RequestSpecification activeReq = RestAssured.given()
                .header("token", token);

        Response activeResp = activeReq.get("http://localhost:3000/api/v1.0/trayectos/active");
        Assertions.assertEquals(200, activeResp.getStatusCode(), "GET active devuelve 200");
        // El JSON debe venir { active: false, state: "No hay trayectos activos" }
        boolean active = activeResp.jsonPath().getBoolean("active");
        String state   = activeResp.jsonPath().getString("state");
        Assertions.assertFalse(active, "active debe ser false tras finalizar");
        Assertions.assertEquals("No hay trayectos activos", state);
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR57]
     * Inicio de sesión con datos válidos.
     */
    @Test
    @Order(57)
    public void PR57() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);

        // Iniciamos sesión con el usuario 10000001S
        PO_LoginView.inicioSesionClientRest(driver, "empleado1@example.com", "Us3r@1-PASSW");

        // Comprobamos que se inició sesión correctamente
        SeleniumUtils.textIsPresentOnPage(driver, "Matrícula");
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR58]
     * Inicio de sesión con datos inválidos, email existente pero contraseña incorrecta.
     */
    @Test
    @Order(58)
    public void PR58() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        // Iniciamos sesión con el usuario 10000001S
        PO_LoginView.inicioSesionClientRest(driver, "empleado1@example.com", "PASSW");

        // Comprobamos que seguimos en la vista de login
        SeleniumUtils.textIsPresentOnPage(driver, "Correo electrónico");
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR59]
     * Inicio de sesión con datos inválidos, email existente pero contraseña vacía.
     */
    @Test
    @Order(59)
    public void PR59() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        // Iniciamos sesión con el usuario 10000001S
        PO_LoginView.inicioSesionClientRest(driver, "empleado1@example.com", "");

        // Comprobamos que seguimos en la vista de login
        SeleniumUtils.textIsPresentOnPage(driver, "Correo electrónico");
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR60]
     * Mostrar listado de vehículos disponibles y comprobar que se muestran los que no están siendo utilizados.
     * Presencia de todas las matrículas semilla y ausencia de duplicados.
     */
    @Test
    @Order(60)
    public void PR60() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        // Iniciamos sesión con el usuario 10000001S
        PO_LoginView.inicioSesionClientRest(driver, "empleado1@example.com", "Us3r@1-PASSW");

        // Comprobamos que seguimos en la vista de listado de vehículos
        SeleniumUtils.textIsPresentOnPage(driver, "Matrícula");

        // Comprobamos que las matrículas de los vehículos semilla están (ninguno tiene trayecto activo)
        String[] expectedPlates = { "1234CCC", "0987HHH", "9999KKK", "1234ABC", "4567DDD" };

        for (String expected : expectedPlates) {
            SeleniumUtils.textIsPresentOnPage(driver, expected);
        }
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR61]
     * Sobre el listado de vehículos, iniciar un trayecto en el vehículo DDD456. Se mostrará el listado de trayectos
     * para ese vehículo y aparecerá el vehículo con el trayecto en curso que acabamos de registrar.
     */
    @Test
    @Order(61)
    public void PR61() {
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        PO_LoginView.inicioSesionClientRest(driver, "empleado6@example.com", "Us3r@6-PASSW");

        SeleniumUtils.textIsPresentOnPage(driver, "Vehículos Disponibles");

        // Hacemos clic en "Iniciar trayecto" del vehículo 1234ABC
        PO_PrivateView.checkClick(driver, "//*[@data-id='1234ABC' and contains(@class, 'btn-start')]", 0);

        // Rellenamos el formulario
        PO_AddTrayectoView.addTrayectoClienteRest(driver, "100", "Trayecto cliente rest");

        // Volvemos al listado de vehículos con el menú
        PO_PrivateView.checkClick(driver, "//*[@id='btn-vehicles']", 0);
        SeleniumUtils.textIsPresentOnPage(driver, "Vehículos Disponibles");

        // Clic en "Ver trayectos" del vehículo 1234ABC
        PO_PrivateView.checkClick(driver, "//*[@data-id='1234ABC' and contains(@class, 'btn-view')]", 0);

        // Verificamos la vista de trayectos
        SeleniumUtils.textIsPresentOnPage(driver, "Trayectos de Vehículo 1234ABC");
        SeleniumUtils.textIsPresentOnPage(driver, "—");
    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR62]
     * Acceder a la lista de trayectos de un vehículo, la lista debe contener al menos tres trayectos.
     */
    @Test
    @Order(62)
    public void PR62() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        // Iniciamos sesión con el usuario 10000004S
        PO_LoginView.inicioSesionClientRest(driver, "empleado4@example.com", "Us3r@4-PASSW");

        // Comprobamos que seguimos en la vista de listado de vehículos y seleccionamos ver los trayectos del segundo vehículo (9999KKK)
        SeleniumUtils.textIsPresentOnPage(driver, "Matrícula");
        PO_PrivateView.checkClick(driver, "//*[@id='vehicles-body']/tr[2]/td[3]/button[2]", 0);

        // Comprobamos que tiene más de 3 repostajes
        List<WebElement> filas = driver.findElements(By.cssSelector("#trips-vehicle-body tr"));
        Assertions.assertEquals(10, filas.size());

    }

    /**
     * Prueba Cliente ligero JQuery/Ajax
     * [PR63]
     * Mostrar listado de trayectos realizados por él mismo
     */
    @Test
    @Order(63)
    public void PR63() {
        // vamos a la URL del API
        driver.navigate().to(URL_API);
        PO_PrivateView.checkClick(driver, "//*[@id='btn-login']", 0);

        // Iniciamos sesión con el usuario 10000001S
        PO_LoginView.inicioSesionClientRest(driver, "empleado4@example.com", "Us3r@4-PASSW");

        // Comprobamos que seguimos en la vista de listado de vehículos
        SeleniumUtils.textIsPresentOnPage(driver, "Matrícula");

        // vamos a vista y comprobamos que la tabla tiene 50 repostajes
        PO_PrivateView.checkClick(driver, "//*[@id='btn-mytrips']", 0);
        List<WebElement> filas = driver.findElements(By.cssSelector("#trips-user-body tr"));
        Assertions.assertEquals(50, filas.size());

    }
}
