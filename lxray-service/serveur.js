/*
 * ============================================================================
 *  Starter Pack Spring Boot + Angular + LXRAY
 *  Service LXRAY : fait auditer le serveur par LXRAY et donne le résultat
 *  à l'API Spring Boot.
 *
 *  Auteur  : El Mehdi Jouan, Senior System Administrator
 *  Site    : https://eljouan.com/upstream/lxray/
 *  Contact : ej@eljouan.com
 *  (c) 2026 El Mehdi Jouan. Licence : voir le fichier LICENSE du projet.
 * ============================================================================
 *
 *  Qui appelle ce service ? Uniquement Spring Boot, sur la même machine.
 *  Le navigateur ne le voit jamais.
 *
 *     Angular  ->  Spring Boot  ->  ce service  ->  @ejouan/lxray  ->  LXRAY
 *
 *  Deux adresses :
 *     GET /sante     le résumé de l'audit, en JSON, pour l'écran Angular
 *     GET /rapport   le rapport complet de LXRAY, en HTML
 *
 *  Lancer :  LXRAY_SERVICE_TOKEN=un-secret npm start
 */
'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const lxray = require('@ejouan/lxray');

// ----------------------------------------------------------------------------
//  Réglages : chacun vient d'une variable d'environnement, avec une valeur
//  par défaut quand c'est possible.
// ----------------------------------------------------------------------------

/** Port d'écoute du service. */
const PORT = Number(process.env.LXRAY_SERVICE_PORT || 4100);

/**
 * Adresse d'écoute. 127.0.0.1 = cette machine seulement : personne d'autre
 * sur le réseau ne peut appeler le service. Dans un conteneur Docker, mettez
 * 0.0.0.0 et publiez le port sur 127.0.0.1 de l'hôte.
 */
const ADRESSE = process.env.LXRAY_SERVICE_ADRESSE || '127.0.0.1';

/** Secret partagé avec Spring Boot : sans lui, le service refuse de répondre. */
const JETON = process.env.LXRAY_SERVICE_TOKEN || '';

/** Profondeur de l'audit : quick (rapide), standard ou full (le plus complet). */
const PROFIL = process.env.LXRAY_PROFILE || 'quick';

/** Combien de minutes on garde le dernier audit avant d'en refaire un. */
const DUREE_CACHE_MINUTES = Number(process.env.LXRAY_CACHE_MINUTES || 10);

/** Chemin de la commande lxray, seulement si elle n'est pas dans le PATH. */
const CHEMIN_LXRAY = process.env.LXRAY_BINARY || undefined;

if (!JETON) {
  console.error('Définissez LXRAY_SERVICE_TOKEN : le même secret que dans Spring Boot.');
  process.exit(1);
}

// ----------------------------------------------------------------------------
//  L'audit
// ----------------------------------------------------------------------------

/**
 * Un audit dure de 10 secondes à 2 minutes : on ne le relance pas à chaque
 * visite. Le dernier résultat est gardé en mémoire quelques minutes.
 */
let dernierAudit = null; // { resultat, date }

/** L'audit en cours, partagé : deux visites en même temps = un seul audit. */
let auditEnCours = null;

/**
 * Donne le dernier audit s'il est encore récent, sinon en lance un nouveau.
 * @param {boolean} forcer  true pour refaire l'audit tout de suite
 */
async function obtenirAudit(forcer) {
  const ageMinutes = dernierAudit ? (Date.now() - dernierAudit.date) / 60000 : Infinity;
  if (!forcer && ageMinutes < DUREE_CACHE_MINUTES) {
    return dernierAudit;
  }
  if (!auditEnCours) {
    auditEnCours = lancerAudit()
      .then((resultat) => {
        dernierAudit = { resultat, date: Date.now() };
        return dernierAudit;
      })
      .finally(() => {
        auditEnCours = null;
      });
  }
  return auditEnCours;
}

/**
 * Lance l'audit avec la meilleure source disponible.
 *
 * 1. Si l'administrateur a installé l'audit root automatique (une fois, avec
 *    « npx lxray-setup-root », voir le README), on lit son dernier rapport :
 *    il est complet et la réponse est instantanée.
 * 2. Sinon, LXRAY audite le serveur avec les droits de ce service. Sans root,
 *    le rapport est « partiel » : il dit exactement ce qu'il n'a pas pu lire.
 */
async function lancerAudit() {
  try {
    return await lxray.readLatest({ maxAgeMinutes: 90, formats: ['json', 'html'] });
  } catch (erreur) {
    // Pas d'audit root disponible : on passe à l'audit normal.
  }
  return lxray.audit({ profile: PROFIL, formats: ['json', 'html'], binaryPath: CHEMIN_LXRAY });
}

/**
 * Ce que l'écran Angular affiche : un résumé clair, sans le rapport brut.
 * Les noms des champs sont les mêmes que dans « sante.model.ts » côté Angular.
 */
function resumePourEcran(resultat, date) {
  const resume = resultat.summary;
  return {
    serveur: resume.hostname,
    systeme: resume.os,
    note: resume.score,
    lettre: resume.grade,
    verdict: resume.verdict,
    compteurs: resume.counts,
    partiel: Boolean(resultat.partial),
    // Où tourne le serveur : machine virtuelle, conteneur, cloud, type d'instance...
    plateforme: resume.platform,
    // Agents de supervision et de gestion trouvés sur le serveur
    agents: resume.agents,
    // État global, comme une sonde de supervision : ok, warning ou critical
    etat: lxray.evaluate(resultat, { maxCritical: 0, warnScore: 80 }).status,
    problemes: resume.issues.map((probleme) => ({
      gravite: probleme.severity,
      titre: probleme.title,
      detail: probleme.detail,
      correction: probleme.fix,
    })),
    dateAudit: new Date(date).toISOString(),
  };
}

// ----------------------------------------------------------------------------
//  Le serveur HTTP
// ----------------------------------------------------------------------------

/** Compare le jeton reçu au bon jeton, sans trahir sa longueur ni son contenu. */
function jetonValide(jetonRecu) {
  const attendu = Buffer.from(JETON);
  const recu = Buffer.from(String(jetonRecu || ''));
  return recu.length === attendu.length && crypto.timingSafeEqual(recu, attendu);
}

/** Envoie une réponse JSON. */
function envoyerJson(reponse, statut, contenu) {
  reponse.writeHead(statut, { 'Content-Type': 'application/json; charset=utf-8' });
  reponse.end(JSON.stringify(contenu));
}

const serveur = http.createServer(async (requete, reponse) => {
  // Seul Spring Boot connaît le jeton.
  if (!jetonValide(requete.headers['x-lxray-token'])) {
    return envoyerJson(reponse, 401, { message: 'Jeton absent ou incorrect.' });
  }

  const url = new URL(requete.url, 'http://localhost');
  try {
    if (requete.method === 'GET' && url.pathname === '/sante') {
      const audit = await obtenirAudit(url.searchParams.get('actualiser') === 'oui');
      return envoyerJson(reponse, 200, resumePourEcran(audit.resultat, audit.date));
    }

    if (requete.method === 'GET' && url.pathname === '/rapport') {
      const audit = await obtenirAudit(false);
      reponse.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return reponse.end(audit.resultat.html);
    }

    envoyerJson(reponse, 404, { message: 'Adresse inconnue.' });
  } catch (erreur) {
    console.error('Audit impossible :', erreur.message);
    envoyerJson(reponse, 500, { message: `Audit impossible : ${erreur.message}` });
  }
});

serveur.listen(PORT, ADRESSE, () => {
  console.log(`Service LXRAY prêt sur http://${ADRESSE}:${PORT} (profil ${PROFIL})`);
});
