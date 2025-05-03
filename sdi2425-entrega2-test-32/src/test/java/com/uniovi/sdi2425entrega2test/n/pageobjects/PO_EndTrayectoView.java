package com.uniovi.sdi2425entrega2test.n.pageobjects;

import com.uniovi.sdi2425entrega2test.n.util.SeleniumUtils;
import org.junit.jupiter.api.Assertions;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

public class PO_EndTrayectoView {

    static public void endTrayecto(WebDriver driver, int odometerValue) {

        // Click gestion de usuarios
        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);

        // Ahora hacer clic en "Finalizar Trayecto"
        List<WebElement> elements = PO_View.checkElementBy(driver, "text", "Finalizar Trayecto");
        elements.get(0).click();


        SeleniumUtils.textIsPresentOnPage(driver, "Finalizar Trayecto");



        List<WebElement> result = PO_View.checkElementBy(driver, "id", "odometer");
        WebElement odometer = result.get(0);
        odometer.click();
        odometer.clear();
        odometer.sendKeys(odometerValue + "");

        PO_PrivateView.checkClick(driver,
                "//button[normalize-space(.)='Finalizar Trayecto']",
                0
        );


    }

    static public void endTrayectoWithNoTrayecto(WebDriver driver) {

        // Click gestion de usuarios
        PO_PrivateView.checkClick(driver, "//*[@id='tripDropDown']", 0);

        // Ahora hacer clic en "Finalizar Trayecto"
        List<WebElement> elements = PO_View.checkElementBy(driver, "text", "Finalizar Trayecto");
        elements.get(0).click();

        SeleniumUtils.textIsPresentOnPage(driver, "Finalizar Trayecto");



    }
}
