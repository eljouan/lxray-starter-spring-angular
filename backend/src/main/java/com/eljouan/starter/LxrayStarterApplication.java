/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Point d'entrée de l'API.
 *
 * @SpringBootApplication demande à Spring Boot de :
 *  - configurer tout seul Tomcat, JPA et MySQL d'après les dépendances du pom.xml ;
 *  - trouver nos classes (@RestController, @Service, @Repository...) dans ce package
 *    et ses sous-packages.
 */
@SpringBootApplication
public class LxrayStarterApplication {

    public static void main(String[] args) {
        // Démarre Spring et le serveur web sur le port 8080.
        SpringApplication.run(LxrayStarterApplication.class, args);
    }
}
