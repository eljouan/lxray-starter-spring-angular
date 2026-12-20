/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.serveur;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

/**
 * La santé du serveur, telle que le service LXRAY la renvoie (GET /sante).
 *
 * Un "record" Java est une classe de données en une ligne : Spring le remplit
 * à partir du JSON, champ par champ, d'après les noms.
 * @JsonIgnoreProperties(ignoreUnknown = true) : un champ ajouté plus tard au JSON
 * ne casse rien, il est simplement ignoré.
 *
 * @param serveur    nom du serveur audité
 * @param systeme    système d'exploitation
 * @param note       note de santé sur 100
 * @param lettre     A, B, C, D ou F
 * @param verdict    phrase de LXRAY, par exemple "Healthy"
 * @param compteurs  nombre de constats par gravité
 * @param partiel    true quand l'audit a tourné sans root (certains contrôles manquent)
 * @param plateforme où tourne le serveur : machine virtuelle, conteneur, cloud...
 * @param agents     agents de supervision et de gestion trouvés
 * @param etat       ok, warning ou critical (comme une sonde de supervision)
 * @param problemes  ce qu'il faut corriger, le plus grave d'abord
 * @param dateAudit  date de l'audit, au format ISO (2026-12-20T14:39:10.000Z)
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record SanteServeur(
        String serveur,
        String systeme,
        int note,
        String lettre,
        String verdict,
        Compteurs compteurs,
        boolean partiel,
        Map<String, Object> plateforme,
        List<Map<String, Object>> agents,
        String etat,
        List<Probleme> problemes,
        String dateAudit) {

    /** Nombre de constats par gravité. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Compteurs(int critical, int warning, int info, int ok) {
    }

    /** Un problème à corriger, avec la correction proposée par LXRAY. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Probleme(String gravite, String titre, String detail, String correction) {
    }
}
