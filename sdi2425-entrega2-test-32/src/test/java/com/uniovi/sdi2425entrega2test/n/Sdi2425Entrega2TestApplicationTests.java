package com.uniovi.sdi2425entrega2test.n;

import com.uniovi.sdi2425entrega2test.n.pageobjects.*;
import com.uniovi.sdi2425entrega2test.n.util.SeleniumUtils;
import io.restassured.RestAssured;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.json.simple.JSONObject;
import org.junit.jupiter.api.*;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.firefox.FirefoxDriver;

import java.util.List;

@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class Sdi2425Entrega2TestApplicationTests {

    static String PathFirefox = "C:\\Program Files\\Mozilla Firefox\\firefox.exe";
    static String Geckodriver = Sdi2425Entrega2TestApplicationTests.class
            .getClassLoader()
            .getResource("drivers/geckodriver-v0.30.0-win64.exe")
            .getPath();
    static WebDriver driver = getDriver(PathFirefox, Geckodriver);
    static String URL = "http://localhost:3000";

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
    void PR01() {
        Assertions.assertTrue(true, "PR01 sin hacer");
    }

    @Test
    @Order(2)
    public void PR02() {
        Assertions.assertTrue(false, "PR02 sin hacer");
    }

    @Test
    @Order(3)
    public void PR03() {
        Assertions.assertTrue(false, "PR03 sin hacer");
    }

    @Test
    @Order(4)
    public void PR04() {
        Assertions.assertTrue(false, "PR04 sin hacer");
    }

    @Test
    @Order(5)
    public void PR05() {
        Assertions.assertTrue(false, "PR05 sin hacer");
    }

    @Test
    @Order(6)
    public void PR06() {
        Assertions.assertTrue(false, "PR06 sin hacer");
    }

    @Test
    @Order(7)
    public void PR07() {
        Assertions.assertTrue(false, "PR07 sin hacer");
    }

    @Test
    @Order(8)
    public void PR08() {
        Assertions.assertTrue(false, "PR08 sin hacer");
    }

    @Test
    @Order(9)
    public void PR09() {
        Assertions.assertTrue(false, "PR09 sin hacer");
    }

    @Test
    @Order(10)
    public void PR10() {
        Assertions.assertTrue(false, "PR10 sin hacer");
    }


    /* Ejemplos de pruebas de llamada a una API-REST */
    /* ---- Probamos a obtener lista de canciones sin token ---- */
    @Test
    @Order(11)
    public void PR11() {
        final String RestAssuredURL = "http://localhost:8081/api/v1.0/songs";
        Response response = RestAssured.get(RestAssuredURL);
        Assertions.assertEquals(403, response.getStatusCode());
    }

    @Test
    @Order(38)
    public void PR38Ejemplo() {
        final String RestAssuredURL = "http://localhost:8081/api/v1.0/users/login";
        //2. Preparamos el parámetro en formato JSON
        RequestSpecification request = RestAssured.given();
        JSONObject requestParams = new JSONObject();
        requestParams.put("email", "delacal@uniovi.es");
        requestParams.put("password", "1234");
        request.header("Content-Type", "application/json");
        request.body(requestParams.toJSONString());
        //3. Hacemos la petición
        Response response = request.post(RestAssuredURL);
        //4. Comprobamos que el servicio ha tenido exito
        Assertions.assertEquals(200, response.getStatusCode());
    }

    /**
     * Realizar un repostaje válido
     */
    @Test
    @Order(37)
    public void PR37() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//*[@id=\"mynavbar\"]/ul[1]/li[1]/div/a[1]", 0);

        // Rellenar formulario y ver que sale a lista de repostajes del vehiculo
        PO_AddRefuelingView.fillForm(driver, "Station", 20.0, 20, true, 10000, "");
        String checkText =  "Los repostajes para esa matrícula son:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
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
        PO_LoginView.fillLoginForm(driver, "10000002S", "Us3r@2-PASSW");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//a[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);


        // ver que se va a la pantalla de ver listado de trayectos
        String checkText = "Bienvenidos a Uniovi Carpooling";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
    }

    /*
     * Realizar un repostaje inválido, nombre de la estación, precio, cantidad y odómetro vacios
     */
    @Test
    @Order(39)
    public void PR39() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//a[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);

        // no rellenar nada y ver que se sigue en la misma página al darle aceptar
        PO_AddRefuelingView.summitForm(driver);

        // ver que estamos en la misma pantalla que antes
        String checkText = "Nombre de la Estación de Servicio:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
    }

    /**
     * Realizar un repostaje inválido, precio y cantidad negativos
     */
    @Test
    @Order(40)
    void PR40() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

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
    }

    /**
     * Realizar un repostaje inválido, odómetro anterior al del inicio del proyecto
     */
    @Test
    @Order(41)
    void PR41() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Entramos en la opción de añadir repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//a[@href='/refueling/add']", 0);

        // Rellenar formulario
        PO_AddRefuelingView.fillForm(driver, "Station", 20.0, 20, true, 0, "");

        // ver que estamos en la misma pantalla que antes
        String checkText = "Nombre de la Estación de Servicio:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());
    }

    /**
     * Mostrar el listado de repostajes  y comprobar que se muestran todos los realizados por el vehiculo con matrícula seleccionada.
     * Vehiculo: ABC123, 3 repostajes
     */
    @Test
    @Order(42)
    public void PR42() {
        //Vamos al formulario de logueo.
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        //Rellenamos el formulario
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        // Entramos en la opción de ver repostaje
        PO_PrivateView.checkClick(driver, "//*[@id='refuelingDropDown']", 0);
        PO_PrivateView.checkClick(driver, "//*[@id=\"mynavbar\"]/ul[1]/li[1]/div/a[2]", 0);

        // Comprobar que nos encontramos en la vista de listado de matriculas
        String checkText = "Seleccione una matrícula para ver su historial de repostajes:";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        // Seleccionamos la matricula del primer coche
        PO_PrivateView.checkClick(driver, "/html/body/div/div/table/tbody/tr[1]/td[2]/a", 0);

        // Comprobar que nos encontramos en la vista de listado de repostajes
        checkText = "Los repostajes para esa matrícula son:";
        result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        // Confirmar que hay 3 repostajes en total
        result = SeleniumUtils.waitLoadElementsBy(driver, "free", "//tbody/tr",
                PO_View.getTimeout());
        // TODO: Con los test anteriores debe ser 3
        Assertions.assertEquals(3, result.size());
    }
}
