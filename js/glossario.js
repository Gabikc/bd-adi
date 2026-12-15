'use strict';
/* Glossário dos comandos SQL.
   Usado em dois lugares: no clique sobre uma palavra-chave dentro de qualquer
   bloco de SQL e na página "Comandos SQL".
   c: categoria · a: aula em que o comando aparece · d: definição · x: exemplo */
const GLOSS = {};
const GLOSS_CATS = [];
(function () {
  const add = (cat, a, list) => { GLOSS_CATS.push([cat, list.map((x) => x[0])]); list.forEach(([k, d, x]) => { GLOSS[k] = { c: cat, a, d, x }; }); };
  add('DDL · definição de estruturas', 3, [
    ['create database', 'Cria um banco de dados (um “schema” no MySQL), o contêiner das tabelas.', 'CREATE DATABASE streaming;'],
    ['create table', 'Cria uma tabela com colunas, tipos e restrições.', 'CREATE TABLE artista (id_artista INT PRIMARY KEY, nome VARCHAR(80) NOT NULL);'],
    ['alter table', 'Altera uma tabela que já existe: adiciona, remove, renomeia ou modifica colunas e restrições.', 'ALTER TABLE usuario ADD COLUMN cidade VARCHAR(60);'],
    ['drop table', 'Apaga a tabela inteira: estrutura e dados. Não tem volta.', 'DROP TABLE reproducao;'],
    ['truncate table', 'Esvazia a tabela, mantendo a estrutura. Reinicia o AUTO_INCREMENT.', 'TRUNCATE TABLE reproducao;'],
    ['create view', 'Cria uma visão: uma consulta guardada com nome, usada como se fosse uma tabela.', 'CREATE VIEW v_premium AS SELECT * FROM usuario WHERE plano = \'premium\';'],
    ['create index', 'Cria um índice para acelerar buscas e junções por uma ou mais colunas.', 'CREATE INDEX idx_rep_usuario ON reproducao (id_usuario);'],
    ['primary key', 'Chave primária: identifica cada linha. Não aceita repetição nem nulo.', 'id_artista INT PRIMARY KEY'],
    ['foreign key', 'Chave estrangeira: obriga o valor a existir na tabela referenciada (integridade referencial).', 'FOREIGN KEY (id_album) REFERENCES album (id_album)'],
    ['references', 'Indica a tabela e a coluna que a chave estrangeira aponta.', 'REFERENCES artista (id_artista)'],
    ['not null', 'A coluna é obrigatória: não aceita valor nulo.', 'nome VARCHAR(80) NOT NULL'],
    ['unique', 'Os valores da coluna não podem se repetir (mas podem ser nulos).', 'email VARCHAR(120) UNIQUE'],
    ['check', 'Regra que todo valor precisa cumprir para ser aceito.', 'duracao_seg SMALLINT CHECK (duracao_seg > 0)'],
    ['default', 'Valor usado quando o INSERT não informa a coluna.', "plano VARCHAR(20) DEFAULT 'gratuito'"],
    ['auto_increment', 'O MySQL gera o próximo número da coluna sozinho a cada INSERT.', 'id_reproducao INT PRIMARY KEY AUTO_INCREMENT'],
    ['constraint', 'Dá nome a uma restrição, o que facilita alterá-la ou removê-la depois.', 'CONSTRAINT chk_dur CHECK (duracao_seg > 0)'],
    ['varchar', 'Texto de tamanho variável até o limite indicado.', 'nome VARCHAR(80)'],
    ['int', 'Número inteiro (4 bytes).', 'id_usuario INT'],
    ['decimal', 'Número exato com casas decimais: ideal para dinheiro. DECIMAL(10,2) = até 8 dígitos inteiros e 2 decimais.', 'preco DECIMAL(10,2)'],
    ['datetime', 'Data e hora: \'2025-09-01 08:12:00\'.', 'data_hora DATETIME NOT NULL'],
  ]);
  add('DML · manipulação de dados', 4, [
    ['insert into', 'Insere uma ou mais linhas em uma tabela.', "INSERT INTO artista VALUES (6, 'Liniker', 'Brasil');"],
    ['values', 'Lista os valores de cada linha inserida, na ordem das colunas.', "VALUES (1000, 'Rafaela', 'premium')"],
    ['update', 'Altera valores de linhas que já existem. Sem WHERE, altera todas.', "UPDATE usuario SET plano = 'premium' WHERE id_usuario = 1004;"],
    ['set', 'No UPDATE, indica as colunas e os novos valores.', "SET plano = 'premium', email = 'vi@mail.com'"],
    ['delete from', 'Exclui linhas de uma tabela. Sem WHERE, exclui todas.', 'DELETE FROM reproducao WHERE id_reproducao = 12;'],
  ]);
  add('DQL · consultas', 4, [
    ['select', 'Escolhe as colunas (ou expressões) que aparecem no resultado.', 'SELECT titulo, duracao_seg FROM musica;'],
    ['from', 'Diz de qual tabela (ou junção de tabelas) vêm os dados.', 'FROM musica'],
    ['where', 'Filtra as linhas antes de qualquer agrupamento.', "WHERE pais <> 'Brasil'"],
    ['distinct', 'Remove as linhas repetidas do resultado.', 'SELECT DISTINCT plano FROM usuario;'],
    ['as', 'Dá um apelido a uma coluna ou tabela.', 'duracao_seg / 60 AS duracao_min'],
    ['order by', 'Ordena o resultado. ASC (padrão) é crescente; DESC é decrescente.', 'ORDER BY ano DESC'],
    ['limit', 'Limita quantas linhas o resultado devolve (MySQL, PostgreSQL, SQLite).', 'LIMIT 3'],
    ['between', 'Testa se o valor está dentro de um intervalo, incluindo as duas pontas.', 'WHERE duracao_seg BETWEEN 200 AND 260'],
    ['like', 'Compara texto com um padrão: % = qualquer sequência, _ = um caractere.', "WHERE nome LIKE 'N%'"],
    ['in', 'Testa se o valor pertence a uma lista ou ao resultado de uma subconsulta.', "WHERE plano IN ('premium', 'familia')"],
    ['is null', 'Testa se o valor é nulo. “= NULL” nunca funciona.', 'WHERE email IS NULL'],
    ['and', 'As duas condições precisam ser verdadeiras.', "WHERE ano >= 2020 AND pais = 'Brasil'"],
    ['or', 'Basta uma das condições ser verdadeira.', "WHERE plano = 'premium' OR plano = 'familia'"],
  ]);
  add('Agregação e agrupamento', 5, [
    ['count', 'Conta linhas. COUNT(*) conta todas; COUNT(coluna) ignora os nulos.', 'SELECT COUNT(*) FROM musica;'],
    ['sum', 'Soma os valores da coluna.', 'SELECT SUM(duracao_seg) FROM musica;'],
    ['avg', 'Média dos valores (ignora nulos).', 'SELECT AVG(duracao_seg) FROM musica;'],
    ['min', 'Menor valor.', 'SELECT MIN(ano) FROM album;'],
    ['max', 'Maior valor.', 'SELECT MAX(duracao_seg) FROM musica;'],
    ['group by', 'Forma grupos de linhas com o mesmo valor; as agregações passam a ser calculadas por grupo.', 'GROUP BY plano'],
    ['having', 'Filtra grupos depois do GROUP BY. Aceita funções de agregação; o WHERE não aceita.', 'HAVING COUNT(*) > 1'],
  ]);
  add('Junções e conjuntos', 5, [
    ['join', 'Combina linhas de duas tabelas que satisfazem a condição do ON. Sozinho, equivale a INNER JOIN.', 'FROM album al JOIN artista ar ON al.id_artista = ar.id_artista'],
    ['inner join', 'Junção interna: só as linhas que têm par nas duas tabelas.', 'musica m INNER JOIN album a ON m.id_album = a.id_album'],
    ['left join', 'Junção externa à esquerda: todas as linhas da tabela da esquerda, com NULL onde não há par.', 'usuario u LEFT JOIN reproducao r ON u.id_usuario = r.id_usuario'],
    ['right join', 'Junção externa à direita: todas as linhas da tabela da direita.', 'reproducao r RIGHT JOIN usuario u ON …'],
    ['on', 'Condição que liga as tabelas de uma junção, normalmente PK = FK.', 'ON m.id_album = a.id_album'],
    ['union', 'Junta o resultado de duas consultas e remove repetições.', 'SELECT pais FROM artista UNION SELECT …'],
    ['union all', 'Junta o resultado de duas consultas mantendo as repetições (mais rápido).', 'SELECT nome FROM artista UNION ALL SELECT nome FROM usuario'],
    ['intersect', 'Linhas que aparecem nos dois resultados (MySQL 8.0.31+).', 'SELECT … INTERSECT SELECT …'],
    ['except', 'Linhas do primeiro resultado que não aparecem no segundo (MINUS no Oracle).', 'SELECT … EXCEPT SELECT …'],
  ]);
  add('Subconsultas', 6, [
    ['exists', 'Verdadeiro se a subconsulta devolve pelo menos uma linha.', 'WHERE EXISTS (SELECT 1 FROM reproducao r WHERE r.id_usuario = u.id_usuario)'],
    ['not exists', 'Verdadeiro se a subconsulta não devolve nenhuma linha.', 'WHERE NOT EXISTS (SELECT 1 FROM …)'],
    ['any', 'Compara com cada valor da subconsulta; basta um satisfazer.', 'WHERE idade > ANY (SELECT idade FROM …)'],
    ['all', 'Compara com todos os valores da subconsulta; todos precisam satisfazer.', 'WHERE duracao_seg > ALL (SELECT …)'],
  ]);
  add('Funções', 5, [
    ['round', 'Arredonda um número para N casas decimais.', 'ROUND(duracao_seg / 60, 1)'],
    ['coalesce', 'Devolve o primeiro valor não nulo da lista.', "COALESCE(email, 'sem e-mail')"],
    ['ifnull', 'Versão de dois argumentos do COALESCE (MySQL).', "IFNULL(email, 'sem e-mail')"],
    ['concat', 'Junta textos.', "CONCAT(nome, ' (', plano, ')')"],
    ['upper', 'Texto em maiúsculas.', 'UPPER(nome)'],
    ['lower', 'Texto em minúsculas.', 'LOWER(email)'],
    ['length', 'Número de caracteres (bytes no MySQL; use CHAR_LENGTH para caracteres).', 'LENGTH(titulo)'],
    ['date', 'Extrai a data de um valor de data e hora.', 'DATE(data_hora)'],
    ['year', 'Extrai o ano de uma data.', 'YEAR(data_cadastro)'],
    ['month', 'Extrai o mês de uma data.', 'MONTH(data_cadastro)'],
    ['now', 'Data e hora atuais.', 'SELECT NOW();'],
  ]);
  add('DCL · permissões', 3, [
    ['create user', 'Cria uma conta de acesso ao servidor MySQL.', "CREATE USER 'analista'@'localhost' IDENTIFIED BY 'senha';"],
    ['grant', 'Concede privilégios a um usuário ou papel.', "GRANT SELECT ON streaming.* TO 'analista'@'localhost';"],
    ['revoke', 'Retira privilégios concedidos.', "REVOKE INSERT ON streaming.* FROM 'app'@'localhost';"],
    ['create role', 'Cria um papel: um pacote de privilégios que pode ser dado a vários usuários (MySQL 8).', 'CREATE ROLE leitura;'],
    ['show grants', 'Mostra os privilégios de um usuário.', "SHOW GRANTS FOR 'analista'@'localhost';"],
    ['privileges', 'Em GRANT ALL PRIVILEGES, representa todos os privilégios do nível indicado.', "GRANT ALL PRIVILEGES ON streaming.* TO 'dev'@'localhost';"],
  ]);
  add('Transações (TCL)', 1, [
    ['start transaction', 'Inicia uma transação: um bloco de comandos que vale por inteiro ou não vale.', 'START TRANSACTION;'],
    ['commit', 'Confirma a transação: as alterações ficam gravadas de forma durável.', 'COMMIT;'],
    ['rollback', 'Desfaz tudo o que a transação fez desde o início.', 'ROLLBACK;'],
  ]);
  add('Objetos programáveis', 'extra', [
    ['create procedure', 'Cria um procedimento armazenado, executado com CALL.', 'CREATE PROCEDURE … BEGIN … END'],
    ['create function', 'Cria uma função que devolve um valor e pode ser usada dentro de um SELECT.', 'CREATE FUNCTION … RETURNS …'],
    ['create trigger', 'Cria um gatilho que dispara antes ou depois de INSERT, UPDATE ou DELETE.', 'CREATE TRIGGER … BEFORE INSERT ON …'],
    ['call', 'Executa um procedimento armazenado.', "CALL pesquisa_projeto('BD');"],
  ]);
})();
