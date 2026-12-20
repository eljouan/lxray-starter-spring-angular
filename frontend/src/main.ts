/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { App } from './app/app';

// Démarre l'application : affiche le composant App dans la balise <app-root> de index.html.
bootstrapApplication(App, appConfig).catch((erreur) => console.error(erreur));
