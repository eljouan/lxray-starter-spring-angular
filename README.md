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
  (machine physique, machine virtuelle, conteneur, cloud et type d'instance), et la liste des
  problèmes à corriger, chacun avec sa correction.
- **Bouton « Rapport complet »** : le rapport d'audit HTML de LXRAY, dans un nouvel onglet.
- **Bouton « Refaire l'audit »** : relance un audit tout de suite.
- **Page « Historique »** : chaque audit est gardé dans MySQL, pour voir si la santé du serveur
  s'améliore ou se dégrade.

![Page « Historique » : les audits gardés dans MySQL](docs/historique.png)

## Comment c'est construit

```
 Navigateur                Votre serveur Linux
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
├── docker-compose.yml            la base MySQL, et le service LXRAY en conteneur (profil « essai »)
├── .gitattributes                mêmes fins de ligne sous Windows, macOS et Linux
├── .gitignore                    ce que Git ne garde pas (node_modules, target, dist...)
├── docs/                         les captures d'écran de ce guide
│
├── base-de-donnees/
│   └── 01-creer-base.sql         crée la base et son utilisateur, quand on n'utilise pas Docker
│
├── lxray-service/                1. LE SERVICE LXRAY (Node.js) : il fait auditer le serveur
│   ├── serveur.js                tout le service, en un seul fichier commenté
│   ├── package.json              une seule dépendance : @ejouan/lxray
│   ├── package-lock.json         les versions exactes installées par npm
│   ├── Dockerfile                le même service dans un conteneur, LXRAY compris
│   └── .dockerignore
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

Le code est écrit et commenté en français, avec des noms simples : `sante`, `historique`, `jeton`,
`serveur`, `rapport`. Chaque fichier commence par une ligne qui dit à quoi il sert.

## Ce qu'il faut installer

| Outil | Version | Pour quoi | Vérifier |
|---|---|---|---|
| Git | récente | récupérer le projet | `git --version` |
| Java (JDK) | 17 ou plus | Spring Boot. Maven est fourni (`mvnw`) | `java -version` |
| Node.js | 24 LTS (ou 22.22.3 et plus) | Angular 22 et le service LXRAY | `node -v` |
| Docker | récente | la base MySQL, et l'essai sur un poste | `docker compose version` |
| LXRAY | 1.4 ou plus | l'audit, sur un vrai serveur Linux | `lxray version` |

Deux remarques :

- **LXRAY tourne sur Linux** (Debian, Ubuntu, RHEL, Oracle Linux, AlmaLinux, Rocky, Fedora,
  openSUSE...). Sur un poste Windows ou macOS, prenez le chemin A ci-dessous : le service LXRAY
  tourne dans un conteneur Docker, vous n'avez pas à installer LXRAY.
- **Sans Docker**, il faut un MySQL 8 installé : le script `base-de-donnees/01-creer-base.sql`
  crée la base.

## Installation pas à pas

Comptez dix minutes. Il faut trois terminaux, qui restent ouverts : un pour le service LXRAY
(chemin B seulement), un pour Spring Boot, un pour Angular.

### Étape 1 : récupérer le projet

```bash
git clone https://github.com/eljouan/lxray-starter-spring-angular.git
cd lxray-starter-spring-angular
```

Sous Windows, clonez dans un dossier au nom simple, par exemple `C:\projets` : `mvnw.cmd`
n'aime pas les parenthèses ni les caractères spéciaux dans le chemin.

### Étape 2 : choisir un secret

Le service LXRAY ne répond qu'à celui qui connaît ce secret. Choisissez une longue suite de
caractères et donnez **la même** à chaque terminal :

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"     # Linux, macOS
```

```powershell
$env:LXRAY_SERVICE_TOKEN = "remplacez-moi-par-un-long-secret"     # Windows PowerShell
```

### Étape 3 : la base MySQL et le service LXRAY

Choisissez **un** des deux chemins.

#### Chemin A : essayer sur son poste (Windows, macOS ou Linux), avec Docker

Une seule commande lance la base MySQL et le service LXRAY, chacun dans un conteneur :

```bash
docker compose --profile essai up -d --build
```

La première fois, Docker télécharge MySQL et construit l'image du service (deux à trois minutes).
Vérifiez :

```bash
docker compose --profile essai ps        # deux conteneurs « running »
docker compose logs lxray                # « Service LXRAY prêt sur http://0.0.0.0:4100 »
```

Dans ce mode, LXRAY audite **le conteneur**, pas votre poste : c'est fait pour voir le projet
fonctionner. Le serveur affiché s'appelle `demo-server`.

#### Chemin B : sur un vrai serveur Linux

1. Installez LXRAY sur le serveur :

   ```bash
   # Debian, Ubuntu
   sudo install -d -m 0755 /etc/apt/keyrings
   curl -fsSL https://eljouan.com/upstream/packages/jouan.gpg | sudo tee /etc/apt/keyrings/jouan.gpg >/dev/null
   curl -fsSL https://eljouan.com/upstream/packages/jouan.sources | sudo tee /etc/apt/sources.list.d/jouan.sources >/dev/null
   sudo apt update && sudo apt install lxray
   ```

   ```bash
   # RHEL, Oracle Linux, AlmaLinux, Rocky, Fedora
   sudo curl -fsSL -o /etc/yum.repos.d/jouan.repo https://eljouan.com/upstream/packages/jouan.repo
   sudo dnf install lxray
   ```

   `lxray version` doit répondre `lxray 1.4.0` ou plus.

2. Créez la base MySQL, avec Docker :

   ```bash
   docker compose up -d
   ```

   ou sans Docker, connecté en root à votre MySQL :

   ```bash
   sudo mysql < base-de-donnees/01-creer-base.sql
   ```

3. Lancez le service LXRAY, dans un terminal qui reste ouvert :

   ```bash
   cd lxray-service
   npm install
   npm start
   ```

   Il répond : `Service LXRAY prêt sur http://127.0.0.1:4100 (profil quick)`.

### Étape 4 : l'API Spring Boot

Dans un nouveau terminal, à la racine du projet. Redonnez le secret de l'étape 2, puis le mot de
passe de la base (`ChangezMoi_2026!` tant que vous ne l'avez pas changé) :

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"
export DB_PASSWORD="ChangezMoi_2026!"
cd backend
./mvnw spring-boot:run
```

```powershell
$env:LXRAY_SERVICE_TOKEN = "remplacez-moi-par-un-long-secret"
$env:DB_PASSWORD = "ChangezMoi_2026!"
cd backend
.\mvnw.cmd spring-boot:run
```

Au premier lancement, Maven se télécharge avec les bibliothèques du projet : comptez quelques
minutes. L'API est prête quand la ligne `Started LxrayStarterApplication` s'affiche.

Vérifiez dans un autre terminal :

```bash
curl http://localhost:8080/api/serveur/sante
```

La réponse est un texte JSON qui commence par `{"serveur":"...`. Le premier appel lance un audit :
il prend de 10 secondes à 2 minutes.

### Étape 5 : l'écran Angular

Dans un troisième terminal :

```bash
cd frontend
npm install
npm start
```

Ouvrez **http://localhost:4200**.

### Étape 6 : vérifier que tout marche

- La page « Santé du serveur » affiche une note sur 100, une lettre et la liste « À corriger ».
- Le bouton « Rapport complet » ouvre le rapport LXRAY dans un nouvel onglet.
- Le bouton « Refaire l'audit » relance un audit, puis la page « Historique » compte une ligne
  de plus.

### Pour tout arrêter

`Ctrl + C` dans chaque terminal, puis :

```bash
docker compose --profile essai down      # les conteneurs s'arrêtent, l'historique est gardé
```

## Suivre une demande dans le code

Quand vous ouvrez la page « Santé du serveur », voici le chemin, fichier par fichier :

1. `frontend/src/app/serveur/sante-serveur/sante-serveur.ts` : la page demande les données à
   `SanteService`.
2. `frontend/src/app/serveur/sante.service.ts` : appel `GET http://localhost:8080/api/serveur/sante`.
3. `backend/.../serveur/SanteServeurController.java` : reçoit l'appel, demande la santé à
   `ServiceLxray`, puis fait enregistrer l'audit par `HistoriqueAudits`.
4. `backend/.../serveur/ServiceLxray.java` : appel `GET http://127.0.0.1:4100/sante`, avec le
   jeton dans l'en-tête `X-Lxray-Token`.
5. `lxray-service/serveur.js` : vérifie le jeton, lance `lxray.audit()` du paquet `@ejouan/lxray`,
   garde le résultat dix minutes, et renvoie un résumé.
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
| `DB_PORT` | `3306` | port MySQL, si 3306 est déjà pris |
| `LXRAY_PROFILE` | `quick` | profondeur de l'audit : `quick`, `standard` ou `full` |
| `LXRAY_CACHE_MINUTES` | `10` | durée pendant laquelle le service garde le dernier audit |
| `LXRAY_SERVICE_PORT` | `4100` | port du service LXRAY |
| `LXRAY_SERVICE_ADRESSE` | `127.0.0.1` | adresse d'écoute du service lancé avec `npm start` |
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
| « Définissez la variable LXRAY_SERVICE_TOKEN » dans la page | le secret manque dans le terminal de Spring Boot | refaites l'étape 2 dans ce terminal, puis relancez Spring Boot |
| « Le service LXRAY a répondu 401 » | le secret n'est pas le même des deux côtés | donnez la même valeur au service LXRAY et à Spring Boot |
| « Le service LXRAY ne répond pas » | le service n'est pas lancé | chemin A : `docker compose --profile essai ps` ; chemin B : `npm start` dans `lxray-service` |
| « Impossible de joindre l'API Spring Boot » | Spring Boot est arrêté, ou le port 8080 est pris | relancez l'étape 4 et lisez le message d'erreur du terminal |
| `Access denied for user 'lxray_app'` | `DB_PASSWORD` n'est pas le mot de passe de la base | donnez le bon mot de passe ; avec Docker, il est fixé à la première création de la base |
| `port is already allocated` ou `Bind for 127.0.0.1:3306 failed` | un MySQL utilise déjà le port 3306 | `DB_PORT=3307 docker compose --profile essai up -d`, puis `DB_PORT=3307` aussi pour Spring Boot |
| `mvnw.cmd` s'arrête tout de suite sous Windows | parenthèses ou caractères spéciaux dans le chemin du projet | clonez le projet dans un dossier simple, par exemple `C:\projets` |
| `./mvnw: Permission denied` | le droit d'exécution a été perdu (archive ZIP) | `chmod +x mvnw`, ou `sh mvnw spring-boot:run` |
| `npm start` refuse la version de Node.js | Angular 22 demande Node.js 22.22.3 ou plus | installez Node.js 24 LTS |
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
