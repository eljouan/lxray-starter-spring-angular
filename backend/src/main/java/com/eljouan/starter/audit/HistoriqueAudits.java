/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.audit;

import com.eljouan.starter.serveur.SanteServeur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * L'historique des audits : chaque nouvel audit est gardé dans MySQL,
 * pour voir si la santé du serveur s'améliore ou se dégrade.
 */
@Service
public class HistoriqueAudits {

    private final AuditRepository repository;

    public HistoriqueAudits(AuditRepository repository) {
        this.repository = repository;
    }

    /**
     * Enregistre l'audit s'il est nouveau.
     * Le service LXRAY garde le même audit quelques minutes en mémoire :
     * on ne l'enregistre qu'une fois, grâce à sa date.
     */
    @Transactional
    public void enregistrer(SanteServeur sante) {
        Instant date = Instant.parse(sante.dateAudit());
        if (!repository.existsByDateAudit(date)) {
            repository.save(new Audit(sante));
        }
    }

    /** Les derniers audits, le plus récent d'abord. */
    @Transactional(readOnly = true)
    public List<Audit> derniers() {
        return repository.findTop30ByOrderByDateAuditDesc();
    }
}
