/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
package com.eljouan.starter.audit;

import com.eljouan.starter.serveur.SanteServeur;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Un audit LXRAY gardé en base : une ligne de la table "audits".
 * On n'y range que le résumé (la note, les compteurs) pour suivre la santé
 * du serveur dans le temps. Le rapport complet reste chez LXRAY.
 *
 * @Entity : Hibernate fait correspondre cette classe à une table MySQL.
 */
@Entity
@Table(name = "audits")
public class Audit {

    /** Clé primaire, numérotée par MySQL (AUTO_INCREMENT). */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Date de l'audit, unique : le même audit n'est jamais enregistré deux fois. */
    @Column(nullable = false, unique = true)
    private Instant dateAudit;

    @Column(nullable = false, length = 120)
    private String serveur;

    /** Note de santé sur 100. */
    private int note;

    /** A, B, C, D ou F. */
    @Column(length = 2)
    private String lettre;

    /** ok, warning ou critical. */
    @Column(length = 10)
    private String etat;

    private int critiques;
    private int avertissements;
    private int informations;

    /** true quand l'audit a tourné sans root. */
    private boolean partiel;

    /** Constructeur vide : obligatoire pour Hibernate. */
    protected Audit() {
    }

    /** Fabrique une ligne d'historique à partir de la réponse du service LXRAY. */
    public Audit(SanteServeur sante) {
        this.dateAudit = Instant.parse(sante.dateAudit());
        this.serveur = sante.serveur();
        this.note = sante.note();
        this.lettre = sante.lettre();
        this.etat = sante.etat();
        this.critiques = sante.compteurs().critical();
        this.avertissements = sante.compteurs().warning();
        this.informations = sante.compteurs().info();
        this.partiel = sante.partiel();
    }

    // Les "getters" : Spring les utilise pour écrire le JSON envoyé à Angular.

    public Long getId() { return id; }
    public Instant getDateAudit() { return dateAudit; }
    public String getServeur() { return serveur; }
    public int getNote() { return note; }
    public String getLettre() { return lettre; }
    public String getEtat() { return etat; }
    public int getCritiques() { return critiques; }
    public int getAvertissements() { return avertissements; }
    public int getInformations() { return informations; }
    public boolean isPartiel() { return partiel; }
}
