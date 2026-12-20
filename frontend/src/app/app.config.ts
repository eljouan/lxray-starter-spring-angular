/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';

import { routes } from './app.routes';

/**
 * Configuration globale de l'application Angular.
 * "providers" = la liste des services mis à disposition de TOUTE l'application.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Affiche dans la console les erreurs non attrapées
    provideBrowserGlobalErrorListeners(),

    // Active le routeur avec nos routes (app.routes.ts)
    provideRouter(routes),

    // INDISPENSABLE pour faire des appels HTTP : rend HttpClient injectable.
    // withFetch() : utilise l'API fetch du navigateur en interne.
    provideHttpClient(withFetch()),
  ],
};
