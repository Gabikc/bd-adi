'use strict';
/* Aula 4: apoio ao SELECT básico e prática no banco streaming */
(function () {
  const A11 = MODULES.find((m) => m.id === 'a11');
  const TASKS = A11.activities.find((a) => /streaming/i.test(a.t)).items;

  MODULES.push({
    id: 'n4s', acc: 'a4', short: 'Operadores',
    title: 'Operadores do WHERE',
    topics: [], examples: [],
    activities: [
      { kind: 'classify', t: 'Qual operador resolve?', d: 'Arraste cada necessidade de filtro para o operador mais adequado.', cfg: {
        choices: ['BETWEEN', 'LIKE', 'IN', 'IS NULL', '= / <>'],
        items: [
          { t: 'Músicas com duração de 200 a 260 segundos.', a: 0, why: 'Intervalo com as duas pontas incluídas.' },
          { t: 'Usuários cujo nome começa com “Ca”.', a: 1, why: "Padrão de texto: LIKE 'Ca%'." },
          { t: 'Usuários dos planos premium ou família.', a: 2, why: "Lista de valores: IN ('premium', 'familia')." },
          { t: 'Usuários que não informaram e-mail.', a: 3, why: 'Ausência de valor só se testa com IS NULL.' },
          { t: 'Artistas que não são do Brasil.', a: 4, why: "Diferença simples: pais <> 'Brasil'." },
          { t: 'Álbuns lançados em 2015, 2017 ou 2022.', a: 2, why: 'Lista de valores exatos.' },
          { t: 'Músicas cujo título termina com “Mundo”.', a: 1, why: "LIKE '%Mundo'." },
        ] } },
      { kind: 'order', t: 'A ordem das cláusulas', d: 'Arraste as cláusulas para a ordem em que são escritas num SELECT.', cfg: {
        items: ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'],
        why: 'A ordem de escrita é fixa. A ordem em que o banco processa é outra: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. Isso aparece na Aula 5.' } },
    ],
    challenges: [],
  });

  MODULES.push({
    id: 'n4p', acc: 'a4', short: 'Prática no streaming',
    title: 'Prática: povoando e consultando o streaming',
    topics: [
      { g: 'Prática no banco da disciplina', t: 'Como fazer esta prática', h:
        `<p>Use o banco <b>streaming</b> criado no exercício integrado da Aula 3. São duas etapas: primeiro manipular os dados (DML), depois escrever consultas simples (DQL).</p>` +
        boxes([['No MySQL (DBeaver)', 'Rode o script de carga abaixo depois do script de criação da Aula 3. Faça as tarefas no editor SQL.'], ['No navegador', 'O console do site já vem com a base criada e povoada. Os blocos de SQL marcados com <b>Executar</b> abrem direto nele.']]) +
        `<p>Script de carga (as tabelas “pai” primeiro, por causa das chaves estrangeiras):</p>` + sql(STREAM_DATA, { run: false }) +
        tip('Antes de cada UPDATE ou DELETE, rode um SELECT com o mesmo WHERE para ver exatamente quais linhas serão afetadas.') },
    ],
    examples: [
      { t: 'Console embutido', d: 'Escolha uma consulta na lista ou escreva a sua. A base é a mesma do console completo.', mount(el) {
        miniConsole(el, 'SELECT * FROM usuario;', { tasks: [
          ['Usuários', 'SELECT * FROM usuario;'],
          ['Músicas por duração', 'SELECT titulo, duracao_seg\nFROM musica\nORDER BY duracao_seg DESC;'],
          ['Inserir artista', "INSERT INTO artista VALUES (6, 'Banda Exemplo', 'Brasil');\nSELECT * FROM artista;"],
          ['Atualizar plano', "UPDATE usuario SET plano = 'premium' WHERE id_usuario = 1004;\nSELECT nome, plano FROM usuario;"],
          ['Excluir com FK', 'DELETE FROM artista WHERE id_artista = 1;'],
          ['Transação desfeita', 'START TRANSACTION;\nDELETE FROM reproducao;\nSELECT COUNT(*) AS restantes FROM reproducao;\nROLLBACK;\nSELECT COUNT(*) AS depois_do_rollback FROM reproducao;'],
        ] });
      } },
    ],
    activities: [
      { kind: 'qa', t: 'Parte 1 · Manipulando os dados (DML)', d: 'Escreva cada comando antes de abrir a resposta. As tarefas são feitas em sequência.', items: [
        ['1. Cadastre um artista novo, com id 6, nome e país à sua escolha.', sql("INSERT INTO artista (id_artista, nome, pais)\nVALUES (6, 'Banda Exemplo', 'Brasil');") + '<p>Listar as colunas no INSERT deixa o comando claro e não quebra se a tabela ganhar colunas novas.</p>'],
        ['2. Cadastre um álbum (id 16, ano 2025) desse artista e uma música dele (id 108, 210 segundos).', sql("INSERT INTO album VALUES (16, 'Primeiro Disco', 2025, 6);\nINSERT INTO musica VALUES (108, 'Faixa Um', 210, 16);") + '<p>A ordem importa: o álbum precisa existir antes da música que aponta para ele.</p>'],
        ['3. Registre que a usuária Vitória (1004) ouviu a música 108 agora.', sql('INSERT INTO reproducao (id_usuario, id_musica, data_hora)\nVALUES (1004, 108, NOW());') + '<p>O <code>id_reproducao</code> não é informado: o AUTO_INCREMENT gera o próximo número (13).</p>'],
        ['4. A Vitória mudou para o plano premium. Atualize.', sql("UPDATE usuario\nSET plano = 'premium'\nWHERE id_usuario = 1004;")],
        ['5. A Diana (1002) informou o e-mail diana@mail.com.', sql("UPDATE usuario\nSET email = 'diana@mail.com'\nWHERE id_usuario = 1002;")],
        ['6. Tente excluir a artista Luedji Luna (id 1). O que acontece? Por quê?', sql('DELETE FROM artista WHERE id_artista = 1;') + '<p>O banco recusa (no MySQL, erro <b>1451</b>: <i>Cannot delete or update a parent row</i>). Há álbuns que apontam para ela, e apagar a artista deixaria esses álbuns órfãos. É a integridade referencial funcionando.</p>'],
        ['7. Exclua a reprodução que você registrou na tarefa 3.', sql('DELETE FROM reproducao\nWHERE id_usuario = 1004 AND id_musica = 108;') + '<p>Filtrar pelo par usuário e música é mais seguro do que confiar que o id gerado foi 13.</p>'],
        ['8. Desafio: apague todas as reproduções dentro de uma transação, confira e desfaça.', sql('START TRANSACTION;\nDELETE FROM reproducao;\nSELECT COUNT(*) FROM reproducao;   -- 0\nROLLBACK;\nSELECT COUNT(*) FROM reproducao;   -- de volta ao total') + note('No DBeaver, desligue o modo <b>Auto-Commit</b> na barra de ferramentas para testar transações manualmente.')],
      ] },
      { kind: 'qa', t: 'Parte 2 · Consultas simples (DQL)', d: 'Oito consultas em dificuldade crescente. Escreva, execute e só depois compare.', items: TASKS.slice(1, 9) },
      { kind: 'check', t: 'Checklist da prática', cfg: { items: [
        'Inseri dados nas tabelas “pai” antes das tabelas com chave estrangeira.',
        'Todo UPDATE e todo DELETE que escrevi tem WHERE.',
        'Vi o erro de chave estrangeira ao tentar apagar uma artista com álbuns.',
        'Sei a diferença entre = NULL e IS NULL.',
        'Usei ORDER BY sempre que a ordem do resultado importava.',
      ] } },
    ],
    challenges: [
      { stem: 'Ao tentar DELETE FROM artista WHERE id_artista = 1; o MySQL devolve o erro 1451. Qual é a causa?',
        opts: ['A tabela artista está vazia.', 'Existem álbuns cuja chave estrangeira aponta para esse artista.', 'O DELETE exige LIMIT.', 'Falta o privilégio SELECT.', 'O id 1 é reservado pelo MySQL.'],
        c: 1, e: 'Integridade referencial: uma linha “pai” referenciada por outras não pode ser apagada sem antes tratar as “filhas” (ou sem uma regra ON DELETE CASCADE).' },
      { stem: 'Qual comando lista os usuários sem e-mail cadastrado?',
        opts: ["SELECT * FROM usuario WHERE email = '';", 'SELECT * FROM usuario WHERE email = NULL;', 'SELECT * FROM usuario WHERE email IS NULL;', 'SELECT * FROM usuario WHERE NOT email;', 'SELECT * FROM usuario HAVING email IS NULL;'],
        c: 2, e: 'Comparações com NULL usando = resultam em desconhecido e não trazem linhas. O teste correto é IS NULL. Texto vazio e nulo são coisas diferentes.' },
    ],
  });
})();
