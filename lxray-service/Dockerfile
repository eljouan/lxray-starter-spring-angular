# ==========================================================
#  LXRAY Starter - Spring Boot + Angular
#  Auteur : El Mehdi Jouan - https://eljouan.com
#
#  Le service LXRAY dans un conteneur, pour ESSAYER le projet sur
#  n'importe quel poste (Windows, macOS, Linux) sans installer LXRAY.
#
#  Attention : dans un conteneur, LXRAY audite le conteneur, pas votre
#  machine. Sur un vrai serveur Linux, lancez le service directement
#  sur le serveur (npm start), comme l'explique le README.
# ==========================================================

# Debian 12 avec Node.js 22
FROM node:22-bookworm-slim

# 1. LXRAY, depuis le dépôt de paquets signé de son auteur
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && install -d -m 0755 /etc/apt/keyrings \
 && curl -fsSL https://eljouan.com/upstream/packages/jouan.gpg -o /etc/apt/keyrings/jouan.gpg \
 && curl -fsSL https://eljouan.com/upstream/packages/jouan.sources -o /etc/apt/sources.list.d/jouan.sources \
 && apt-get update \
 && apt-get install -y --no-install-recommends lxray \
 && rm -rf /var/lib/apt/lists/*

# 2. Le service : le paquet npm @ejouan/lxray, puis notre fichier serveur.js
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY serveur.js ./

# Dans un conteneur, le service écoute sur toutes les adresses DU CONTENEUR ;
# docker-compose.yml ne publie le port que sur 127.0.0.1 de votre machine.
ENV LXRAY_SERVICE_ADRESSE=0.0.0.0
EXPOSE 4100

CMD ["node", "serveur.js"]
