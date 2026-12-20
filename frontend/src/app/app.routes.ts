/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { Routes } from '@angular/router';

import { SanteServeurPage } from './serveur/sante-serveur/sante-serveur';
import { HistoriquePage } from './serveur/historique/historique';

/**
 * Les routes : quelle adresse affiche quelle page.
 * La page choisie s'affiche à l'endroit de <router-outlet> (dans app.html).
 * "title" est le texte affiché dans l'onglet du navigateur.
 */
export const routes: Routes = [
  // http://localhost:4200/  -> santé du serveur
  { path: '', component: SanteServeurPage, title: 'LXRAY Starter - Santé du serveur' },

  // http://localhost:4200/historique  -> historique des audits
  { path: 'historique', component: HistoriquePage, title: 'LXRAY Starter - Historique des audits' },

  // Toute autre adresse -> retour à l'accueil
  { path: '**', redirectTo: '' },
];
