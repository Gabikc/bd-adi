'use strict';
/* Aula 5: exercícios de consultas mais complexas no streaming */
(function () {
  const A11 = MODULES.find((m) => m.id === 'a11');
  const TASKS = A11.activities.find((a) => /streaming/i.test(a.t)).items;
  const res = (h, r) => `<p class="res-l">Resultado esperado</p>` + T(h, r);

  const NEW = [
    ['16. Para cada música, mostre o título, o nome do álbum e o nome do artista.',
      `<p><b>Dica.</b> São três tabelas encadeadas: musica → album → artista. Cada JOIN liga uma FK à PK correspondente.</p>` +
      sql(`SELECT m.titulo, al.titulo AS album, ar.nome AS artista
FROM musica m
JOIN album al   ON m.id_album = al.id_album
JOIN artista ar ON al.id_artista = ar.id_artista
ORDER BY ar.nome, m.titulo;`) + '<p>São 8 linhas, uma por música. Se aparecessem mais, alguma condição de junção estaria errada.</p>'],
    ['17. Quanto tempo, em minutos, cada usuário passou ouvindo música? Do maior para o menor.',
      `<p><b>Dica.</b> A duração está em musica; quem ouviu está em reproducao. Some a duração de cada reprodução.</p>` +
      sql(`SELECT u.nome,
       ROUND(SUM(m.duracao_seg) / 60, 1) AS minutos
FROM reproducao r
JOIN usuario u ON r.id_usuario = u.id_usuario
JOIN musica m  ON r.id_musica = m.id_musica
GROUP BY u.id_usuario, u.nome
ORDER BY minutos DESC;`) + res(['nome', 'minutos'], [['Diana Alves', '12.4'], ['Rafaela Nunes', '11.1'], ['Caio Moura', '10.7'], ['Noah Prado', '5.8'], ['Vitória Lima', '4.0']])],
    ['18. Quantas reproduções vieram de cada plano?',
      sql(`SELECT u.plano, COUNT(*) AS reproducoes
FROM reproducao r
JOIN usuario u ON r.id_usuario = u.id_usuario
GROUP BY u.plano
ORDER BY reproducoes DESC;`) + res(['plano', 'reproducoes'], [['premium', 6], ['gratuito', 4], ['familia', 2]]) + note('Compare com a tarefa 11: lá contamos usuários por plano; aqui, reproduções por plano. A tabela que vai no FROM define o que está sendo contado.')],
    ['19. Monte o ranking de artistas por número de reproduções.',
      `<p><b>Dica.</b> Quatro tabelas: reproducao → musica → album → artista.</p>` +
      sql(`SELECT ar.nome, COUNT(*) AS vezes
FROM reproducao r
JOIN musica m   ON r.id_musica = m.id_musica
JOIN album al   ON m.id_album = al.id_album
JOIN artista ar ON al.id_artista = ar.id_artista
GROUP BY ar.id_artista, ar.nome
ORDER BY vezes DESC;`) + res(['nome', 'vezes'], [['Luedji Luna', 4], ['Rosalía', 3], ['Bad Bunny', 3], ['Tim Maia', 1], ['Elza Soares', 1]])],
    ['20. Liste todos os usuários e quantas vezes cada um ouviu músicas da Luedji Luna, incluindo quem nunca ouviu.',
      `<p><b>Dica.</b> “Incluindo quem nunca ouviu” pede LEFT JOIN a partir de usuario. O filtro da artista vai no ON, não no WHERE.</p>` +
      sql(`SELECT u.nome, COUNT(al.id_album) AS vezes
FROM usuario u
LEFT JOIN reproducao r ON r.id_usuario = u.id_usuario
LEFT JOIN musica m     ON m.id_musica = r.id_musica
LEFT JOIN album al     ON al.id_album = m.id_album
                      AND al.id_artista = 1
GROUP BY u.id_usuario, u.nome
ORDER BY vezes DESC;`) + res(['nome', 'vezes'], [['Diana Alves', 2], ['Rafaela Nunes', 2], ['Caio Moura', 0], ['Noah Prado', 0], ['Vitória Lima', 0]]) +
      trap('Se o filtro <code>al.id_artista = 1</code> fosse para o WHERE, as linhas com NULL seriam descartadas e quem tem zero sumiria do resultado. E <code>COUNT(al.id_album)</code>, diferente de <code>COUNT(*)</code>, ignora os nulos.')],
    ['21. Quantas reproduções houve em cada dia?',
      sql(`SELECT DATE(data_hora) AS dia, COUNT(*) AS qtd
FROM reproducao
GROUP BY DATE(data_hora)
ORDER BY dia;`) + '<p>DATE() extrai só a data de um DATETIME. São 8 dias, de 01/09 a 08/09/2025.</p>'],
    ['22. Para os álbuns com mais de uma música, mostre quantas músicas têm e a duração média.',
      sql(`SELECT al.titulo,
       COUNT(*) AS musicas,
       ROUND(AVG(m.duracao_seg), 1) AS media_seg
FROM album al
JOIN musica m ON m.id_album = al.id_album
GROUP BY al.id_album, al.titulo
HAVING COUNT(*) > 1;`) + res(['titulo', 'musicas', 'media_seg'], [['Um Corpo No Mundo', 2, '264.0'], ['MOTOMAMI', 2, '146.5']])],
    ['23. Monte uma lista única com os nomes de artistas e de usuários, com uma coluna dizendo o tipo.',
      sql(`SELECT nome, 'artista' AS tipo FROM artista
UNION ALL
SELECT nome, 'usuário' FROM usuario
ORDER BY nome;`) + '<p>As duas consultas precisam ter o mesmo número de colunas, com tipos compatíveis. O ORDER BY, no fim, vale para o resultado combinado.</p>'],
  ];

  MODULES.push({
    id: 'n5x', acc: 'a5', short: 'Exercícios',
    title: 'Exercícios: consultas com agregação e junção',
    topics: [
      { g: 'Exercícios no streaming', t: 'Como fazer estes exercícios', h:
        `<p>Continue no banco <b>streaming</b>. As tarefas 9 a 15 treinam agregação e a primeira junção; as tarefas 16 a 23 combinam várias tabelas, junção externa e operações com conjuntos.</p>` +
        boxes([['Leia o que está sendo contado', 'Antes de escrever, diga em voz alta: “uma linha do resultado é um…” (usuário, plano, artista, dia). Isso define o GROUP BY.'], ['Monte aos poucos', 'Comece pelo FROM e pelos JOINs com SELECT *; confira as linhas; só depois agrupe.'], ['Confira o total', 'Uma junção que multiplica linhas costuma ser sinal de condição de ON errada.']], 'grid3') +
        tip('Ordem de processamento: FROM e JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. É por isso que o apelido criado no SELECT funciona no ORDER BY, mas não no WHERE.') },
    ],
    examples: [
      { t: 'Console embutido', d: 'Teste cada tarefa aqui antes de abrir a resposta.', mount(el) {
        miniConsole(el, 'SELECT * FROM reproducao;', { tasks: [
          ['Reproduções', 'SELECT * FROM reproducao;'],
          ['Ponto de partida: JOIN sem agrupar', 'SELECT *\nFROM reproducao r\nJOIN usuario u ON r.id_usuario = u.id_usuario\nJOIN musica m  ON r.id_musica = m.id_musica;'],
          ['Contar por usuário', 'SELECT u.nome, COUNT(*) AS vezes\nFROM reproducao r\nJOIN usuario u ON r.id_usuario = u.id_usuario\nGROUP BY u.id_usuario, u.nome;'],
          ['LEFT JOIN com zero', 'SELECT u.nome, COUNT(r.id_reproducao) AS vezes\nFROM usuario u\nLEFT JOIN reproducao r ON r.id_usuario = u.id_usuario\nGROUP BY u.id_usuario, u.nome;'],
        ] });
      } },
    ],
    activities: [
      { kind: 'qa', t: 'Parte 1 · Agregação e primeira junção (tarefas 9 a 15)', items: TASKS.slice(9, 16) },
      { kind: 'qa', t: 'Parte 2 · Várias tabelas, junção externa e conjuntos (tarefas 16 a 23)', items: NEW },
      { kind: 'order', t: 'Em que ordem o banco processa a consulta?', d: 'Não é a ordem em que a consulta é escrita.', cfg: {
        items: ['FROM e JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'],
        why: 'Por isso o WHERE não enxerga apelidos nem agregações (o SELECT ainda não aconteceu), e o HAVING enxerga as agregações (vem depois do GROUP BY).' } },
    ],
    challenges: [
      { stem: 'A consulta SELECT u.nome, COUNT(*) FROM usuario u LEFT JOIN reproducao r ON r.id_usuario = u.id_usuario GROUP BY u.nome; mostra 1 para um usuário que nunca ouviu nada. Por quê?',
        opts: ['O LEFT JOIN cria uma reprodução falsa.', 'COUNT(*) conta a linha preenchida com NULL; o certo seria COUNT(r.id_reproducao).', 'Falta ORDER BY.', 'O GROUP BY deveria ser por r.id_usuario.', 'O LEFT JOIN deveria ser RIGHT JOIN.'],
        c: 1, e: 'O LEFT JOIN preserva o usuário com uma linha cujas colunas de reproducao são NULL. COUNT(*) conta linhas; COUNT(coluna) ignora nulos.' },
      { stem: 'Em uma consulta com JOIN entre usuario e reproducao, por que é comum agrupar por u.id_usuario, u.nome, e não só por u.nome?',
        opts: ['Porque o MySQL exige duas colunas no GROUP BY.', 'Porque dois usuários diferentes podem ter o mesmo nome; o id garante um grupo por pessoa.', 'Porque deixa a consulta mais rápida em qualquer caso.', 'Porque o nome pode ser nulo.', 'Não há diferença.'],
        c: 1, e: 'Agrupar pela chave evita juntar, por acidente, pessoas homônimas no mesmo grupo. O nome entra no GROUP BY para poder aparecer no SELECT.' },
    ],
  });
})();
