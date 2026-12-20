/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.config;

import com.eljouan.starter.serveur.ServiceLxrayIndisponibleException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Gestion centralisée des erreurs.
 *
 * @RestControllerAdvice "écoute" les exceptions de tous les contrôleurs et les
 * transforme en réponses JSON claires, que l'écran Angular peut afficher telles quelles.
 */
@RestControllerAdvice
public class GestionnaireErreurs {

    /** Service LXRAY injoignable ou en erreur -> 503 (service indisponible). */
    @ExceptionHandler(ServiceLxrayIndisponibleException.class)
    public ResponseEntity<Map<String, Object>> serviceLxrayIndisponible(ServiceLxrayIndisponibleException e) {
        Map<String, Object> corps = new LinkedHashMap<>();
        corps.put("statut", 503);
        corps.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(corps);
    }
}
