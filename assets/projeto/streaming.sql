-- Base de dados da disciplina: serviço de streaming de música
-- Rode no DBeaver conectado ao MySQL (Alt + X executa o script inteiro)

CREATE DATABASE IF NOT EXISTS streaming
  CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE streaming;

CREATE TABLE artista (
  id_artista INT PRIMARY KEY,
  nome       VARCHAR(80) NOT NULL,
  pais       VARCHAR(40)
);

CREATE TABLE album (
  id_album   INT PRIMARY KEY,
  titulo     VARCHAR(120) NOT NULL,
  ano        SMALLINT,
  id_artista INT,
  FOREIGN KEY (id_artista) REFERENCES artista (id_artista)
);

CREATE TABLE musica (
  id_musica    INT PRIMARY KEY,
  titulo       VARCHAR(120) NOT NULL,
  duracao_seg  SMALLINT CHECK (duracao_seg > 0),
  id_album     INT,
  FOREIGN KEY (id_album) REFERENCES album (id_album)
);

CREATE TABLE usuario (
  id_usuario    INT PRIMARY KEY,
  nome          VARCHAR(80) NOT NULL,
  email         VARCHAR(120),
  plano         VARCHAR(20) NOT NULL,
  data_cadastro DATE NOT NULL
);

CREATE TABLE reproducao (
  id_reproducao INT PRIMARY KEY AUTO_INCREMENT,
  id_usuario    INT,
  id_musica     INT,
  data_hora     DATETIME NOT NULL,
  FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario),
  FOREIGN KEY (id_musica)  REFERENCES musica  (id_musica)
);

INSERT INTO artista VALUES
  (1,'Luedji Luna','Brasil'), (2,'Tim Maia','Brasil'), (3,'Rosalía','Espanha'),
  (4,'Bad Bunny','Porto Rico'), (5,'Elza Soares','Brasil');

INSERT INTO album VALUES
  (10,'Um Corpo No Mundo',2017,1), (11,'Racional Vol. 1',1975,2),
  (12,'MOTOMAMI',2022,3), (13,'Un Verano Sin Ti',2022,4),
  (14,'A Mulher do Fim do Mundo',2015,5),
  (15,'Bom Mesmo É Estar Debaixo D''Água',2020,1);

INSERT INTO musica VALUES
  (100,'Um Corpo No Mundo',281,10), (101,'Banho de Folhas',247,10),
  (102,'Imunização Racional',214,11), (103,'SAOKO',135,12),
  (104,'DESPECHÁ',158,12), (105,'Tití Me Preguntó',243,13),
  (106,'A Mulher do Fim do Mundo',268,14), (107,'Chico',198,15);

INSERT INTO usuario VALUES
  (1000,'Rafaela Nunes','rafa@mail.com','premium','2024-02-10'),
  (1001,'Caio Moura','caio@mail.com','gratuito','2025-01-05'),
  (1002,'Diana Alves',NULL,'premium','2023-08-22'),
  (1003,'Noah Prado','noah@mail.com','familia','2025-06-30'),
  (1004,'Vitória Lima','vi@mail.com','gratuito','2024-11-14');

INSERT INTO reproducao (id_usuario, id_musica, data_hora) VALUES
  (1000,100,'2025-09-01 08:12:00'), (1000,101,'2025-09-01 08:17:00'),
  (1000,103,'2025-09-02 21:40:00'), (1001,105,'2025-09-02 19:05:00'),
  (1001,105,'2025-09-03 19:10:00'), (1001,104,'2025-09-03 19:13:00'),
  (1002,106,'2025-09-04 07:55:00'), (1002,100,'2025-09-05 07:58:00'),
  (1002,107,'2025-09-05 08:30:00'), (1003,102,'2025-09-06 22:00:00'),
  (1003,103,'2025-09-07 22:04:00'), (1004,105,'2025-09-08 12:00:00');
