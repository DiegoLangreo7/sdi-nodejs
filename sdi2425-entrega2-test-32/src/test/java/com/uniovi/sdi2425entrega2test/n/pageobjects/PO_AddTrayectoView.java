package com.uniovi.sdi2425entrega2test.n.pageobjects;

import com.uniovi.sdi2425entrega2test.n.util.SeleniumUtils;
import org.junit.jupiter.api.Assertions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;
import java.util.List;

public class PO_AddTrayectoView extends PO_NavView {


    static public void addTrayecto(WebDriver driver, String vehiclePlate) {
        // 1) Desplegar el menú “Gestión de Trayectos”
        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);

        // 2) Hacer clic en “Añadir Trayecto”
        List<WebElement> addLinks = PO_View.checkElementBy(driver, "text", "Añadir Trayecto");
        addLinks.get(0).click();

        // 3) Comprobar que estamos en la pantalla correcta
        SeleniumUtils.textIsPresentOnPage(driver, "Registrar inicio de trayecto");

        // 4) Abrir el select de vehículos
        WebElement select = PO_View.checkElementBy(driver, "id", "vehicleId").get(0);
        select.click();

        // 5) Elegir la opción cuya matrícula coincide con vehiclePlate
        List<WebElement> options = PO_View.checkElementBy(driver, "text", vehiclePlate);
        Assertions.assertFalse(options.isEmpty(), "No se encontró la matrícula " + vehiclePlate);
        options.get(0).click();

        // 6) Pulsar el botón “Iniciar”

        PO_PrivateView.checkClick(driver, "//button[text()='Iniciar']", 0);

    }

    static public void addTrayectoClienteRest(WebDriver driver, String kilometrajep, String observacionesp) {
        // 3) Comprobar que estamos en la pantalla correcta
        SeleniumUtils.textIsPresentOnPage(driver, "Kilometraje actual");

        // localizar y rellenar el kilometraje
        WebElement kilometraje = driver.findElement(By.name("odometer"));
        kilometraje.click();
        kilometraje.clear();
        kilometraje.sendKeys(String.valueOf(kilometrajep));

        // localizar y rellenar el kilometraje
        WebElement observaciones = driver.findElement(By.name("observations"));
        observaciones.click();
        observaciones.clear();
        observaciones.sendKeys(String.valueOf(observacionesp));

        // 6) Pulsar el botón “Iniciar”
        PO_PrivateView.checkClick(driver, "//*[@id='do-start-trip']", 0);
    }


    }