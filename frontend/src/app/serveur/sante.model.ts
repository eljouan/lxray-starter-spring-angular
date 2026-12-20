/*
 * LXRAY Starter - Spring Boot + Angular
 * Auteur  : El Mehdi Jouan, Senior System Administrator - https://eljouan.com
 * (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 */

/** Gravité d'un problème trouvé par LXRAY. */
export type Gravite = 'critical' | 'warning' | 'info';

/** Un problème à corriger, avec la correction proposée par LXRAY. */
export interface Probleme {
  gravite: Gravite;
  titre: string;
  detail: string;
  correction: string;
}

/** Où tourne le serveur (LXRAY 1.4 et plus). */
export interface Plateforme {
  kind: string | null;          // "bare metal", "virtual machine" ou "container"
  hypervisor: string | null;    // kvm, vmware, hyperv...
  container: string | null;     // type de conteneur, si le serveur en est un
  cloud: string | null;         // oci, azure, aws, gcp... ou null hors cloud
  cloudName: string | null;     // nom complet du cloud
  instanceName: string | null;
  instanceType: string | null;  // forme, taille ou type de machine
  region: string | null;
  zone: string | null;
}

/** Un agent de supervision ou de gestion trouvé sur le serveur. */
export interface Agent {
  id: string;
  label: string;
  role: string;
  state: string;                // "active" quand il tourne
}

/**
 * La réponse de GET /api/serveur/sante.
 * Les noms des champs sont ceux envoyés par lxray-service/serveur.js.
 */
export interface SanteServeur {
  serveur: string;
  systeme: string;
  note: number;                 // sur 100
  lettre: string;               // A, B, C, D ou F
  verdict: string;
  compteurs: { critical: number; warning: number; info: number; ok: number };
  partiel: boolean;             // true sans root : certains contrôles n'ont pas pu être faits
  plateforme: Plateforme | null;
  agents: Agent[];
  etat: 'ok' | 'warning' | 'critical';
  problemes: Probleme[];
  dateAudit: string;
}

/** Une ligne de l'historique : GET /api/serveur/historique (table "audits" de MySQL). */
export interface AuditHistorique {
  id: number;
  dateAudit: string;
  serveur: string;
  note: number;
  lettre: string;
  etat: 'ok' | 'warning' | 'critical';
  critiques: number;
  avertissements: number;
  informations: number;
  partiel: boolean;
}
