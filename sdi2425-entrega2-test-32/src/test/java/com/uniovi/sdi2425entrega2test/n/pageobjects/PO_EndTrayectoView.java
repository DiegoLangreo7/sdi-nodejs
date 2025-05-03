package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.junit.jupiter.api.Assertions;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

public class PO_EndTrayectoView {

    static public void endTrayecto(WebDriver driver, int odometerValue) {

        // Click gestion de usuarios
        PO_PrivateView.checkClick(driver, "//*[@id=\"trayectoDropDown\"]", 0);

        // Ahora hacer clic en "Finalizar Trayecto"
        List<WebElement> elements = PO_View.checkElementBy(driver, "text", "Finalizar Trayecto");
        elements.get(0).click();

        String checkText =  "Finalizar Trayecto";
        List<WebElement> result = PO_View.checkElementBy(driver, "free", "/html/body/div/h2");
        Assertions.assertEquals(checkText, result.get(0).getText());



        result = PO_View.checkElementBy(driver, "id", "odometer");
        WebElement odometer = result.get(0);
        odometer.click();
        odometer.clear();
        odometer.sendKeys(odometerValue + "");

        PO_PrivateView.checkClick(driver, "/html/body/div/div/form/div[5]/div/button", 0);


    }

    static public void endTrayectoWithNoTrayecto(WebDriver driver) {

        // Click gestion de usuarios
        PO_PrivateView.checkClick(driver, "//*[@id=\"trayectoDropDown\"]", 0);

        // Ahora hacer clic en "Finalizar Trayecto"
        List<WebElement> elements = PO_View.checkElementBy(driver, "text", "Finalizar Trayecto");
        elements.get(0).click();

        String checkText =  "Finalizar Trayecto";
        List<WebElement> result = PO_View.checkElementBy(driver, "free", "/html/body/div/h2");
        Assertions.assertEquals(checkText, result.get(0).getText());



    }
}
