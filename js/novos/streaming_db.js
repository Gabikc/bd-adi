'use strict';
/* Base de dados da disciplina: serviço de streaming de música.
   Usada no exercício integrado (Aula 3), nas práticas das Aulas 4 a 6,
   no console SQL do site e no material de Python. */
const STREAM_DDL = `CREATE DATABASE IF NOT EXISTS streaming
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
);`;

const STREAM_DATA = `INSERT INTO artista VALUES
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
  (1003,103,'2025-09-07 22:04:00'), (1004,105,'2025-09-08 12:00:00');`;

const STREAM_SQL = STREAM_DDL + '\n\n' + STREAM_DATA;

/* Diagrama E-R da base (reaproveitado na página inicial e na Aula 3) */
const streamER = (step) => er({
  step, ls: 4, w: 900, h: 470, minw: 700, alt: 'Diagrama entidade-relacionamento do serviço de streaming',
  nodes: [
    { id: 'art', t: 'e', l: 'Artista', x: 110, y: 120 }, { id: 'alb', t: 'e', l: 'Álbum', x: 450, y: 120 }, { id: 'mus', t: 'e', l: 'Música', x: 790, y: 120 },
    { id: 'usu', t: 'e', l: 'Usuário', x: 450, y: 380 },
    { id: 'r1', t: 'r', l: 'lança', s: 3, x: 280, y: 120 }, { id: 'r2', t: 'r', l: 'contém', s: 3, x: 620, y: 120 }, { id: 'r3', t: 'r', l: 'reproduz', s: 3, x: 790, y: 300 },
    { id: 'a1', t: 'a', l: 'id_artista', k: 1, s: 2, x: 50, y: 40 }, { id: 'a2', t: 'a', l: 'nome', s: 2, x: 120, y: 205 }, { id: 'a3', t: 'a', l: 'país', s: 2, x: 40, y: 190 },
    { id: 'b1', t: 'a', l: 'id_album', k: 1, s: 2, x: 380, y: 40 }, { id: 'b2', t: 'a', l: 'título', s: 2, x: 470, y: 30 }, { id: 'b3', t: 'a', l: 'ano', s: 2, x: 545, y: 50 },
    { id: 'c1', t: 'a', l: 'id_musica', k: 1, s: 2, x: 720, y: 36 }, { id: 'c2', t: 'a', l: 'título', s: 2, x: 820, y: 30 }, { id: 'c3', t: 'a', l: 'duracao_seg', s: 2, x: 860, y: 200 },
    { id: 'u1', t: 'a', l: 'id_usuario', k: 1, s: 2, x: 300, y: 330 }, { id: 'u2', t: 'a', l: 'nome', s: 2, x: 290, y: 400 }, { id: 'u3', t: 'a', l: 'email', s: 2, x: 360, y: 450 },
    { id: 'u4', t: 'a', l: 'plano', s: 2, x: 470, y: 455 }, { id: 'u5', t: 'a', l: 'data_cadastro', s: 2, x: 590, y: 440 },
    { id: 'r3a', t: 'a', l: 'data_hora', s: 3, x: 870, y: 375 },
  ],
  edges: [
    ['art', 'a1'], ['art', 'a2'], ['art', 'a3'], ['alb', 'b1'], ['alb', 'b2'], ['alb', 'b3'], ['mus', 'c1'], ['mus', 'c2'], ['mus', 'c3'],
    ['usu', 'u1'], ['usu', 'u2'], ['usu', 'u3'], ['usu', 'u4'], ['usu', 'u5'], ['r3', 'r3a'],
    ['art', 'r1', '(1,1)'], ['r1', 'alb', '', '(0,N)'], ['alb', 'r2', '(1,1)'], ['r2', 'mus', '', '(1,N)'],
    ['usu', 'r3', '(0,N)', '', { via: [790, 380] }], ['r3', 'mus', '', '(0,N)'],
  ],
});
