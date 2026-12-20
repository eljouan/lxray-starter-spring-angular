/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AuditHistorique, SanteServeur } from './sante.model';

/**
 * Le service qui parle à Spring Boot pour la santé du serveur.
 * Les composants ne font jamais d'appel HTTP eux-mêmes : ils demandent à ce service.
 */
@Injectable({ providedIn: 'root' })
export class SanteService {
  private readonly http = inject(HttpClient);

  /** Adresse de base de l'API Spring Boot pour la santé du serveur. */
  private readonly urlApi = 'http://localhost:8080/api/serveur';

  /** Adresse du rapport complet, à ouvrir dans un nouvel onglet. */
  readonly urlRapport = `${this.urlApi}/rapport`;

  /**
   * GET /api/serveur/sante
   * @param actualiser true pour demander un nouvel audit tout de suite
   */
  lire(actualiser = false): Observable<SanteServeur> {
    const parametre = actualiser ? '?actualiser=oui' : '';
    return this.http.get<SanteServeur>(`${this.urlApi}/sante${parametre}`);
  }

  /** GET /api/serveur/historique : les derniers audits gardés en base. */
  historique(): Observable<AuditHistorique[]> {
    return this.http.get<AuditHistorique[]>(`${this.urlApi}/historique`);
  }
}
