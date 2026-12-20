/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuditHistorique } from '../sante.model';
import { SanteService } from '../sante.service';

/**
 * Page "Historique" : les derniers audits gardés dans MySQL par Spring Boot.
 * On voit d'un coup d'oeil si la santé du serveur s'améliore ou se dégrade.
 */
@Component({
  selector: 'app-historique',
  imports: [DatePipe, RouterLink],
  templateUrl: './historique.html',
  styleUrl: './historique.css',
})
export class HistoriquePage implements OnInit {
  private readonly santeService = inject(SanteService);

  /** Les audits arrivent du plus récent au plus ancien. */
  protected readonly audits = signal<AuditHistorique[]>([]);
  protected readonly erreur = signal<string | null>(null);

  /** Le dernier audit : le premier de la liste. */
  protected readonly dernier = computed(() => this.audits()[0] ?? null);

  /** La note a-t-elle monté ou baissé depuis l'audit d'avant ? */
  protected readonly evolution = computed(() => {
    const [dernier, precedent] = this.audits();
    if (!dernier || !precedent) {
      return 'premier audit';
    }

    const ecart = dernier.note - precedent.note;
    if (ecart === 0) {
      return 'note stable';
    }

    const points = Math.abs(ecart) > 1 ? 'points' : 'point';
    return ecart > 0 ? `+${ecart} ${points}` : `${ecart} ${points}`;
  });

  ngOnInit(): void {
    this.santeService.historique().subscribe({
      next: (liste) => this.audits.set(liste),
      error: () => this.erreur.set("Impossible de lire l'historique. L'API Spring Boot est-elle démarrée ?"),
    });
  }
}
