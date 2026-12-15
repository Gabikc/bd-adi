'use strict';
/* =====================================================================
   Organização das 7 aulas da especialização.
   Cada aula tem partes; cada parte reúne tópicos (Conceitos), exemplos
   interativos (Laboratório), atividades (Prática) e questões
   (Autoavaliação) vindos dos módulos em js/modulos e js/novos.
   Referência: ['id_do_modulo', índice] ou ['id', índice, { g: 'novo grupo' }].
   Objetos soltos também são aceitos (conteúdo criado aqui mesmo).
   ===================================================================== */
const R = (id, a, b) => Array.from({ length: b - a + 1 }, (_, i) => [id, a + i]);
const ALL = (id, kind) => { const m = MODULES.find((x) => x.id === id); return m ? m[kind].map((_, i) => [id, i]) : []; };
const PICK = (id, kind, list) => list.map((i) => [id, i]);

const AULAS = [
  { n: 1, acc: 'a1', title: 'Introdução a banco de dados', short: 'Introdução a BD',
    blurb: 'Por que os dados vivem em bancos, o que um SGBD garante e onde isso aparece em projetos de análise e IA. A aula fecha com um estudo de caso.',
    goals: ['Explicar o papel do banco de dados e do SGBD num fluxo de dados', 'Ligar problemas comuns de planilhas aos recursos do SGBD: transações, integridade, controle de acesso', 'Distinguir bancos transacionais, analíticos e outros tipos (documentos, chave-valor, vetorial)'],
    parts: [
      { t: 'Banco de dados e SGBD', d: 'Por que estudar BD, o que é um banco de dados, o que um SGBD faz e as garantias ACID.',
        topics: [...ALL('n1a', 'topics'), ['a1', 2, { g: 'Por que estudar banco de dados' }], ...R('a2', 0, 4), ['n1x', 0], ...R('a2', 5, 10), ['n1x', 1], ['a1', 4, { g: 'Referências' }], ['n1x', 2]],
        examples: [['a1', 0], ['a2', 0], ['a2', 1]],
        activities: [['n1a', 0], ['a1', 0], ['a2', 0], ['a2', 1], ['a1', 1], ['a2', 2]],
        checks: [...ALL('a1', 'challenges'), ...ALL('a2', 'challenges'), ...ALL('n1x', 'challenges')] },
      { t: 'Estudo de caso: Loja Bella', d: 'Uma planilha de vendas cheia de problemas e a proposta de um banco de dados.',
        topics: ALL('n1c', 'topics'), examples: ALL('n1c', 'examples'), activities: ALL('n1c', 'activities'), checks: ALL('n1c', 'challenges') },
    ] },
  { n: 2, acc: 'a2', title: 'Modelagem entidade-relacionamento', short: 'Modelo E-R',
    blurb: 'Como transformar a descrição de um negócio em um diagrama: entidades, atributos, relacionamentos e cardinalidades, com três estudos práticos.',
    goals: ['Identificar entidades, atributos e relacionamentos em um enunciado', 'Definir cardinalidades mínima e máxima', 'Usar os casos especiais: auto-relacionamento, ternário, generalização, entidade fraca e agregação'],
    parts: [
      { t: 'O modelo entidade-relacionamento', d: 'Entidades, atributos, relacionamentos, cardinalidades e os casos especiais.',
        topics: ALL('a3', 'topics'),
        examples: [...ALL('a3', 'examples'), { t: 'Prancheta E-R', d: 'Desenhe o seu próprio diagrama: adicione elementos, ligue, arraste e defina as cardinalidades. Também está no menu Ferramentas.', mount(el) { renderPrancheta(el); } }],
        activities: [...ALL('a3', 'activities'), { kind: 'cards', t: 'Cartões: notação do modelo E-R', d: 'Tente lembrar o símbolo e o significado antes de virar.', cfg: { cards: [
          ['Entidade', 'Retângulo. Algo do mundo real sobre o qual se guardam dados: Aluno, Livro, Pedido.'],
          ['Relacionamento', 'Losango. Associação entre entidades: Aluno <i>cursa</i> Disciplina.'],
          ['Atributo identificador', 'Elipse com o nome sublinhado. Distingue cada ocorrência da entidade.'],
          ['Atributo multivalorado', 'Elipse dupla. Pode ter vários valores: os telefones de um cliente.'],
          ['Atributo derivado', 'Elipse tracejada. Calculado a partir de outro: idade a partir da data de nascimento.'],
          ['Cardinalidade (0,N)', 'Opcional e muitos: pode não haver nenhuma ocorrência associada, ou várias.'],
          ['Entidade fraca', 'Retângulo duplo. Só se identifica com a ajuda de outra entidade: Dependente de Funcionário.'],
          ['Generalização', 'Triângulo ou círculo que liga uma entidade genérica às especializações: Pessoa → Física, Jurídica.'],
        ] } }],
        checks: ALL('a3', 'challenges') },
      { t: 'Prática guiada: Biblioteca', d: 'Um enunciado resolvido passo a passo, do texto ao DER completo.',
        topics: R('a4', 0, 7), examples: ALL('a4', 'examples'), activities: ALL('a4', 'activities'), checks: ALL('a4', 'challenges') },
      { t: 'Prática: Locadora e Hospital', d: 'Dois enunciados longos para modelar e comparar com a solução.',
        topics: ALL('a5p', 'topics'), examples: ALL('a5p', 'examples'), activities: ALL('a5p', 'activities'), checks: ALL('a5p', 'challenges') },
    ] },
  { n: 3, acc: 'a3', title: 'Modelo relacional, DDL e DCL', short: 'Relacional, DDL e DCL',
    blurb: 'Do diagrama às tabelas: chaves e restrições, regras de mapeamento, criação do banco com SQL e controle de acesso com usuários e permissões.',
    goals: ['Converter um diagrama E-R em esquema relacional', 'Criar tabelas com restrições usando DDL no MySQL', 'Criar usuários e conceder privilégios com DCL'],
    parts: [
      { t: 'Modelo relacional', d: 'Relações, tuplas, chaves e restrições de integridade.',
        topics: R('a5l', 0, 4), examples: [], activities: [['a5l', 1]], checks: PICK('a5l', 'challenges', [0, 1, 2]) },
      { t: 'Mapeamento E-R → relacional', d: 'As regras que transformam cada elemento do diagrama em tabelas.',
        topics: R('a5l', 11, 20), examples: [['a5l', 1], ['a5l', 2]], activities: [['a5l', 2], ['a5l', 4]], checks: PICK('a5l', 'challenges', [8, 9, 10, 11, 12, 13]) },
      { t: 'SQL: DDL e DCL', d: 'Tipos de dados, CREATE, ALTER, DROP, restrições, usuários e permissões.',
        topics: [...ALL('a9', 'topics'), ...ALL('n3d', 'topics')], examples: [...ALL('a9', 'examples'), ...ALL('n3d', 'examples')],
        activities: [...ALL('a9', 'activities'), ...ALL('n3d', 'activities')], checks: [...ALL('a9', 'challenges'), ...ALL('n3d', 'challenges')] },
      { t: 'Exercício integrado', d: 'O banco do streaming: do enunciado ao DER, às tabelas, ao script e às permissões.',
        topics: ALL('n3x', 'topics'), examples: ALL('n3x', 'examples'), activities: ALL('n3x', 'activities'), checks: ALL('n3x', 'challenges') },
    ] },
  { n: 4, acc: 'a4', title: 'SQL: manipulação e consultas simples', short: 'DML e SELECT',
    blurb: 'INSERT, UPDATE e DELETE com segurança e as primeiras consultas com SELECT, praticadas no banco do streaming.',
    goals: ['Inserir, alterar e excluir dados respeitando as restrições', 'Escrever consultas com filtros, operadores e ordenação', 'Usar transações para desfazer alterações'],
    parts: [
      { t: 'DML: inserir, atualizar, excluir', d: 'INSERT, UPDATE, DELETE, AUTO_INCREMENT e o cuidado com o WHERE.',
        topics: R('a10', 0, 5), examples: ALL('a10', 'examples'), activities: [['a10', 0], ['a10', 1]], checks: ALL('a10', 'challenges') },
      { t: 'Consultas simples (DQL)', d: 'SELECT, WHERE, operadores, ORDER BY e DISTINCT.',
        topics: R('a11', 0, 7), examples: [['a11', 0]], activities: ALL('n4s', 'activities'), checks: PICK('a11', 'challenges', [0, 1, 2, 7]) },
      { t: 'Prática no streaming', d: 'Povoar, alterar e consultar o banco criado na Aula 3.',
        topics: ALL('n4p', 'topics'), examples: ALL('n4p', 'examples'), activities: ALL('n4p', 'activities'), checks: ALL('n4p', 'challenges') },
    ] },
  { n: 5, acc: 'a5', title: 'SQL: agregação e junções', short: 'Agregação e junções',
    blurb: 'Funções de agregação, GROUP BY e HAVING, junções internas e externas e operações com conjuntos, com exercícios de dificuldade crescente.',
    goals: ['Resumir dados com agregação e agrupamento', 'Combinar tabelas com INNER JOIN e LEFT JOIN', 'Explicar a ordem de processamento de uma consulta'],
    parts: [
      { t: 'Agregação e agrupamento', d: 'COUNT, SUM, AVG, MIN, MAX, GROUP BY e HAVING.',
        topics: R('a11', 8, 11), examples: [['a11', 1]], activities: [['a11', 0], ['a11', 1]], checks: PICK('a11', 'challenges', [3, 4, 5, 6, 9]) },
      { t: 'Junções e conjuntos', d: 'Junção interna e externa, UNION, INTERSECT e EXCEPT.',
        topics: [['a11', 12], ...R('a14', 0, 6)], examples: ALL('a14', 'examples'), activities: [['a14', 0]], checks: [['a11', 8], ...ALL('a14', 'challenges')] },
      { t: 'Exercícios', d: 'Quinze consultas no streaming, da contagem simples à junção de quatro tabelas.',
        topics: ALL('n5x', 'topics'), examples: ALL('n5x', 'examples'), activities: [...ALL('n5x', 'activities'), ['a14', 1], ['a11', 3]], checks: ALL('n5x', 'challenges') },
      { t: 'Para ir além: álgebra relacional', d: 'Os operadores formais por trás do SELECT: seleção, projeção, junção, divisão.', extra: true,
        topics: R('a5l', 5, 10), examples: [['a5l', 0]], activities: [['a5l', 0], ['a5l', 3], ['a5l', 5]], checks: PICK('a5l', 'challenges', [3, 4, 5, 6, 7]) },
    ] },
  { n: 6, acc: 'a6', title: 'Subconsultas, normalização e Python', short: 'Subconsultas e Python',
    blurb: 'Consultas dentro de consultas, quando normalizar e quando desnormalizar para análise, e como levar os dados do MySQL para o Python.',
    goals: ['Escrever subconsultas escalares, com IN e com EXISTS', 'Aplicar as formas normais e justificar uma desnormalização', 'Conectar o Python ao MySQL com segurança e analisar os dados no pandas'],
    parts: [
      { t: 'Subconsultas e funções', d: 'Subconsultas escalares, IN, ANY, ALL, EXISTS e funções de texto, número e data.',
        topics: ALL('a13', 'topics'), examples: [...ALL('a13', 'examples'), ...ALL('n6q', 'examples')], activities: [...ALL('a13', 'activities'), ...ALL('n6q', 'activities')], checks: ALL('a13', 'challenges') },
      { t: 'Normalização e desnormalização', d: 'Dependências funcionais, formas normais e o esquema estrela.',
        topics: [...ALL('fn', 'topics'), ...ALL('n6d', 'topics')], examples: ALL('fn', 'examples'), activities: [...ALL('fn', 'activities'), ...ALL('n6d', 'activities')], checks: [...ALL('fn', 'challenges'), ...ALL('n6d', 'challenges')] },
      { t: 'Integração com Python', d: 'mysql-connector, SQLAlchemy, pandas e os cuidados com segurança.',
        topics: ALL('n6py', 'topics'), examples: ALL('n6py', 'examples'), activities: ALL('n6py', 'activities'), checks: ALL('n6py', 'challenges') },
    ] },
  { n: 7, acc: 'a7', title: 'Mini projeto e tira-dúvidas', short: 'Mini projeto',
    blurb: 'Uma aplicação com uma tabela no MySQL e interface em Streamlit, do script ao app funcionando, mais uma revisão geral da disciplina.',
    goals: ['Aplicar DDL, DML e DQL em um projeto completo', 'Construir uma interface simples conectada ao banco', 'Revisar os conceitos centrais da disciplina'],
    parts: [
      { t: 'Mini projeto', d: 'O desafio, o roteiro, o código-base e os critérios de avaliação.',
        topics: ALL('n7', 'topics'), examples: ALL('n7', 'examples'), activities: [['n7', 0]], checks: [] },
      { t: 'Tira-dúvidas e revisão', d: 'Problemas frequentes ao rodar o projeto e uma revisão de toda a disciplina.',
        topics: [], examples: [],
        activities: [['n7', 1], { kind: 'cards', t: 'Revisão geral em cartões', d: 'Um conceito central de cada aula.', cfg: { cards: [
          ['SGBD', 'Software que gerencia o banco: controla acesso, concorrência, integridade e recuperação. Aula 1.'],
          ['Cardinalidade', 'Quantas ocorrências de uma entidade se associam a uma ocorrência da outra: (mínimo, máximo). Aula 2.'],
          ['Chave estrangeira', 'Coluna que aponta para a PK de outra tabela e garante a integridade referencial. Aula 3.'],
          ['Mapeamento N:N', 'Vira uma tabela própria com as chaves das duas entidades. Aula 3.'],
          ['GRANT', 'Concede privilégios a um usuário: GRANT SELECT ON banco.* TO usuário. Aula 3.'],
          ['UPDATE sem WHERE', 'Altera todas as linhas da tabela. Sempre teste o WHERE com um SELECT antes. Aula 4.'],
          ['WHERE × HAVING', 'WHERE filtra linhas antes de agrupar; HAVING filtra grupos depois. Aula 5.'],
          ['LEFT JOIN', 'Mantém todas as linhas da tabela da esquerda, com NULL onde não há par. Aula 5.'],
          ['EXISTS', 'Verdadeiro se a subconsulta devolve alguma linha. Muito usado em subconsultas correlacionadas. Aula 6.'],
          ['3FN', 'Nenhum atributo não chave depende de outro atributo não chave (sem dependência transitiva). Aula 6.'],
          ['Parâmetros (%s)', 'Valores enviados separados do SQL, o que impede SQL injection. Aula 6.'],
          ['commit()', 'Confirma a transação aberta pelo Python. Sem ele, o INSERT não é gravado. Aulas 6 e 7.'],
        ] } }],
        checks: [['n1c', 0], ['a2', 0], ['a3', 2], ['a5l', 8], ['a9', 2], ['n3d', 0], ['a10', 1], ['a11', 3], ['a14', 1], ['a13', 5], ['fn', 2], ['n6py', 0], ['n6d', 1]] },
    ] },
];

const EXTRA = { n: '+', id: 'extra', acc: 'ax', title: 'SQL procedural', short: 'SQL procedural', complementar: true,
  blurb: 'Views, procedures, functions e triggers: objetos que ficam guardados no próprio banco. Material de aprofundamento, fora das sete aulas.',
  goals: ['Criar e usar views', 'Escrever procedures e functions com variáveis, condições e laços', 'Automatizar regras com triggers'],
  parts: [
    { t: 'Views', d: 'Consultas guardadas com nome.', topics: R('a15', 0, 1), examples: [['a15', 2]], activities: [], checks: PICK('a15', 'challenges', [0, 1]) },
    { t: 'Procedures e functions', d: 'Blocos, variáveis, IF, CASE e laços.', topics: R('a15', 2, 8), examples: [['a15', 0], ['a15', 1]], activities: [], checks: PICK('a15', 'challenges', [2, 3, 4, 5, 6]) },
    { t: 'Triggers e atividades', d: 'Gatilhos com OLD, NEW, BEFORE e AFTER, e atividades resolvidas.', topics: R('a15', 9, 12), examples: [['a15', 3]], activities: ALL('a15', 'activities'), checks: PICK('a15', 'challenges', [7, 8, 9]) },
  ] };
