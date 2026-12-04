-- Tablas de Reto Saber. El servidor las crea solo la primera vez; este archivo es de referencia.
CREATE DATABASE IF NOT EXISTS retosaber CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE retosaber;

CREATE TABLE IF NOT EXISTS usuarios (
  id VARCHAR(40) PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  usuario VARCHAR(60) NOT NULL UNIQUE,
  rol ENUM('admin','estudiante') NOT NULL,
  grupo VARCHAR(40) NOT NULL DEFAULT '',
  sal VARCHAR(32) NOT NULL,
  huella VARCHAR(200) NOT NULL,
  clave_inicial TINYINT(1) NOT NULL DEFAULT 0,
  creado BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS resultados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id VARCHAR(40) NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  grupo VARCHAR(40) NOT NULL DEFAULT '',
  t BIGINT NOT NULL,
  grado INT NOT NULL,
  tema_id VARCHAR(60) NOT NULL,
  tema VARCHAR(160) NOT NULL,
  modo VARCHAR(20) NOT NULL,
  aciertos INT NULL, total INT NULL, puntos INT NULL, intentos INT NULL,
  superado TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS temas (
  id VARCHAR(40) PRIMARY KEY,
  grado INT NOT NULL,
  nombre VARCHAR(160) NOT NULL,
  descripcion VARCHAR(255) NOT NULL DEFAULT '',
  creado BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS preguntas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tema_id VARCHAR(40) NOT NULL,
  texto TEXT NOT NULL,
  correcta VARCHAR(255) NOT NULL,
  mala1 VARCHAR(255) NOT NULL, mala2 VARCHAR(255) NOT NULL, mala3 VARCHAR(255) NOT NULL,
  explicacion TEXT NOT NULL,
  FOREIGN KEY (tema_id) REFERENCES temas(id) ON DELETE CASCADE
);
