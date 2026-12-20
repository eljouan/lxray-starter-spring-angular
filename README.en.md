# LXRAY Starter: Spring Boot + Angular

A complete project, already coded, that shows the health of a Linux server in a
**Spring Boot + Angular** application. The audit is done by [LXRAY](https://eljouan.com/upstream/en/lxray/),
through its official npm package [`@ejouan/lxray`](https://www.npmjs.com/package/@ejouan/lxray).
The code, its comments and the application's interface are in French: `sante` means health,
`historique` history, `jeton` token, `serveur` server and `rapport` report.

By **El Mehdi Jouan**, Senior System Administrator · [eljouan.com](https://eljouan.com)

*Version française : [README.md](README.md)*

![The "Santé du serveur" (server health) page: score, letter grade, counters and issues to fix](docs/sante-serveur.png)

## Contents

1. [What the project does](#what-the-project-does)
2. [How it is built](#how-it-is-built)
3. [The file tree, explained](#the-file-tree-explained)
4. [What you need to install](#what-you-need-to-install)
5. [Step-by-step installation](#step-by-step-installation)
6. [Following a request through the code](#following-a-request-through-the-code)
7. [Settings](#settings)
8. [A complete audit, without giving root to the application](#a-complete-audit-without-giving-root-to-the-application)
9. [Troubleshooting](#troubleshooting)
10. [Adding LXRAY to your own project](#adding-lxray-to-your-own-project)
11. [Before production](#before-production)
12. [License and author](#license-and-author)

## What the project does

- **"Santé du serveur" page** (Server health): the LXRAY score out of 100, the letter grade (A to F),
  where the server runs (physical machine, virtual machine, cloud and instance type), and the list
  of issues to fix, each with its fix.
- **"Rapport complet" button** (Full report): the LXRAY HTML audit report, in a new tab.
- **"Refaire l'audit" button** (Run the audit again): starts a new audit right away.
- **"Historique" page** (History): every audit is kept in MySQL, so you can see whether the
  server's health is improving or getting worse.

![The "Historique" (history) page: the audits kept in MySQL](docs/historique.png)

The "Rapport complet" (full report) button opens the LXRAY report:

![The full LXRAY audit report](docs/rapport.png)

The screenshots come from a test virtual machine, "demo-server".

## How it is built

```
 Browser                   Your Linux machine
 ┌──────────┐   HTTP    ┌──────────────┐   HTTP (127.0.0.1)   ┌───────────────┐
 │ Angular  │ ───────▶  │ Spring Boot  │ ──────────────────▶  │ lxray-service │ ──▶ LXRAY
 │  :4200   │           │    :8080     │   + secret token     │ (Node.js)     │
 └──────────┘           └──────┬───────┘                      │ :4100         │
                               │                              └───────────────┘
                               ▼
                          MySQL (history)
```

Three programs, each in its own folder:

1. **`lxray-service/`**: a small Node.js program in a single file (`serveur.js`). It uses
   `@ejouan/lxray` to run the audit. It listens only on `127.0.0.1` and requires a secret token:
   only Spring Boot can call it.
2. **`backend/`**: the Spring Boot API. It relays the LXRAY service to Angular and keeps the
   history in MySQL (`audits` table).
3. **`frontend/`**: the Angular front end, two pages.

Why a Node.js service between Spring Boot and LXRAY? Because the official package,
`@ejouan/lxray`, is an npm package: it knows how to run LXRAY, read its report and turn it into a
clean summary. All Spring Boot has to do is call an HTTP address.

Why go through Spring Boot? Angular talks to a single API, and the LXRAY service stays
invisible from the network.

## The file tree, explained

```
lxray-starter-spring-angular/
├── README.md                     the same guide, in French
├── README.en.md                  this guide, in English
├── LICENSE                       MIT license of the starter pack
├── .gitattributes                same line endings on every system
├── .gitignore                    what Git does not keep (node_modules, target, dist...)
├── docs/                         the screenshots of this guide
│
├── base-de-donnees/
│   └── 01-creer-base.sql         creates the MySQL database and its user
│
├── lxray-service/                1. THE LXRAY SERVICE (Node.js): it has LXRAY audit the server
│   ├── serveur.js                the whole service, in a single commented file
│   ├── package.json              a single dependency: @ejouan/lxray
│   └── package-lock.json         the exact versions installed by npm
│
├── backend/                      2. THE SPRING BOOT API (Java 17)
│   ├── pom.xml                   the Maven dependencies: web, JPA, MySQL
│   ├── mvnw, mvnw.cmd, .mvn/     Maven ships with the project: nothing to install
│   └── src/main/
│       ├── resources/
│       │   └── application.properties    port, MySQL database, address and token of the LXRAY service
│       └── java/com/eljouan/starter/
│           ├── LxrayStarterApplication.java     the entry point (main)
│           ├── serveur/                         SERVER HEALTH
│           │   ├── SanteServeurController.java  the /api/serveur/... routes
│           │   ├── ServiceLxray.java            the only place that calls the LXRAY service
│           │   ├── SanteServeur.java            the shape of the response (Java record)
│           │   └── ServiceLxrayIndisponibleException.java
│           ├── audit/                           THE HISTORY IN MYSQL
│           │   ├── Audit.java                   one row of the "audits" table
│           │   ├── AuditRepository.java         the queries, written by Spring Data
│           │   └── HistoriqueAudits.java        saves an audit, lists the last 30
│           └── config/
│               ├── CorsConfig.java              allows Angular (port 4200) to call the API
│               └── GestionnaireErreurs.java     turns a failure into a clear message (503)
│
└── frontend/                     3. THE ANGULAR FRONT END
    ├── package.json              the dependencies and the commands (npm start, npm run build)
    ├── angular.json, tsconfig*.json             the Angular and TypeScript settings
    ├── public/favicon.svg        the tab icon
    └── src/
        ├── index.html            the single page of the application
        ├── main.ts               starts Angular
        ├── styles.css            the shared colors and blocks (black background, like the LXRAY report)
        └── app/
            ├── app.ts, app.html, app.css        the layout: header, menu, signature, footer
            ├── app.config.ts                    enables the router and HTTP calls
            ├── app.routes.ts                    which address shows which page
            └── serveur/
                ├── sante.model.ts               the shape of the data received from the API
                ├── sante.service.ts             the HTTP calls to Spring Boot
                ├── sante-serveur/               the "Santé du serveur" page (.ts, .html, .css)
                └── historique/                  the "Historique" page (.ts, .html, .css)
```

The point to remember: **three folders, three programs**. `lxray-service` runs the audit,
`backend` serves it and keeps it, `frontend` displays it.

The code is written and commented in French, with simple names: `sante`, `historique`, `jeton`,
`serveur`, `rapport`. Every file starts with a line that says what it is for.

## What you need to install

LXRAY audits Linux, so the whole project is installed on **a Linux machine**. It can be your
Linux workstation, a virtual machine, a server, or WSL on Windows (in that case, follow the whole
guide in the WSL terminal).

| Tool | Version | What for | Check |
|---|---|---|---|
| Git | recent | getting the project | `git --version` |
| Java (JDK) | 17 or later | Spring Boot. Maven is included (`mvnw`) | `java -version` |
| Node.js | 24 LTS from 24.15 (or 22 LTS from 22.22.3) | Angular 22 and the LXRAY service | `node -v` |
| MySQL | 8 | the audit history | `mysql --version` |
| LXRAY | 1.4 or later | the audit | `lxray version` |

Complete example on Ubuntu 24.04, the system on which this whole guide was run:

```bash
sudo apt update
sudo apt install -y git curl openjdk-17-jdk-headless mysql-server

# Node.js 24, depuis le dépôt NodeSource
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
```

On RHEL, Oracle Linux, AlmaLinux or Rocky: `sudo dnf install -y git java-17-openjdk-devel mysql-server`,
then `sudo systemctl enable --now mysqld`. For Node.js, follow the
[official download page](https://nodejs.org/en/download).

This guide was run end to end on Ubuntu 24.04. It has not yet been run on the other systems: on
the RHEL family, check the package names above; on Debian, the stock repository ships MariaDB
instead of MySQL; on Windows, WSL has not been tried.

LXRAY is installed in step 2 below.

## Step-by-step installation

You need three terminals that stay open: one for the LXRAY service, one for Spring Boot,
one for Angular.

### Step 1: get the project

```bash
git clone https://github.com/eljouan/lxray-starter-spring-angular.git
cd lxray-starter-spring-angular
```

### Step 2: install LXRAY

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

Check: `lxray version` prints `lxray 1.4.0` or later.

### Step 3: create the MySQL database

The script creates the `lxray_starter` database and its user `lxray_app`:

```bash
sudo mysql < base-de-donnees/01-creer-base.sql
```

The password for `lxray_app` is written in the script: `ChangezMoi_2026!`. For a trial run,
keep it. Otherwise, change it in the script before you run it.

### Step 4: choose a secret

The LXRAY service only answers a caller that knows this secret. Choose a long string of
characters. You will give it to two terminals: the one for the LXRAY service and the one for
Spring Boot.

### Step 5: start the LXRAY service (terminal 1)

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"
cd lxray-service
npm install
npm start
```

It prints: `Service LXRAY prêt sur http://127.0.0.1:4100 (profil quick)` (LXRAY service ready on
http://127.0.0.1:4100, quick profile).

### Step 6: start the Spring Boot API (terminal 2)

At the root of the project. Set the same secret again, then the database password:

```bash
export LXRAY_SERVICE_TOKEN="remplacez-moi-par-un-long-secret"
export DB_PASSWORD="ChangezMoi_2026!"
cd backend
./mvnw spring-boot:run
```

On the first run, Maven downloads itself along with the project's libraries: allow a few
minutes. The API is ready when the line `Started LxrayStarterApplication` appears.

Check from the third terminal, before starting Angular in it:

```bash
curl http://localhost:8080/api/serveur/sante
```

The response is JSON text that starts with `{"serveur":"...`. The first call starts an audit:
allow 10 to 40 seconds with the default profile.

### Step 7: start the Angular front end (terminal 3)

```bash
cd frontend
npm install
npm start
```

### Step 8: open the page

- **Your Linux machine has a browser** (or you are in WSL on Windows): open
  **http://localhost:4200**.
- **It is a headless server**: from your workstation, open an SSH tunnel, then open the same
  address in your browser.

  ```bash
  ssh -L 4200:localhost:4200 -L 8080:localhost:8080 utilisateur@adresse-du-serveur
  ```

  The tunnel brings ports 4200 (Angular) and 8080 (Spring Boot) of the server to your workstation.
  Nothing is opened to the Internet.

### Step 9: check that everything works

- The "Santé du serveur" page shows a score out of 100, a letter grade and the "À corriger"
  list (To fix).
- The "Rapport complet" button opens the LXRAY report in a new tab.
- The "Refaire l'audit" button runs a new audit, and the "Historique" page then shows one more
  row.

To stop everything: `Ctrl + C` in each of the three terminals.

## Following a request through the code

When you open the "Santé du serveur" page, here is the path, file by file:

1. `frontend/src/app/serveur/sante-serveur/sante-serveur.ts`: the page asks `SanteService` for
   the data.
2. `frontend/src/app/serveur/sante.service.ts`: calls `GET http://localhost:8080/api/serveur/sante`.
3. `backend/.../serveur/SanteServeurController.java`: receives the call, asks `ServiceLxray` for
   the server health, then has `HistoriqueAudits` save the audit.
4. `backend/.../serveur/ServiceLxray.java`: calls `GET http://127.0.0.1:4100/sante`, with the
   token in the `X-Lxray-Token` header.
5. `lxray-service/serveur.js`: checks the token, reads the latest root audit if there is one
   (`lxray.readLatest()`), otherwise runs an audit (`lxray.audit()`), keeps the result for ten
   minutes, and returns a summary.
6. The summary travels back: Spring Boot saves it in MySQL (`audit/Audit.java`) and returns it to
   Angular, which displays it (`sante-serveur.html`).

The API routes:

| Route | Response |
|---|---|
| `GET /api/serveur/sante` | the summary of the latest audit, as JSON |
| `GET /api/serveur/sante?actualiser=oui` | runs the audit again right away |
| `GET /api/serveur/historique` | the last 30 audits kept in MySQL |
| `GET /api/serveur/rapport` | the full LXRAY report, as HTML |

## Settings

Everything is set through environment variables, without touching the code.

| Variable | Default value | Role |
|---|---|---|
| `LXRAY_SERVICE_TOKEN` | (required) | secret shared between Spring Boot and the LXRAY service |
| `DB_PASSWORD` | (required for Spring Boot) | MySQL password for `lxray_app` |
| `DB_PORT` | `3306` | MySQL port, if it does not listen on 3306 |
| `LXRAY_PROFILE` | `quick` | audit depth: `quick`, `standard` or `full` |
| `LXRAY_CACHE_MINUTES` | `10` | how long the service keeps the latest audit |
| `LXRAY_SERVICE_PORT` | `4100` | port of the LXRAY service |
| `LXRAY_BINARY` | (none) | path to `lxray`, if it is not in the PATH |

## A complete audit, without giving root to the application

Without root, LXRAY runs a **partial** audit and says exactly what it could not read.
For a complete audit, the administrator sets up the automatic root audit once:

```bash
npx -p @ejouan/lxray lxray-setup-root <compte-de-l-application>
```

The command **prints** the commands to run as root; it runs nothing itself. After that, the
LXRAY service reads the latest complete report by itself: the answer is instant, and the
application never has root.

## Troubleshooting

| What you see | Cause | Fix |
|---|---|---|
| "Définissez la variable LXRAY_SERVICE_TOKEN" (Set the LXRAY_SERVICE_TOKEN variable) on the page | the secret is missing in the Spring Boot terminal | run the `export` from step 6 again, then restart Spring Boot |
| "Le service LXRAY a répondu 401" (The LXRAY service answered 401) | the secret is not the same on both sides | give the same value to the LXRAY service and to Spring Boot |
| "Le service LXRAY ne répond pas" (The LXRAY service is not responding) | the service is not running | `npm start` in `lxray-service` (step 5) |
| "Impossible de joindre l'API Spring Boot" (Cannot reach the Spring Boot API) | Spring Boot is stopped, or port 8080 is taken | redo step 6 and read the error message in the terminal |
| `Access denied for user 'lxray_app'` | `DB_PASSWORD` is not the database password | give the password written in `01-creer-base.sql` |
| `Communications link failure` | MySQL is stopped | `sudo systemctl start mysql` (`mysqld` on RHEL) |
| `LXRAY is not installed on this machine` | LXRAY is not installed | redo step 2 |
| `./mvnw: Permission denied` | the execute permission was lost (ZIP archive) | `chmod +x mvnw`, or `sh mvnw spring-boot:run` |
| `npm start` rejects the Node.js version | Angular 22 requires Node.js 24 LTS from 24.15 (or 22 LTS from 22.22.3) | install the latest 24 LTS version |
| The page stays blank from another computer | Angular and the API listen only on the machine itself | use the SSH tunnel from step 8 |
| The "audit partiel" notice (partial audit) | LXRAY does not have root rights | this is normal; see the previous section |

## Adding LXRAY to your own project

Already have a Spring Boot + Angular application? Take three pieces:

1. **The `lxray-service/` folder** as is. It does not depend on the rest.
2. **On the Spring Boot side**: the `serveur/` package (four files) and the two
   `lxray.service.*` lines in `application.properties`. The `audit/` package is optional: it is
   only used for the history.
3. **On the Angular side**: the `app/serveur/` folder, and two routes in `app.routes.ts`.

## Before production

- Protect `/api/serveur` (with Spring Security, for example): the health of a server is
  sensitive information.
- Keep the LXRAY service on `127.0.0.1`, behind Spring Boot.
- Change the database password and the secret, and never write them in the code.
- Build Angular (`npm run build`) and serve it with nginx or Spring Boot. Then update the API
  address in `sante.service.ts` and the allowed origin in `CorsConfig.java`.

## License and author

Starter pack code: MIT license (`LICENSE` file). LXRAY and `@ejouan/lxray` have their own
free-use license.

Designed and written by **El Mehdi Jouan**, Senior System Administrator.

- Website: https://eljouan.com
- LXRAY: https://eljouan.com/upstream/en/lxray/
- npm package: https://www.npmjs.com/package/@ejouan/lxray
- Contact: ej@eljouan.com
