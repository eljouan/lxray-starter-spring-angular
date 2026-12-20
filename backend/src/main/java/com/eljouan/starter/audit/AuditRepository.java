/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.audit;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;

/**
 * Accès à la table "audits", sans écrire de SQL.
 *
 * JpaRepository fournit déjà save(), findAll(), count()...
 * Spring Data écrit lui-même la requête des méthodes ci-dessous,
 * en lisant leur nom.
 */
public interface AuditRepository extends JpaRepository<Audit, Long> {

    /** SELECT ... WHERE date_audit = ? : cet audit est-il déjà enregistré ? */
    boolean existsByDateAudit(Instant dateAudit);

    /** Les 30 derniers audits, le plus récent d'abord. */
    List<Audit> findTop30ByOrderByDateAuditDesc();
}
