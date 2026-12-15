'use strict';
/* Aula 6: subconsultas no streaming, desnormalização para análise e integração com Python */
(function () {
  const res = (h, r) => `<p class="res-l">Resultado esperado</p>` + T(h, r);
  MODULES.push({
    id: 'n6q', acc: 'a6', short: 'Subconsultas no streaming',
    title: 'Subconsultas no streaming',
    topics: [], examples: [
      { t: 'Console embutido', d: 'Rode a subconsulta sozinha primeiro, confira o resultado e só depois encaixe na consulta externa.', mount(el) {
        miniConsole(el, 'SELECT AVG(duracao_seg) FROM musica;', { tasks: [
          ['Média das durações', 'SELECT AVG(duracao_seg) FROM musica;'],
          ['Acima da média', 'SELECT titulo, duracao_seg\nFROM musica\nWHERE duracao_seg > (SELECT AVG(duracao_seg) FROM musica);'],
          ['IN com subconsulta', "SELECT nome FROM usuario\nWHERE id_usuario IN (\n  SELECT r.id_usuario\n  FROM reproducao r\n  JOIN musica m ON r.id_musica = m.id_musica\n  WHERE m.titulo = 'SAOKO'\n);"],
          ['NOT EXISTS', "SELECT u.nome\nFROM usuario u\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM reproducao r\n  JOIN musica m   ON r.id_musica = m.id_musica\n  JOIN album al   ON m.id_album = al.id_album\n  JOIN artista ar ON al.id_artista = ar.id_artista\n  WHERE r.id_usuario = u.id_usuario\n    AND ar.pais = 'Brasil'\n);"],
        ] });
      } },
    ],
    activities: [
      { kind: 'qa', t: 'Subconsultas no banco streaming', d: 'Seis consultas, uma para cada tipo de subconsulta.', items: [
        ['1. Liste as músicas com duração acima da média do catálogo.', `<p><b>Tipo:</b> subconsulta escalar (devolve um único valor, 218 segundos).</p>` +
          sql('SELECT titulo, duracao_seg\nFROM musica\nWHERE duracao_seg > (SELECT AVG(duracao_seg) FROM musica)\nORDER BY duracao_seg DESC;') + res(['titulo', 'duracao_seg'], [['Um Corpo No Mundo', 281], ['A Mulher do Fim do Mundo', 268], ['Banho de Folhas', 247], ['Tití Me Preguntó', 243]])],
        ['2. Quais usuários ouviram a música SAOKO?', `<p><b>Tipo:</b> subconsulta de várias linhas com IN.</p>` +
          sql("SELECT nome\nFROM usuario\nWHERE id_usuario IN (\n  SELECT r.id_usuario\n  FROM reproducao r\n  JOIN musica m ON r.id_musica = m.id_musica\n  WHERE m.titulo = 'SAOKO'\n);") + res(['nome'], [['Rafaela Nunes'], ['Noah Prado']])],
        ['3. Quais usuários nunca ouviram um artista brasileiro?', `<p><b>Tipo:</b> subconsulta correlacionada com NOT EXISTS. A subconsulta é avaliada para cada usuário da consulta externa.</p>` +
          sql("SELECT u.nome\nFROM usuario u\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM reproducao r\n  JOIN musica m   ON r.id_musica = m.id_musica\n  JOIN album al   ON m.id_album = al.id_album\n  JOIN artista ar ON al.id_artista = ar.id_artista\n  WHERE r.id_usuario = u.id_usuario\n    AND ar.pais = 'Brasil'\n);") + res(['nome'], [['Caio Moura'], ['Vitória Lima']])],
        ['4. Liste as músicas que foram ouvidas por pelo menos um usuário premium.', sql("SELECT titulo\nFROM musica\nWHERE id_musica IN (\n  SELECT r.id_musica\n  FROM reproducao r\n  JOIN usuario u ON r.id_usuario = u.id_usuario\n  WHERE u.plano = 'premium'\n)\nORDER BY titulo;") + '<p>Cinco músicas. Repare que o IN já elimina repetições: não é preciso DISTINCT na consulta externa.</p>'],
        ['5. Quais usuários ouviram mais músicas do que a média de reproduções por usuário?', `<p><b>Tipo:</b> subconsulta escalar dentro do HAVING. A média é 12 reproduções ÷ 5 usuários = 2,4.</p>` +
          sql('SELECT u.nome, COUNT(*) AS vezes\nFROM usuario u\nJOIN reproducao r ON r.id_usuario = u.id_usuario\nGROUP BY u.id_usuario, u.nome\nHAVING COUNT(*) > (\n  SELECT COUNT(*) / COUNT(DISTINCT id_usuario) FROM reproducao\n);') + res(['nome', 'vezes'], [['Rafaela Nunes', 3], ['Caio Moura', 3], ['Diana Alves', 3]])],
        ['6. Usando uma subconsulta no FROM, mostre o artista mais ouvido.', `<p><b>Tipo:</b> tabela derivada. A subconsulta no FROM vira uma tabela temporária, que precisa de apelido.</p>` +
          sql('SELECT t.nome, t.vezes\nFROM (\n  SELECT ar.nome, COUNT(*) AS vezes\n  FROM reproducao r\n  JOIN musica m   ON r.id_musica = m.id_musica\n  JOIN album al   ON m.id_album = al.id_album\n  JOIN artista ar ON al.id_artista = ar.id_artista\n  GROUP BY ar.nome\n) AS t\nORDER BY t.vezes DESC\nLIMIT 1;') + res(['nome', 'vezes'], [['Luedji Luna', 4]])],
      ] },
    ],
    challenges: [],
  });

  /* ---------- desnormalização para análise ---------- */
  const star = () => er({ w: 760, h: 380, minw: 600, alt: 'Esquema estrela: fato de reproduções ao centro e quatro dimensões', nodes: [
    { id: 'f', t: 'e', l: 'fato_reproducao', x: 380, y: 190 },
    { id: 'd1', t: 'e', l: 'dim_usuario', x: 130, y: 80 }, { id: 'd2', t: 'e', l: 'dim_musica', x: 630, y: 80 },
    { id: 'd3', t: 'e', l: 'dim_tempo', x: 130, y: 300 }, { id: 'd4', t: 'e', l: 'dim_artista', x: 630, y: 300 },
    { id: 'm1', t: 'a', l: 'segundos_ouvidos', x: 380, y: 290 }, { id: 'm2', t: 'a', l: 'qtd', x: 380, y: 95 },
  ], edges: [['f', 'd1', 'N', '1'], ['f', 'd2', 'N', '1'], ['f', 'd3', 'N', '1'], ['f', 'd4', 'N', '1'], ['f', 'm1'], ['f', 'm2']] });

  MODULES.push({
    id: 'n6d', acc: 'a6', short: 'Desnormalização',
    title: 'Desnormalização para análise',
    topics: [
      { g: 'Desnormalização em análise de dados', t: 'Normalizar para operar, desnormalizar para analisar', h:
        `<p>A normalização protege o banco <b>transacional</b>: cada fato fica guardado uma vez, e inserções e atualizações não criam inconsistências. Na <b>análise</b>, a prioridade muda. As consultas leem muito e escrevem pouco, e juntar oito tabelas a cada pergunta custa caro. Por isso, ambientes analíticos aceitam repetir dados de propósito.</p>` +
        T(['', 'Banco transacional (OLTP)', 'Ambiente analítico (OLAP)'], [
          ['Objetivo', 'Registrar operações com integridade', 'Responder perguntas sobre muito histórico'],
          ['Modelo', 'Normalizado (3FN)', 'Desnormalizado: esquema estrela, tabelas largas'],
          ['Operações típicas', 'Muitos INSERT e UPDATE curtos', 'Poucos SELECT grandes, com agregação'],
          ['Exemplo', 'MySQL do aplicativo de streaming', 'Data warehouse com o histórico de reproduções'],
        ]) +
        tip('Desnormalizar é uma decisão consciente, feita sobre um modelo que já foi normalizado. Não é o mesmo que nunca ter normalizado.') },
      { t: 'Esquema estrela', h:
        `<p>O <b>esquema estrela</b> é o modelo clássico de data warehouse. No centro fica a tabela <b>fato</b>, com os eventos e as medidas numéricas (cada reprodução e os segundos ouvidos). Em volta ficam as <b>dimensões</b>, que descrevem o evento: quem ouviu, o quê, quando, de qual artista. As dimensões costumam ser desnormalizadas: a dim_musica já traz o título do álbum e o nome do artista, sem precisar de mais junções.</p>` + star() +
        note('Arraste as tabelas: a estrela continua a mesma, com o fato no centro ligado a cada dimensão por uma chave.') },
      { t: 'Uma visão desnormalizada para o time de dados', h:
        `<p>Um jeito simples de desnormalizar, sem copiar dados, é uma <b>view</b> que já faz as junções. O analista consulta a view como se fosse uma única tabela larga.</p>` +
        sql(`CREATE VIEW vw_reproducao AS
SELECT r.id_reproducao, r.data_hora,
       u.nome AS usuario, u.plano,
       m.titulo AS musica, m.duracao_seg,
       al.titulo AS album, al.ano,
       ar.nome AS artista, ar.pais
FROM reproducao r
JOIN usuario u  ON r.id_usuario = u.id_usuario
JOIN musica m   ON r.id_musica = m.id_musica
JOIN album al   ON m.id_album = al.id_album
JOIN artista ar ON al.id_artista = ar.id_artista;

SELECT artista, plano, COUNT(*) AS vezes
FROM vw_reproducao
GROUP BY artista, plano;`) },
      { t: 'A tabela de features para um modelo', h:
        `<p>Modelos de aprendizado de máquina esperam uma tabela com <b>uma linha por exemplo</b> e uma coluna por característica. Para prever, por exemplo, quais usuários do plano gratuito tendem a assinar o premium, a base de treino tem uma linha por usuário:</p>` +
        sql(`SELECT u.id_usuario, u.plano,
       COUNT(r.id_reproducao)           AS reproducoes,
       ROUND(SUM(m.duracao_seg) / 60, 1) AS minutos,
       COUNT(DISTINCT al.id_artista)    AS artistas_distintos
FROM usuario u
LEFT JOIN reproducao r ON r.id_usuario = u.id_usuario
LEFT JOIN musica m     ON m.id_musica = r.id_musica
LEFT JOIN album al     ON al.id_album = m.id_album
GROUP BY u.id_usuario, u.plano;`) +
        `<p>Essa tabela larga é desnormalizada por natureza: junta, agrega e achata quatro tabelas. É o ponto de partida do Python na próxima parte.</p>` },
    ],
    examples: [],
    activities: [
      { kind: 'classify', t: 'Normalizar ou desnormalizar?', d: 'Arraste cada situação para a decisão mais adequada.', cfg: {
        choices: ['Manter normalizado', 'Desnormalizar'],
        items: [
          { t: 'Sistema de vendas com milhares de inserções e atualizações por minuto.', a: 0, why: 'Operação transacional: a normalização evita anomalias de atualização.' },
          { t: 'Painel que soma vendas por mês, loja e categoria de produto.', a: 1, why: 'Leitura analítica pesada: esquema estrela ou tabela agregada.' },
          { t: 'Cadastro de clientes cujo endereço muda com frequência.', a: 0, why: 'Atualizar em um lugar só evita endereços diferentes para o mesmo cliente.' },
          { t: 'Base de treino de um modelo de churn, uma linha por cliente.', a: 1, why: 'Modelos esperam a tabela larga, com tudo já juntado.' },
          { t: 'Relatório diário que junta oito tabelas e demora 20 minutos.', a: 1, why: 'Uma tabela pré-calculada ou materializada resolve.' },
          { t: 'Garantir que o preço de um produto seja o mesmo em todo o sistema.', a: 0, why: 'Um único lugar para o preço de tabela.' },
        ] } },
    ],
    challenges: [
      { stem: 'Em um data warehouse com esquema estrela, a tabela fato guarda:',
        opts: ['os cadastros que mudam com frequência;', 'os eventos e as medidas numéricas, com chaves para as dimensões;', 'apenas os metadados do banco;', 'as senhas dos usuários;', 'cópias de segurança das dimensões.'],
        c: 1, e: 'O fato registra o que aconteceu (uma reprodução, uma venda) e quanto (segundos, valor). As dimensões descrevem quem, o quê, quando e onde.' },
      { stem: 'Por que a desnormalização é comum em ambientes analíticos?',
        opts: ['Porque lá os dados não precisam estar corretos.', 'Porque reduz junções em consultas de leitura pesadas, aceitando redundância controlada.', 'Porque o MySQL não aceita tabelas normalizadas.', 'Porque elimina a necessidade de chaves.', 'Porque diminui o espaço em disco.'],
        c: 1, e: 'Em OLAP quase não há atualizações, então o risco das anomalias é baixo, e o ganho em leitura é alto. O espaço em disco, aliás, costuma aumentar.' },
    ],
  });
})();
