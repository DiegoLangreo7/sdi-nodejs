package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

public class PO_AddEmpleadoView extends PO_View {

    /**
     * Rellena el formulario de creación de empleado y lo envía.
     *
     * @param driver WebDriver
     * @param dni DNI/NIE del nuevo empleado
     * @param name Nombre
     * @param lastName Apellidos
     * @param email Email
     */
    public static void fillForm(WebDriver driver, String dni, String name, String lastName, String email) {
        WebElement dniInput = driver.findElement(By.name("dni"));
        dniInput.clear();
        dniInput.sendKeys(dni);

        WebElement nameInput = driver.findElement(By.name("name"));
        nameInput.clear();
        nameInput.sendKeys(name);

        WebElement lastNameInput = driver.findElement(By.name("lastName"));
        lastNameInput.clear();
        lastNameInput.sendKeys(lastName);

        WebElement emailInput = driver.findElement(By.name("email"));
        emailInput.clear();
        emailInput.sendKeys(email);

        // Pulsamos el botón de enviar
        List<WebElement> buttons = checkElementBy(driver, "class", "btn-primary");
        buttons.get(0).click();
    }
}
