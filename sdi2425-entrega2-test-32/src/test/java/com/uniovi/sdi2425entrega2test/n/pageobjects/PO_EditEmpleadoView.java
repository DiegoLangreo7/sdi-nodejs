package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;

public class PO_EditEmpleadoView {

    /**
     * Rellena el formulario de edición de empleados y lo envía.
     *
     * @param driver    WebDriver
     * @param dni       Nuevo DNI (o el mismo)
     * @param nombre    Nuevo nombre
     * @param apellidos Nuevos apellidos
     * @param rol       Nuevo rol ("EMPLOYEE" o "ADMIN")
     */
    public static void fillForm(WebDriver driver, String dni, String nombre, String apellidos, String rol) {
        WebElement dniInput = driver.findElement(By.name("dni"));
        dniInput.clear();
        dniInput.sendKeys(dni);

        WebElement nombreInput = driver.findElement(By.name("name"));
        nombreInput.clear();
        nombreInput.sendKeys(nombre);

        WebElement apellidosInput = driver.findElement(By.name("lastName"));
        apellidosInput.clear();
        apellidosInput.sendKeys(apellidos);

        // Si el campo de rol está presente, lo seleccionamos
        try {
            WebElement roleDropdown = driver.findElement(By.name("role"));
            Select select = new Select(roleDropdown);
            select.selectByValue(rol); // "EMPLOYEE" o "ADMIN"
        } catch (org.openqa.selenium.NoSuchElementException e) {
            // Si no hay desplegable (porque el usuario no es admin), lo ignoramos
        }

        // Enviar formulario
        WebElement submitButton = driver.findElement(By.xpath("//button[@type='submit']"));
        submitButton.click();
    }
}
