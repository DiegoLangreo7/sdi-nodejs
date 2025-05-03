package com.uniovi.sdi2425entrega2test.n;

import com.uniovi.sdi2425entrega2test.n.pageobjects.*;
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



    /**
     * [Prueba25]
     * Añade un trayecto al usuario 21111115A con el coche XYZ789 y posetiormente comprueba que le envia a la pagina de listado de trayectos personal.
     */
    @Test
    @Order(25)
    void Prueba25() {

        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        PO_AddTrayectoView.addTrayecto(driver, "CCC123");

        String checkText =  "Mis Trayectos";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Se termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, 300);




    }

    /**
     * [Prueba26]
     * Añade un trayecto al usuario 21111115A con el coche XYZ789 y posetiormente comprueba que le envia a la pagina de listado de trayectos personal,
     * seguido intenta añadir otro trayecto al usuario con un coche libre ABC987, comprueba que le renvia a la pagina de crear trayecto.
     */
    @Test
    @Order(26)
    void Prueba26() {


        //Usuario con un trayecto asicgnado
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "21111115A", "3Mpl34D0");

        //Se añade un trayecto al usuario
        PO_AddTrayectoView.addTrayecto(driver, "XYZ789");
        //Vehiculo sin un trayecto asignado
        PO_AddTrayectoView.addTrayecto(driver, "8877GFD");

        String checkText =  "Registrar inicio de trayecto";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Se termina el trayecto
        PO_EndTrayectoView.endTrayecto(driver, 300);

    }

    /**
     * [Prueba27]
     * Se crea un trayecto para el usuario 21111115A y el coche XYZ789, se ciearra sesion y se inicia con 32222225B, se intenta añadir un trayecto con el coche XYZ789
     * que esta ocupado , se comprueba que lo redirige de nuevo a la pagina de creacion.
     */
    @Test
    @Order(27)
    void Prueba27() {


        //Usuario con un trayecto asicgnado
        PO_HomeView.clickOption(driver, "login", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "10000001S", "Us3r@1-PASSW");

        //Se añade un trayecto al usuario
        PO_AddTrayectoView.addTrayecto(driver, "CCC123");
        //Vehiculo sin un trayecto asignado

        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "32222225B", "3Mpl34D0");

        PO_AddTrayectoView.addTrayecto(driver, "XYZ789");

        String checkText =  "Registrar inicio de trayecto";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        //Se termina el trayecto del primer usuario
        PO_HomeView.clickOption(driver, "logout", "class", "btn btn-primary");
        PO_LoginView.fillLoginForm(driver, "21111115A", "3Mpl34D0");
        PO_EndTrayectoView.endTrayecto(driver, 300);

    }

    @Test
    @Order(38)
    public void PR38() {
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

    // Mostrar el listado de repostajes y comprobar que se muestran todos los realizados por el vehiculo con matricula
    @Test
    @Order(42)
    public void PR42() {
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
}
