-- Inicializa bancos usados pelos microserviços

CREATE DATABASE IF NOT EXISTS `eletro_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `media_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `users_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Garante que o usuário ms_user tenha privilégios sobre os bancos
CREATE USER IF NOT EXISTS 'ms_user'@'%' IDENTIFIED BY 'ms_password';
GRANT ALL PRIVILEGES ON `eletro_db`.* TO 'ms_user'@'%';
GRANT ALL PRIVILEGES ON `media_db`.* TO 'ms_user'@'%';
GRANT ALL PRIVILEGES ON `users_db`.* TO 'ms_user'@'%';
FLUSH PRIVILEGES;
