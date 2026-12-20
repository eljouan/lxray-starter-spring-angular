/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { Gravite, SanteServeur } from '../sante.model';
import { SanteService } from '../sante.service';

/**
 * Page "Santé du serveur" : la note LXRAY du serveur, où il tourne,
 * et la liste des problèmes à corriger.
 */
@Component({
  selector: 'app-sante-serveur',
  imports: [DatePipe],
  templateUrl: './sante-serveur.html',
  styleUrl: './sante-serveur.css',
})
export class SanteServeurPage implements OnInit {
  private readonly santeService = inject(SanteService);

  /** Le résultat de l'audit (null tant qu'il n'est pas arrivé). */
  protected readonly sante = signal<SanteServeur | null>(null);
  protected readonly chargement = signal(false);
  protected readonly erreur = signal<string | null>(null);

  /** Adresse du rapport complet de LXRAY. */
  protected readonly urlRapport = this.santeService.urlRapport;

  /**
   * computed : une valeur calculée à partir d'autres signals.
   * Elle se met à jour toute seule quand "sante" change.
   */
  protected readonly ouTourneLeServeur = computed(() => {
    const plateforme = this.sante()?.plateforme;
    if (!plateforme) {
      return 'Non indiqué (LXRAY 1.4 ou plus le détecte)';
    }
    const morceaux: string[] = [];
    if (plateforme.kind === 'virtual machine') {
      morceaux.push(`Machine virtuelle${plateforme.hypervisor ? ' (' + plateforme.hypervisor + ')' : ''}`);
    } else if (plateforme.kind === 'container') {
      morceaux.push(`Conteneur${plateforme.container ? ' ' + plateforme.container : ''}`);
    } else if (plateforme.kind === 'bare metal') {
      morceaux.push('Serveur physique');
    }
    if (plateforme.cloudName) {
      morceaux.push(plateforme.cloudName);
    }
    if (plateforme.instanceType) {
      morceaux.push(plateforme.instanceType);
    }
    if (plateforme.region) {
      morceaux.push(plateforme.region);
    }
    return morceaux.join(' · ') || 'Inconnu';
  });

  /** Les agents qui tournent, en une ligne lisible. */
  protected readonly agentsActifs = computed(() =>
    (this.sante()?.agents ?? [])
      .filter((agent) => agent.state === 'active')
      .map((agent) => agent.label)
      .join(', '),
  );

  ngOnInit(): void {
    this.charger(false);
  }

  /**
   * Demande le résultat à Spring Boot.
   * @param actualiser true pour refaire l'audit maintenant (bouton "Refaire l'audit")
   */
  protected charger(actualiser: boolean): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.santeService.lire(actualiser).subscribe({
      next: (resultat) => {
        this.sante.set(resultat);
        this.chargement.set(false);
      },
      error: (reponse: HttpErrorResponse) => {
        // Spring Boot renvoie un message clair (voir GestionnaireErreurs.java)
        const message = reponse.error?.message;
        this.erreur.set(message ?? "Impossible de joindre l'API Spring Boot. Est-elle démarrée ?");
        this.chargement.set(false);
      },
    });
  }

  /** Texte affiché pour chaque gravité. */
  protected libelle(gravite: Gravite): string {
    const libelles: Record<Gravite, string> = {
      critical: 'Critique',
      warning: 'À surveiller',
      info: 'Information',
    };
    return libelles[gravite];
  }
}
