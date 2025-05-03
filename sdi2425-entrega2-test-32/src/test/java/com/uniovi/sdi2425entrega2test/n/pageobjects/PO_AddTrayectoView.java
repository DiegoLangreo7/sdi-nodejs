package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.junit.jupiter.api.Assertions;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

import java.util.List;

public class PO_AddTrayectoView extends PO_NavView {


    static public void addTrayecto(WebDriver driver,String vehiclePlate) {

        // Click gestion de usuarios
        PO_PrivateView.checkClick(driver, "//*[@id='trayectoDropDown']", 0);

        // Ahora hacer clic en "Agregar trayecto"
        //PO_PrivateView.checkClick(driver, "/html/body/nav/div/ul[1]/li[4]/div/a[2]", 0);
        List<WebElement> elements = PO_View.checkElementBy(driver, "text", "Añadir Trayecto");
        elements.get(0).click();

        String checkText =  "Registrar inicio de trayecto";
        List<WebElement> result = PO_View.checkElementBy(driver, "text", checkText);
        Assertions.assertEquals(checkText, result.get(0).getText());

        PO_PrivateView.checkClick(driver, "//*[@id=\"vehicle.id\"]", 0);

        elements = PO_View.checkElementBy(driver, "text", vehiclePlate);
        elements.get(0).click();

        PO_PrivateView.checkClick(driver, "/html/body/div/form/button", 0);


    }


    }