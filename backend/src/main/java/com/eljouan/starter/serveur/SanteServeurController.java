/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.serveur;

import com.eljouan.starter.audit.Audit;
import com.eljouan.starter.audit.HistoriqueAudits;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Les routes HTTP de la santé du serveur, appelées par Angular.
 *
 *   GET /api/serveur/sante                  résumé de l'audit (JSON)
 *   GET /api/serveur/sante?actualiser=oui   refait l'audit tout de suite
 *   GET /api/serveur/historique             les 30 derniers audits gardés en base
 *   GET /api/serveur/rapport                rapport complet de LXRAY (page HTML)
 */
@RestController
@RequestMapping("/api/serveur")
public class SanteServeurController {

    private final ServiceLxray serviceLxray;
    private final HistoriqueAudits historique;

    /** Spring fournit lui-même les deux services (injection par le constructeur). */
    public SanteServeurController(ServiceLxray serviceLxray, HistoriqueAudits historique) {
        this.serviceLxray = serviceLxray;
        this.historique = historique;
    }

    /** Santé du serveur. Chaque nouvel audit est aussi enregistré dans l'historique. */
    @GetMapping("/sante")
    public SanteServeur sante(@RequestParam(defaultValue = "non") String actualiser) {
        SanteServeur sante = serviceLxray.lireSante("oui".equals(actualiser));
        historique.enregistrer(sante);
        return sante;
    }

    /** Les derniers audits, le plus récent d'abord. */
    @GetMapping("/historique")
    public List<Audit> historique() {
        return historique.derniers();
    }

    /** Rapport complet de LXRAY, à ouvrir dans un nouvel onglet. */
    @GetMapping(value = "/rapport", produces = MediaType.TEXT_HTML_VALUE)
    public String rapport() {
        return serviceLxray.lireRapport();
    }
}
