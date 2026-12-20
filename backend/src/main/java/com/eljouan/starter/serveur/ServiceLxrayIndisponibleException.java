/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.serveur;

/**
 * Levée quand le service LXRAY ne peut pas répondre.
 * GestionnaireErreurs la transforme en réponse 503 avec un message clair.
 */
public class ServiceLxrayIndisponibleException extends RuntimeException {

    public ServiceLxrayIndisponibleException(String message) {
        super(message);
    }
}
