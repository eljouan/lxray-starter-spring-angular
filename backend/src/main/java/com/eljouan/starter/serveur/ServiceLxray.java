/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.serveur;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;

/**
 * Le seul endroit de l'API qui parle au service LXRAY (dossier lxray-service).
 *
 * Le service LXRAY est un petit programme Node.js qui utilise le paquet npm
 * officiel @ejouan/lxray. Il tourne sur la même machine que Spring Boot et
 * n'écoute que sur 127.0.0.1 : le navigateur ne le voit jamais.
 */
@Service
public class ServiceLxray {

    /** Client HTTP de Spring, préréglé avec l'adresse et le jeton du service LXRAY. */
    private final RestClient client;

    /** Secret partagé avec le service LXRAY (vide si LXRAY_SERVICE_TOKEN n'est pas défini). */
    private final String jeton;

    /**
     * Les deux valeurs viennent de application.properties.
     * @Value lit une propriété et la donne au constructeur.
     */
    public ServiceLxray(@Value("${lxray.service.url}") String url,
                        @Value("${lxray.service.jeton}") String jeton) {
        this.jeton = jeton;

        // Délais : 3 secondes pour joindre le service, 3 minutes pour la réponse
        // (un audit complet peut durer jusqu'à 2 minutes).
        SimpleClientHttpRequestFactory delais = new SimpleClientHttpRequestFactory();
        delais.setConnectTimeout(Duration.ofSeconds(3));
        delais.setReadTimeout(Duration.ofMinutes(3));

        this.client = RestClient.builder()
                .baseUrl(url)
                .defaultHeader("X-Lxray-Token", jeton)
                .requestFactory(delais)
                .build();
    }

    /**
     * Santé du serveur.
     * @param actualiser true pour demander un nouvel audit tout de suite
     */
    public SanteServeur lireSante(boolean actualiser) {
        verifierJeton();
        try {
            return client.get()
                    .uri("/sante?actualiser={actualiser}", actualiser ? "oui" : "non")
                    .retrieve()
                    .body(SanteServeur.class);
        } catch (RestClientResponseException e) {
            // Le service a répondu, mais avec une erreur (audit impossible, mauvais jeton...)
            throw new ServiceLxrayIndisponibleException(
                    "Le service LXRAY a répondu " + e.getStatusCode().value() + " : " + e.getResponseBodyAsString());
        } catch (RestClientException e) {
            // Le service ne répond pas du tout
            throw new ServiceLxrayIndisponibleException(
                    "Le service LXRAY ne répond pas. Est-il démarré (npm start dans le dossier lxray-service) ?");
        }
    }

    /** Rapport complet de LXRAY, en HTML. */
    public String lireRapport() {
        verifierJeton();
        try {
            return client.get().uri("/rapport").retrieve().body(String.class);
        } catch (RestClientException e) {
            throw new ServiceLxrayIndisponibleException("Le rapport LXRAY n'est pas disponible pour le moment.");
        }
    }

    /** Sans jeton, inutile d'appeler le service : il refuserait. */
    private void verifierJeton() {
        if (jeton == null || jeton.isBlank()) {
            throw new ServiceLxrayIndisponibleException(
                    "Définissez la variable LXRAY_SERVICE_TOKEN (le même secret que pour le service LXRAY).");
        }
    }
}
