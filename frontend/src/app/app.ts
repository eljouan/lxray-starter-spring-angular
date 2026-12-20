/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

/**
 * Composant racine : le cadre de l'application (en-tête, contenu, pied de page).
 * Les pages s'affichent dans <router-outlet>.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly titre = 'Starter Spring Boot + Angular';
  protected readonly annee = new Date().getFullYear();
}
