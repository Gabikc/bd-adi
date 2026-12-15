-- =====================================================================
-- Projeto: catálogo de filmes (UMA tabela)
-- Como usar no DBeaver:
--   1. Conecte no MySQL (localhost, porta 3306)
--   2. Abra um SQL Editor (Ctrl + ])
--   3. Rode as PARTES 1 e 2 com Alt + X (executa o script inteiro)
--   4. Na PARTE 3, rode uma consulta por vez com Ctrl + Enter
-- =====================================================================


-- =====================================================================
-- PARTE 1: criar o banco e a tabela
-- =====================================================================
CREATE DATABASE IF NOT EXISTS aula_bd CHARACTER SET utf8mb4;
USE aula_bd;

CREATE TABLE IF NOT EXISTS filmes (
    id      INT AUTO_INCREMENT PRIMARY KEY,   -- gerado pelo banco
    titulo  VARCHAR(150) NOT NULL,            -- obrigatório
    genero  VARCHAR(30)  NOT NULL,
    ano     SMALLINT,
    nota    DECIMAL(3,1) CHECK (nota BETWEEN 0 AND 10)
);


-- =====================================================================
-- PARTE 2: dados de exemplo
-- =====================================================================
INSERT INTO filmes (titulo, genero, ano, nota) VALUES
    ('Cidade de Deus',          'Drama',    2002, 9.5),
    ('O Auto da Compadecida',   'Comédia',  2000, 9.0),
    ('Central do Brasil',       'Drama',    1998, 8.5),
    ('Matrix',                  'Ficção',   1999, 9.0),
    ('Toy Story',               'Animação', 1995, 8.0),
    ('Tropa de Elite',          'Ação',     2007, 8.5),
    ('Interestelar',            'Ficção',   2014, 9.0),
    ('Minha Mãe é uma Peça',    'Comédia',  2013, 7.0);


-- =====================================================================
-- PARTE 3: praticando SQL (uma consulta por vez, Ctrl + Enter)
-- =====================================================================

-- 3.1 Ver tudo
SELECT * FROM filmes;

-- 3.2 Só algumas colunas, ordenado pela nota
SELECT titulo, nota FROM filmes ORDER BY nota DESC;

-- 3.3 Filtrar com WHERE
SELECT * FROM filmes WHERE genero = 'Drama';
SELECT * FROM filmes WHERE ano >= 2000 AND nota >= 9;

-- 3.4 Buscar por parte do texto
SELECT * FROM filmes WHERE titulo LIKE '%da%';

-- 3.5 Agregações: quantos filmes e média por gênero
SELECT genero,
       COUNT(*)            AS qtd,
       ROUND(AVG(nota), 1) AS media
FROM filmes
GROUP BY genero
ORDER BY media DESC;

-- 3.6 Alterar um registro (SEMPRE com WHERE!)
UPDATE filmes SET nota = 7.5 WHERE id = 8;

-- 3.7 Excluir um registro (SEMPRE com WHERE!)
DELETE FROM filmes WHERE id = 8;

-- 3.8 Teste a validação: este INSERT deve dar ERRO (nota maior que 10)
INSERT INTO filmes (titulo, genero, ano, nota) VALUES ('Teste', 'Drama', 2020, 15);


-- =====================================================================
-- EXERCÍCIOS
-- =====================================================================
-- a) Liste os filmes lançados antes de 2000.
-- b) Mostre o filme com a maior nota (dica: ORDER BY + LIMIT 1).
-- c) Conte quantos filmes de Ficção existem.
-- d) Aumente em 0.5 a nota de todos os filmes de Animação.
-- e) Mostre a média de nota por década (dica: FLOOR(ano / 10) * 10).
