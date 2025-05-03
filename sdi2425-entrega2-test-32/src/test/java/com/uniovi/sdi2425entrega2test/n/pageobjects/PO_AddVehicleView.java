package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;

import java.util.List;

public class PO_AddVehicleView extends PO_View {


    /**
     * Rellena el formulario de creación de vehículo y lo envía.
     * @param driver WebDriver
     * @param plate Matrícula del nuevo vehículo
     * @param vin VIN del nuevo vehículo
     * @param model Modelo del nuevo vehículo
     * @param brand Marca del nuevo vehículo
     * @param fuel Combustible del nuevo vehículo
     */
    public static void fillForm(WebDriver driver, String plate, String vin, String model, String brand, String fuel) {
        WebElement plateInput = driver.findElement(By.name("plate"));
        plateInput.clear();
        plateInput.sendKeys(plate);

        WebElement vinInput = driver.findElement(By.name("vin"));
        vinInput.clear();
        vinInput.sendKeys(vin);

        WebElement modelInput = driver.findElement(By.name("model"));
        modelInput.clear();
        modelInput.sendKeys(model);

        WebElement brandInput = driver.findElement(By.name("brand"));
        brandInput.clear();
        brandInput.sendKeys(brand);

        selectDropdownOption(driver, "fuelType", fuel);

        // Pulsamos el botón de enviar
        List<WebElement> buttons = checkElementBy(driver, "class", "btn-primary");
        buttons.get(0).click();
    }

    /**
     * Selecciona una opción en un desplegable que coincida con el texto dado.
     *
     * @param driver   Instancia de WebDriver utilizada para interactuar con la página.
     * @param dropdownName Nombre del desplegable.
     * @param optionText Texto de la opción a seleccionar.
     */
    static public void selectDropdownOption(WebDriver driver, String dropdownName, String optionText) {
        Select dropdown = new Select(driver.findElement(By.name(dropdownName)));
        for (WebElement option : dropdown.getOptions()) {
            if (option.getText().equals(optionText)) {
                dropdown.selectByVisibleText(optionText);
                break;
            }
        }
    }
}
