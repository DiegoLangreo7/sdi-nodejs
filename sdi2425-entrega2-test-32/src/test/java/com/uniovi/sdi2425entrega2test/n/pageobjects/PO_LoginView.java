package com.uniovi.sdi2425entrega2test.n.pageobjects;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class PO_LoginView extends PO_NavView {

	static public void fillLoginForm(WebDriver driver, String dnip, String passwordp) {
		WebElement dni = driver.findElement(By.name("dni"));
		dni.click();
		dni.clear();
		dni.sendKeys(dnip);
		WebElement password = driver.findElement(By.name("password"));
		password.click();
		password.clear();
		password.sendKeys(passwordp);
		//Pulsar el boton de Alta.
		By boton = By.className("btn");
		driver.findElement(boton).click();
	}

	static public void fillLoginFormEmail(WebDriver driver, String emailp, String passwordp) {
		WebElement dni = driver.findElement(By.name("email"));
		dni.click();
		dni.clear();
		dni.sendKeys(emailp);
		WebElement password = driver.findElement(By.name("password"));
		password.click();
		password.clear();
		password.sendKeys(passwordp);
		//Pulsar el boton de Alta.
		By boton = By.className("btn-primary");
		driver.findElement(boton).click();
	}

	static public void inicioSesionClientRest(WebDriver driver, String emailp, String passwordo) {
		WebDriverWait wait = new WebDriverWait(driver, 2);
		WebElement loginNav = wait.until(ExpectedConditions.elementToBeClickable(By.id("btn-login")));
		loginNav.click();
		PO_LoginView.fillLoginFormEmail(driver, "empleado1@example.com", "Us3r@1-PASSW");
		loginNav = wait.until(ExpectedConditions.elementToBeClickable(By.id("btn-login")));
		loginNav.click();
		PO_LoginView.fillLoginFormEmail(driver, emailp, passwordo);
	}

	static public void login(WebDriver driver,String user, String password, String checkText) {
		clickOption(driver, "login", "class", "btn btn-primary");
		fillLoginForm(driver, user, password);
		//Comprobamos que entramos en la pagina privada del Profesor
		checkElementBy(driver, "text", checkText);
	}

	static public void logout(WebDriver driver, String checkKeyText) {
		String loginText = getP().getString(checkKeyText, PO_Properties.getSPANISH());
		clickOption(driver, "logout", "text", loginText);
	}
}
