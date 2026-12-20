# LXRAY Starter : Spring Boot + Angular

Un projet complet, déjà codé, qui affiche la santé d'un serveur Linux dans une application
**Spring Boot + Angular**. L'audit est fait par [LXRAY](https://eljouan.com/upstream/lxray/),
à travers son paquet npm officiel [`@ejouan/lxray`](https://www.npmjs.com/package/@ejouan/lxray).

Par **El Mehdi Jouan**, Senior System Administrator · [eljouan.com](https://eljouan.com)

*English version: [README.en.md](README.en.md)*

![Page « Santé du serveur » : la note, la lettre, les compteurs et les problèmes à corriger](docs/sante-serveur.png)

## Sommaire

1. [Ce que fait le projet](#ce-que-fait-le-projet)
2. [Comment c'est construit](#comment-cest-construit)
3. [L'arborescence expliquée](#larborescence-expliquée)
4. [Ce qu'il faut installer](#ce-quil-faut-installer)
5. [Installation pas à pas](#installation-pas-à-pas)
6. [Suivre une demande dans le code](#suivre-une-demande-dans-le-code)
7. [Réglages](#réglages)
8. [Un audit complet, sans donner root à l'application](#un-audit-complet-sans-donner-root-à-lapplication)
9. [En cas de problème](#en-cas-de-problème)
10. [Brancher LXRAY dans votre propre projet](#brancher-lxray-dans-votre-propre-projet)
11. [Avant la production](#avant-la-production)
12. [Licence et auteur](#licence-et-auteur)

## Ce que fait le projet

- **Page « Santé du serveur »** : la note LXRAY sur 100, la lettre (A à F), où tourne le serveur
  (machine physique, machine virtuelle, cloud et type d'instance), et la liste des problèmes à
  corriger, chacun avec sa correction.
- **Bouton « Rapport complet »** : le rapport d'audit HTML de LXRAY, dans un nouvel onglet.
- **Bouton « Refaire l'audit »** : relance un audit tout de suite.
- **Page « Historique »** : chaque audit est gardé dans MySQL, pour voir si la santé du serveur
  s'améliore ou se dégrade.

![Page « Historique » : les audits gardés dans MySQL](docs/historique.png)

Le bouton « Rapport complet » ouvre le rapport de LXRAY :

![Le rapport d'audit complet de LXRAY](docs/rapport.png)

Les captures viennent d'une machine virtuelle de test, « demo-server ».

## Comment c'est construit

```
 Navigateur                Votre machine Linux
 ┌──────────┐   HTTP    ┌──────────────┐   HTTP (127.0.0.1)   ┌───────────────┐
 │ Angular  │ ───────▶  │ Spring Boot  │ ──────────────────▶  │ lxray-service │ ──▶ LXRAY
 │  :4200   │           │    :8080     │   + jeton secret     │ (Node.js)     │
 └──────────┘           └──────┬───────┘                      │ :4100         │
                               │                              └───────────────┘
                               ▼
                          MySQL (historique)
```

Trois programmes, chacun dans son dossier :

1. **`lxray-service/`** : un petit programme Node.js, en un seul fichier (`serveur.js`). Il utilise
   `@ejouan/lxray` pour lancer l'audit. Il n'écoute que sur `127.0.0.1` et exige un jeton secret :
   seul Spring Boot peut l'appeler.
2. **`backend/`** : l'API Spring Boot. Elle relaie le service LXRAY vers Angular et garde
   l'historique dans MySQL (table `audits`).
3. **`frontend/`** : l'écran Angular, deux pages.

Pourquoi un service Node.js entre Spring Boot et LXRAY ? Parce que le paquet officiel
`@ejouan/lxray` est un paquet npm : il sait lancer LXRAY, lire son rapport et en tirer un résumé
propre. Spring Boot n'a plus qu'à appeler une adresse HTTP.

Pourquoi passer par Spring Boot ? Angular ne parle qu'à une seule API, et le service LXRAY
reste invisible depuis le réseau.

## L'arborescence expliquée

```
lxray-starter-spring-angular/
├── README.md                     ce guide, en français
├── README.en.md                  le même guide, en anglais
├── LICENSE                       licence MIT du starter pack
├── .gitattributes                mêmes fins de ligne sur tous les systèmes
├── .gitignore                    ce que Git ne garde pas (node_modules, target, dist...)
├── docs/                         les captures d'écran de ce guide
│
├── base-de-donnees/
│   └── 01-creer-base.sql         crée la base MySQL et son utilisateur
│
├── lxray-service/                1. LE SERVICE LXRAY (Node.js) : il fait auditer le serveur
│   ├── serveur.js                tout le service, en un seul fichier commenté
│   ├── package.json              une seule dépendance : @ejouan/lxray
│   └── package-lock.json         les versions exactes installées par npm
│
├── backend/                      2. L'API SPRING BOOT (Java 17)
│   ├── pom.xml                   les dépendances Maven : web, JPA, MySQL
│   ├── mvnw, mvnw.cmd, .mvn/     Maven fourni avec le projet : rien à installer
│   └── src/main/
│       ├── resources/
│       │   └── application.properties    port, base MySQL, adresse et jeton du service LXRAY
│       └── java/com/eljouan/starter/
│           ├── LxrayStarterApplication.java     le point de départ (main)
│           ├── serveur/                         LA SANTÉ DU SERVEUR
│           │   ├── SanteServeurController.java  les routes /api/serveur/...
│           │   ├── ServiceLxray.java            le seul endroit qui appelle le service LXRAY
│           │   ├── SanteServeur.java            la forme de la réponse (record Java)
│           │   └── ServiceLxrayIndisponibleException.java
│           ├── audit/                           L'HISTORIQUE DANS MYSQL
│           │   ├── Audit.java                   une ligne de la table « audits »
│           │   ├── AuditRepository.java         les requêtes, écrites par Spring Data
│           │   └── HistoriqueAudits.java        enregistre un audit, liste les 30 derniers
│           └── config/
│               ├── CorsConfig.java              autorise Angular (port 4200) à appeler l'API
│               └── GestionnaireErreurs.java     transforme une panne en message clair (503)
│
└── frontend/                     3. L'ÉCRAN ANGULAR
    ├── package.json              les dépendances et les commandes (npm start, npm run build)
    ├── angular.json, tsconfig*.json             les réglages d'Angular et de TypeScript
    ├── public/favicon.svg        l'icône de l'onglet
    └── src/
        ├── index.html            la page unique de l'application
        ├── main.ts               démarre Angular
        ├── styles.css            les couleurs et les blocs communs (fond noir, comme le rapport LXRAY)
        └── app/
            ├── app.ts, app.html, app.css        le cadre : en-tête, menu, signature, pied de page
            ├── app.config.ts                    active le routeur et les appels HTTP
            ├── app.routes.ts                    quelle adresse affiche quelle page
            └── serveur/
                ├── sante.model.ts               la forme des données reçues de l'API
                ├── sante.service.ts             les appels HTTP vers Spring Boot
                ├── sante-serveur/               la page « Santé du serveur » (.ts, .html, .css)
                └── historique/                  la page « Historique » (.ts, .html, .css)
```

À retenir : **trois dossiers, trois programmes**. `lxray-service` fait l'audit, `backend` le sert
et le garde, `frontend` l'affiche.

Le code est écrit et commenté en français, avec des noms simples : `sante`, `historique`, `jeton`,
`serveur`, `rapport`. Chaque fichier commence par une ligne qui dit à quoi il sert.

## Ce qu'il faut installer

LXRAY audite Linux : tout le projet s'installe donc sur **une machine Linux**. Cela peut être
votre poste sous Linux, une machine virtuelle, un serveur, ou WSL sous Windows (dans ce cas,
suivez tout le guide dans le terminal WSL).

| Outil | Version | Pour quoi | Vérifier |
|---|---|---|---|
| Git | récente | récupérer le projet | `git --version` |
| Java (JDK) | 17 ou plus | Spring Boot. Maven est fourni (`mvnw`) | `java -version` |
| Node.js | 24 LTS à partir de 24.15 (ou 22 LTS à partir de 22.22.3) | Angular 22 et le service LXRAY | `node -v` |
| MySQL | 8 | l'historique des audits | `mysql --version` |
| LXRAY | 1.4 ou plus | l'audit | `lxray version` |

Exemple complet sur Ubuntu 24.04, le système sur lequel ce guide a été joué en entier :

```bash
sudo apt update
sudo apt install -y git curl openjdk-17-jdk-headless mysql-server

# Node.js 24, depuis le dépôt NodeSource
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
```

Sur RHEL, Oracle Linux, AlmaLinux ou Rocky : `sudo dnf install -y git java-17-openjdk-devel mysql-server`,
puis `sudo systemctl enable --now mysqld`. Pour Node.js, suivez la
[page de téléchargement officielle](https://nodejs.org/fr/download).

Ce guide a été joué de bout en bout sur Ubuntu 24.04. Il ne l'a pas encore été sur les autres
systèmes : sur la famille RHEL, les noms de paquets ci-dessus sont à vérifier ; sur Debian, le
dépôt d'origine fournit MariaDB à la place de MySQL ; sous Windows, WSL n'a pas été essayé.

LXRAY s'installe à l'étape 2 ci-dessous.

## Installation pas à pas

Il faut trois terminaux, qui restent ouverts : un pour le service LXRAY, un pour Spring Boot,
un pour Angular.

### Étape 1 : récupérer le projet

```bash
git clone https://github.com/eljouan/lxray-starter-spring-angular.git
cd lxray-starter-spring-angular
```

### Étape 2 : installer LXRAY

```bash
# Debian, Ubuntu
sudo install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://eljouan.com/upstream/packages/jouan.gpg | sudo tee /etc/apt/keyrings/jouan.gpg >/dev/null
curl -fsSL https://eljouan.com/upstream/packages/jouan.sources | sudo tee /etc/apt/sources.list.d/jouan.sources >/dev/null
sudo apt update && sudo apt install -y lxray
```

```bash
# RHEL, Oracle Linux, AlmaLinux, Rocky, Fedora
sudo curl -fsSL -o /etc/yum.repos.d/jouan.repo https://eljouan.com/upstream/packages/jouan.repo
sudo dnf install -y lxray
```

Vérifiez : `lxray version` répond `lxray 1.4.0` ou plus.

### Étape 3 : créer la base MySQL

Le script crée la base `lxray_starter` et son utilisateur `lxray_app` :

```bash
sudo mysql < base-de-donnees/01-creer-base.sql
```

Le mot de passe de `lxray_app` est écrit dans le script : `ChangezMoi_2026!`. Pour un essai,
gardez-le. Sinon, changez-le dans le script avant de le lancer.

### Étape 4 : choisir un secret

Le service LXRAY ne répond qu'à celui qui connaît ce secret. Choisissez une longue suite de
caractères. Vous la donnerez à deux terminaux : celui du service LXRAY et celui de Spring Boot.

### Étape 5 : lancer le service LXRAY (terminal 1)

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"
cd lxray-service
npm install
npm start
```

Il répond : `Service LXRAY prêt sur http://127.0.0.1:4100 (profil quick)`.

### Étape 6 : lancer l'API Spring Boot (terminal 2)

À la racine du projet. Redonnez le même secret, puis le mot de passe de la base :

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"
export DB_PASSWORD="ChangezMoi_2026!"
cd backend
./mvnw spring-boot:run
```

Au premier lancement, Maven se télécharge avec les bibliothèques du projet : comptez quelques
minutes. L'API est prête quand la ligne `Started LxrayStarterApplication` s'affiche.

Vérifiez depuis le troisième terminal, avant d'y lancer Angular :

```bash
curl http://localhost:8080/api/serveur/sante
```

La réponse est un texte JSON qui commence par `{"serveur":"...`. Le premier appel lance un audit :
comptez de 10 à 40 secondes avec le profil par défaut.

### Étape 7 : lancer l'écran Angular (terminal 3)

```bash
cd frontend
npm install
npm start
```

### Étape 8 : ouvrir la page

- **Votre machine Linux a un navigateur** (ou vous êtes dans WSL sous Windows) : ouvrez
  **http://localhost:4200**.
- **C'est un serveur sans écran** : depuis votre poste, ouvrez un tunnel SSH, puis la même adresse
  dans votre navigateur.

  ```bash
  ssh -L 4200:localhost:4200 -L 8080:localhost:8080 utilisateur@adresse-du-serveur
  ```

  Le tunnel fait arriver les ports 4200 (Angular) et 8080 (Spring Boot) du serveur sur votre poste.
  Rien n'est ouvert sur Internet.

### Étape 9 : vérifier que tout marche

- La page « Santé du serveur » affiche une note sur 100, une lettre et la liste « À corriger ».
- Le bouton « Rapport complet » ouvre le rapport LXRAY dans un nouvel onglet.
- Le bouton « Refaire l'audit » relance un audit, puis la page « Historique » compte une ligne
  de plus.

Pour tout arrêter : `Ctrl + C` dans chacun des trois terminaux.

## Suivre une demande dans le code

Quand vous ouvrez la page « Santé du serveur », voici le chemin, fichier par fichier :

1. `frontend/src/app/serveur/sante-serveur/sante-serveur.ts` : la page demande les données à
   `SanteService`.
2. `frontend/src/app/serveur/sante.service.ts` : appel `GET http://localhost:8080/api/serveur/sante`.
3. `backend/.../serveur/SanteServeurController.java` : reçoit l'appel, demande la santé à
   `ServiceLxray`, puis fait enregistrer l'audit par `HistoriqueAudits`.
4. `backend/.../serveur/ServiceLxray.java` : appel `GET http://127.0.0.1:4100/sante`, avec le
   jeton dans l'en-tête `X-Lxray-Token`.
5. `lxray-service/serveur.js` : vérifie le jeton, lit le dernier audit root s'il existe
   (`lxray.readLatest()`), sinon lance un audit (`lxray.audit()`), garde le résultat dix minutes,
   et renvoie un résumé.
6. Le résumé remonte : Spring Boot l'enregistre dans MySQL (`audit/Audit.java`) et le renvoie à
   Angular, qui l'affiche (`sante-serveur.html`).

Les routes de l'API :

| Route | Réponse |
|---|---|
| `GET /api/serveur/sante` | le résumé du dernier audit, en JSON |
| `GET /api/serveur/sante?actualiser=oui` | refait l'audit tout de suite |
| `GET /api/serveur/historique` | les 30 derniers audits gardés dans MySQL |
| `GET /api/serveur/rapport` | le rapport complet de LXRAY, en HTML |

## Réglages

Tout se règle par des variables d'environnement, sans toucher au code.

| Variable | Valeur par défaut | Rôle |
|---|---|---|
| `LXRAY_SERVICE_TOKEN` | (obligatoire) | secret partagé entre Spring Boot et le service LXRAY |
| `DB_PASSWORD` | (obligatoire pour Spring Boot) | mot de passe MySQL de `lxray_app` |
| `DB_PORT` | `3306` | port de MySQL, s'il n'écoute pas sur 3306 |
| `LXRAY_PROFILE` | `quick` | profondeur de l'audit : `quick`, `standard` ou `full` |
| `LXRAY_CACHE_MINUTES` | `10` | durée pendant laquelle le service garde le dernier audit |
| `LXRAY_SERVICE_PORT` | `4100` | port du service LXRAY |
| `LXRAY_BINARY` | (aucune) | chemin de `lxray`, s'il n'est pas dans le PATH |

## Un audit complet, sans donner root à l'application

Sans root, LXRAY fait un audit **partiel** et dit exactement ce qu'il n'a pas pu lire.
Pour un audit complet, l'administrateur installe une fois l'audit root automatique :

```bash
npx -p @ejouan/lxray lxray-setup-root <compte-de-l-application>
```

La commande **affiche** les commandes à lancer en root, elle ne lance rien. Ensuite, le service
LXRAY lit tout seul le dernier rapport complet : la réponse est instantanée, et l'application n'a
jamais root.

## En cas de problème

| Ce que vous voyez | Cause | Solution |
|---|---|---|
| « Définissez la variable LXRAY_SERVICE_TOKEN » dans la page | le secret manque dans le terminal de Spring Boot | refaites le `export` de l'étape 6, puis relancez Spring Boot |
| « Le service LXRAY a répondu 401 » | le secret n'est pas le même des deux côtés | donnez la même valeur au service LXRAY et à Spring Boot |
| « Le service LXRAY ne répond pas » | le service n'est pas lancé | `npm start` dans `lxray-service` (étape 5) |
| « Impossible de joindre l'API Spring Boot » | Spring Boot est arrêté, ou le port 8080 est pris | relancez l'étape 6 et lisez le message d'erreur du terminal |
| `Access denied for user 'lxray_app'` | `DB_PASSWORD` n'est pas le mot de passe de la base | donnez le mot de passe écrit dans `01-creer-base.sql` |
| `Communications link failure` | MySQL est arrêté | `sudo systemctl start mysql` (`mysqld` sur RHEL) |
| `LXRAY is not installed on this machine` | LXRAY n'est pas installé | refaites l'étape 2 |
| `./mvnw: Permission denied` | le droit d'exécution a été perdu (archive ZIP) | `chmod +x mvnw`, ou `sh mvnw spring-boot:run` |
| `npm start` refuse la version de Node.js | Angular 22 demande Node.js 24 LTS à partir de 24.15 (ou 22 LTS à partir de 22.22.3) | installez la version 24 LTS la plus récente |
| La page reste vide depuis un autre poste | Angular et l'API n'écoutent que sur la machine | utilisez le tunnel SSH de l'étape 8 |
| La mention « audit partiel » | LXRAY n'a pas les droits root | c'est normal ; voir le chapitre précédent |

## Brancher LXRAY dans votre propre projet

Vous avez déjà une application Spring Boot + Angular ? Reprenez trois morceaux :

1. **Le dossier `lxray-service/`** tel quel. Il ne dépend pas du reste.
2. **Côté Spring Boot** : le paquet `serveur/` (quatre fichiers) et les deux lignes
   `lxray.service.*` de `application.properties`. Le paquet `audit/` est facultatif : il ne sert
   qu'à l'historique.
3. **Côté Angular** : le dossier `app/serveur/`, et deux routes dans `app.routes.ts`.

## Avant la production

- Protégez `/api/serveur` (Spring Security, par exemple) : la santé d'un serveur est une
  information sensible.
- Gardez le service LXRAY sur `127.0.0.1`, derrière Spring Boot.
- Changez le mot de passe de la base et le secret, et ne les écrivez jamais dans le code.
- Construisez Angular (`npm run build`) et servez-le avec nginx ou Spring Boot. Adaptez alors
  l'adresse de l'API dans `sante.service.ts` et l'origine autorisée dans `CorsConfig.java`.

## Licence et auteur

Code du starter pack : licence MIT (fichier `LICENSE`). LXRAY et `@ejouan/lxray` ont leur propre
licence d'utilisation gratuite.

Conçu et écrit par **El Mehdi Jouan**, Senior System Administrator.

- Site : https://eljouan.com
- LXRAY : https://eljouan.com/upstream/lxray/
- Paquet npm : https://www.npmjs.com/package/@ejouan/lxray
- Contact : ej@eljouan.com
