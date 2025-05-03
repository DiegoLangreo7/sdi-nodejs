package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

public class PO_AddRefuelingView extends PO_NavView {

    /**
     * Rellena un formulario de registro de un repostaje en una página web y envía los datos.
     * @param driver            Instancia de WebDriver utilizada para interactuar con la página.
     * @param stationNamep       Nombre de la estación
     * @param pricep             Precio del combustible en euro/unidad
     * @param amountp            Cantidad repostada
     * @param tankFullp          Booleano que indica si se ha llenado el depósito al completo
     * @param odometerp          Estado del odómetro
     * @param observationp       Observación del repostaje
     */
    static public void fillForm(WebDriver driver, String stationNamep, double pricep, double amountp, boolean tankFullp, int odometerp, String observationp) {
        // Localizar el campo de entrada del stationName, hacer clic en él, limpiarlo y rellenarlo con el valor dado.
        WebElement stationName = driver.findElement(By.name("stationName"));
        stationName.click();
        stationName.clear();
        stationName.sendKeys(stationNamep);

        // Localizar el campo de entrada del price, hacer clic en él, limpiarlo y rellenarlo con el valor dado.
        WebElement price = driver.findElement(By.name("price"));
        price.click();
        price.clear();
        price.sendKeys(String.valueOf(pricep));

        // Localizar el campo de entrada del amount, hacer clic en él, limpiarlo y rellenarlo con el valor dado.
        WebElement amount = driver.findElement(By.name("amount"));
        amount.click();
        amount.clear();
        amount.sendKeys(String.valueOf(amountp));

        // Localizar el campo de radio para "Se ha llenado por completo el depósito"
        WebElement tankFullYes = driver.findElement(By.id("tankFilledYes"));
        WebElement tankFullNo = driver.findElement(By.id("tankFilledNo"));

        // Si el valor de tankFullp es true, seleccionar el radio "Sí", si no, seleccionar "No".
        if (tankFullp) {
            tankFullYes.click();
        } else {
            tankFullNo.click();
        }

        // Localizar el campo de entrada del odómetro, hacer clic en él, limpiarlo y rellenarlo con el valor dado.
        WebElement odometer = driver.findElement(By.name("odometer"));
        odometer.click();
        odometer.clear();
        odometer.sendKeys(String.valueOf(odometerp));

        // Localizar el campo de entrada de observation, hacer clic en él, limpiarlo y rellenarlo con el valor dado.
        WebElement observation = driver.findElement(By.name("observation"));
        observation.click();
        observation.clear();
        observation.sendKeys(observationp);

        By boton = By.className("btn");
        driver.findElement(boton).click();
    }

    static public void summitForm(WebDriver driver) {
        By boton = By.className("btn");
        driver.findElement(boton).click();
    }

}
