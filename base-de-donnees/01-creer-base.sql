-- ==========================================================
--  LXRAY Starter - Spring Boot + Angular
--  Auteur : El Mehdi Jouan - https://eljouan.com
--
--  Création de la base et de l'utilisateur de l'application.
--  À exécuter UNE fois, connecté en root (MySQL Workbench ou console mysql).
--  Avec Docker, inutile : docker-compose.yml crée tout seul la base et l'utilisateur.
-- ==========================================================

-- 1. La base, en utf8mb4 pour accepter tous les caractères
CREATE DATABASE IF NOT EXISTS lxray_starter
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Un utilisateur réservé à l'application (on n'utilise jamais root dans une application).
--    Remplacez le mot de passe par le vôtre, et donnez le même à DB_PASSWORD.
CREATE USER IF NOT EXISTS 'lxray_app'@'localhost' IDENTIFIED BY 'ChangezMoi_2026!';

-- 3. Il n'a des droits QUE sur sa base
GRANT ALL PRIVILEGES ON lxray_starter.* TO 'lxray_app'@'localhost';
FLUSH PRIVILEGES;

-- 4. Après le premier démarrage de Spring Boot, la table "audits" existe :
-- USE lxray_starter;
-- SELECT date_audit, serveur, note, lettre, critiques FROM audits ORDER BY date_audit DESC;
