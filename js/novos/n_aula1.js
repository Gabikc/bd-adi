'use strict';
/* Aula 1: por que banco de dados importa em dados e IA + estudo de caso */
MODULES.push({
  id: 'n1a', acc: 'a1', short: 'Dados e IA',
  title: 'Por que banco de dados importa em Análise de Dados e IA',
  topics: [
    { g: 'Por que estudar banco de dados', t: 'De onde vêm os dados que você analisa', h:
      `<p>Quase todo dado que chega a um analista nasceu dentro de um banco de dados: a venda registrada no caixa, o clique no aplicativo, a consulta marcada na clínica. Antes de virar gráfico, indicador ou modelo, esse dado foi gravado, validado e guardado por um <b>SGBD</b>.</p>` +
      flow(['Aplicação<br><small>app, ERP, site</small>', 'Banco transacional<br><small>OLTP · MySQL, PostgreSQL</small>', 'Integração<br><small>ETL / ELT</small>', 'Base analítica<br><small>OLAP · data warehouse</small>', 'BI, ciência de dados e IA']) +
      `<p>Entender como esse caminho funciona muda a qualidade da análise. Quem conhece o modelo de dados sabe por que uma junção duplicou linhas, por que há nulos numa coluna e qual tabela guarda a versão oficial de cada informação.</p>` +
      boxes([['Ler o modelo', 'Entender tabelas, chaves e relacionamentos para escolher a junção certa e não contar a mesma venda duas vezes.'], ['Consultar com SQL', 'Filtrar, juntar e agregar perto dos dados, antes de levar milhões de linhas para o Python.'], ['Desconfiar do dado', 'Restrições, nulos e integridade explicam boa parte dos problemas de qualidade que aparecem na análise.']], 'grid3') +
      tip('SQL e modelagem são o que permite conferir se o número do dashboard está certo, em vez de apenas confiar nele.') },
    { t: 'Onde o banco de dados aparece em projetos de IA', h:
      `<p>Modelos de IA consomem e produzem dados o tempo todo, e boa parte disso passa por bancos de dados.</p>` +
      boxes([['Bases de treino', 'O conjunto de treino quase sempre sai de uma consulta: juntar clientes, compras e eventos em uma tabela “larga”, uma linha por exemplo.'], ['Features e predições', 'Atributos calculados (como total gasto nos últimos 30 dias) e as predições do modelo costumam ser gravados em tabelas para uso e auditoria.'], ['Busca semântica e RAG', 'Bancos vetoriais, como o pgvector no PostgreSQL, guardam embeddings e encontram os textos mais parecidos com uma pergunta.'], ['Texto para SQL', 'Assistentes já escrevem SQL a partir de perguntas em português. Alguém ainda precisa ler a consulta e confirmar que ela responde o que foi perguntado.']]) +
      note('Esta disciplina usa o MySQL como banco relacional, o DBeaver como ferramenta visual e o Python para integrar o banco com análise e interface.', 'Ferramentas') },
  ],
  examples: [], activities: [
    { kind: 'cards', t: 'Cartões: vocabulário da aula', d: 'Toque em cada cartão para ver a definição. Tente responder antes de virar.', cfg: { cards: [
      ['Dado', 'Fato que pode ser registrado e tem significado implícito, como um nome, um valor ou uma data.'],
      ['Banco de dados', 'Coleção de dados relacionados, organizada para ser compartilhada por vários usuários e aplicações.'],
      ['SGBD', 'Software que cria, mantém e dá acesso ao banco de dados: MySQL, PostgreSQL, SQL Server, Oracle.'],
      ['Metadados', 'Dados sobre os dados: nomes de tabelas, tipos, restrições. Ficam no catálogo do SGBD.'],
      ['Transação', 'Conjunto de operações tratado como uma unidade: ou tudo acontece, ou nada acontece.'],
      ['ACID', 'Atomicidade, Consistência, Isolamento e Durabilidade: as garantias de uma transação.'],
      ['OLTP', 'Processamento transacional: muitas operações curtas de leitura e escrita, como vendas e cadastros.'],
      ['OLAP', 'Processamento analítico: poucas consultas pesadas sobre grande volume histórico, como relatórios e painéis.'],
    ] } },
  ],
  challenges: [],
});

(function () {
  /* ---------- planilha do estudo de caso ---------- */
  const H = ['Pedido', 'Data', 'Cliente', 'Telefone', 'Cidade', 'Produto', 'Preço', 'Qtd', 'Vendedor'];
  const ROWS = [
    ['1001', '03/01/2025', 'Ana Souza', '(81) 99999-1111', 'Recife', 'Fone Bluetooth', '199,90', '1', 'Carla'],
    ['1002', '03/01/2025', 'Bruno Lima', '(81) 98888-2222', 'Olinda', 'Carregador USB-C', '59,90', '2', 'Diego'],
    ['1003', '04/01/2025', 'Ana Souza', ['(81) 97777-3333', 'p1'], 'Recife', 'Capa de celular', '39,90', '1', 'Carla'],
    ['1004', '05/01/2025', ['ana souza', 'p2'], '(81) 99999-1111', 'recife', 'Fone Bluetooth', ['189,90', 'p3'], '1', 'Carla'],
    ['1005', ['32/01/2025', 'p4'], 'Carlos Melo', '(81) 96666-0000', 'Jaboatão', 'Smartwatch', '899,00', '1', 'Diego'],
    ['1006', '06/01/2025', 'Bruno Lima', '(81) 98888-2222', 'Olinda', 'Carregador USB-C', '59,90', ['dois', 'p5'], 'Diego'],
    [['1006', 'p6'], '06/01/2025', 'Dani Rocha', '(81) 95555-4444', 'Recife', 'Smartwatch', '899,00', '1', 'Carla'],
    ['1008', '07/01/2025', 'Eva Santos', '(81) 94444-5555', 'Paulista', 'Fone Bluetooth', '199,90', ['-1', 'p7'], ['???', 'p8']],
  ];
  const PROB = {
    p1: ['Inconsistência', 'A Ana Souza já tinha telefone no pedido 1001. Ao digitar de novo, ficou diferente: qual dos dois está certo?', 'Cadastrar cada cliente uma única vez, em uma tabela própria. Os pedidos apontam para o cliente pela chave.'],
    p2: ['Duplicidade', 'A mesma cliente escrita de outro jeito (“ana souza”, “recife”) vira duas clientes num relatório por nome ou por cidade.', 'Uma tabela de clientes com chave primária; o pedido guarda só o código do cliente.'],
    p3: ['Preço sem regra', 'O mesmo produto aparece com dois preços e ninguém sabe se foi desconto ou erro de digitação.', 'O preço de tabela fica no cadastro do produto; o preço praticado fica no item do pedido, com regra para descontos.'],
    p4: ['Valor fora do domínio', 'O dia 32 não existe. Uma planilha aceita qualquer texto na coluna de data.', 'A coluna com tipo DATE recusa datas inválidas (integridade de domínio).'],
    p5: ['Tipo de dado errado', 'Quantidade escrita por extenso. A soma da coluna ignora essa linha sem avisar.', 'A coluna INT só aceita números.'],
    p6: ['Identificador repetido', 'Dois pedidos diferentes com o mesmo número. Qualquer busca pelo pedido 1006 fica ambígua.', 'A chave primária impede que dois pedidos tenham o mesmo número.'],
    p7: ['Regra de negócio violada', 'Quantidade negativa numa venda. O faturamento do dia fica errado.', 'Uma restrição CHECK (qtd > 0) recusa o valor.'],
    p8: ['Referência inválida', 'Venda sem vendedor identificado: a comissão não tem a quem ser paga.', 'Uma chave estrangeira obriga o vendedor a existir no cadastro de vendedores.'],
  };
  const EVENTS = [
    ['Segunda, 18h02', 'Carla e Diego salvaram a planilha quase ao mesmo tempo. A venda que Diego registrou sumiu.', 'Controle de concorrência', 'O SGBD isola as transações: duas pessoas gravam ao mesmo tempo sem uma apagar o trabalho da outra.'],
    ['Quarta, 10h15', 'Um estagiário encaminhou a planilha, com telefones de todos os clientes, para um fornecedor.', 'Segurança e controle de acesso', 'No banco, cada usuário só vê o que precisa. Dados pessoais podem ficar fora do alcance de quem não deve vê-los (LGPD).'],
    ['Sexta, 16h40', 'O arquivo corrompeu. A última cópia era de dois meses atrás.', 'Backup e recuperação', 'O SGBD registra as transações confirmadas (durabilidade) e permite backups e restauração até um ponto no tempo.'],
  ];
  const TOT = Object.keys(PROB).length;

  MODULES.push({
    id: 'n1c', acc: 'a1', short: 'Estudo de caso',
    title: 'Estudo de caso: da planilha ao banco de dados',
    topics: [
      { g: 'Estudo de caso', t: 'O cenário: a Loja Bella', h:
        `<p>A <b>Loja Bella</b> vende eletrônicos em três lojas físicas e pelo site. Desde a abertura, todas as vendas são lançadas numa planilha compartilhada, <code>vendas.xlsx</code>, editada por seis vendedores.</p>` +
        `<p>A gerente pediu duas coisas à equipe de dados: um <b>painel de faturamento</b> por loja e por cliente e uma <b>previsão de demanda</b> para planejar o estoque do fim do ano. Ao abrir a planilha, o analista descobriu que os números não fecham.</p>` +
        `<div class="sheet-wrap"><div class="sheet-title">${ic('table', 15)} vendas.xlsx <span class="muted">· trecho da planilha</span></div><div class="sheet-scroll"><table class="sheet"><thead><tr><th></th>${H.map((h, i) => `<th><small>${'ABCDEFGHI'[i]}</small>${h}</th>`).join('')}</tr></thead><tbody>${ROWS.map((rw, ri) => `<tr><th>${ri + 2}</th>${rw.map((c) => `<td><span class="cell">${Array.isArray(c) ? c[0] : c}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` +
        `<div class="btnrow" style="margin:14px 0 18px"><a class="btn sm" href="#/aula/1/2/l">${ic('flask', 15)} Encontrar os problemas no Laboratório</a><a class="smallbtn" href="assets/caso/vendas_loja_bella.csv" download>${ic('download', 14)} Baixar a planilha (CSV)</a></div>` +
        boxes([['Sua tarefa', 'Encontrar os problemas da planilha no Laboratório e ligar cada um ao recurso do SGBD que o resolve. Há oito problemas escondidos nas linhas.'], ['Depois', 'Decidir que tipo de banco atende cada necessidade da loja e esboçar as tabelas na aba Prática.']]) +
        note('O caso fecha a aula juntando os conceitos de redundância, integridade, transações e segurança. As tabelas que você esboçar aqui serão modeladas de verdade na Aula 2.', 'Como usar') },
      { t: 'Do diagnóstico à proposta', h:
        `<p>Cada problema da planilha corresponde a um recurso que o SGBD oferece pronto.</p>` +
        T(['Problema na planilha', 'Recurso do SGBD'], [
          ['Cliente repetido com dados diferentes', 'Controle de redundância: cada fato guardado uma vez'],
          ['Data, quantidade e preço com valores absurdos', 'Tipos de dados e restrições de domínio (DATE, INT, CHECK)'],
          ['Número de pedido repetido', 'Chave primária'],
          ['Venda de vendedor inexistente', 'Chave estrangeira (integridade referencial)'],
          ['Venda perdida ao salvar ao mesmo tempo', 'Transações e controle de concorrência'],
          ['Planilha enviada para quem não devia', 'Usuários, permissões e auditoria'],
          ['Arquivo corrompido sem cópia recente', 'Durabilidade, backup e recuperação'],
        ]) +
        `<p>Uma primeira proposta de tabelas para a loja:</p>` +
        sch('cliente', ['*id_cliente', 'nome', 'telefone', 'cidade']) +
        sch('produto', ['*id_produto', 'nome', 'preco_tabela']) +
        sch('vendedor', ['*id_vendedor', 'nome', 'loja']) +
        sch('pedido', ['*id_pedido', 'data', '^id_cliente', '^id_vendedor'], ['id_cliente → cliente · id_vendedor → vendedor']) +
        sch('item_pedido', ['*^id_pedido', '*^id_produto', 'qtd', 'preco_praticado'], ['um pedido pode ter vários produtos']) +
        tip('Para o painel e a previsão, o banco transacional continua registrando as vendas, e uma cópia dos dados vai para um ambiente analítico. Assim as consultas pesadas não deixam o caixa lento.') },
    ],
    examples: [
      { t: 'Encontre os problemas da planilha', d: `Clique nas células que você acha que têm problema. São ${TOT} problemas escondidos nas linhas e mais 3 ocorrências da semana logo abaixo.`, mount(el) {
        const found = new Set(), ev = new Set();
        el.innerHTML = `<div class="sheet-wrap"><div class="sheet-title">${ic('table', 15)} vendas.xlsx <span class="muted">· editado por 6 pessoas</span></div><div class="sheet-scroll"><table class="sheet"><thead><tr><th></th>${H.map((h, i) => `<th><small>${'ABCDEFGHI'[i]}</small>${h}</th>`).join('')}</tr></thead><tbody>${ROWS.map((r, ri) => `<tr><th>${ri + 2}</th>${r.map((c) => { const v = Array.isArray(c) ? c[0] : c, p = Array.isArray(c) ? c[1] : ''; return `<td><button class="cell" data-p="${p}">${v}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></div>
          <div class="hs-status"><span class="hs-count">0 de ${TOT} problemas encontrados</span><div class="bar"><i style="width:0%"></i></div><button class="smallbtn hs-all">Mostrar todos</button></div>
          <div class="hs-detail" aria-live="polite"><span class="muted">Clique numa célula para analisar.</span></div>
          <h4 class="mini-h">Ocorrências da semana</h4>
          <div class="events">${EVENTS.map((e, i) => `<button class="event" data-e="${i}"><small>${e[0]}</small><span>${e[1]}</span><b class="ev-a">${ic('spark', 14)} ${e[2]}</b><em>${e[3]}</em></button>`).join('')}</div>`;
        const det = $('.hs-detail', el);
        const upd = () => { $('.hs-count', el).textContent = `${found.size} de ${TOT} problemas encontrados${found.size === TOT ? ' · todos!' : ''}`; $('.bar i', el).style.width = (found.size / TOT * 100) + '%'; };
        const reveal = (b, quiet) => {
          const p = b.dataset.p; const P = PROB[p];
          $$(`.cell[data-p="${p}"]`, el).forEach((x) => x.classList.add('found'));
          found.add(p); upd();
          if (!quiet) det.innerHTML = `<div class="fbcard miss"><b>${P[0]}</b><span>${P[1]}</span><span class="sol">${ic('db', 15)} <b>No banco:</b> ${P[2]}</span></div>`;
        };
        $$('.cell', el).forEach((b) => b.addEventListener('click', () => {
          if (b.dataset.p) reveal(b);
          else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); det.innerHTML = '<span class="muted">Nada de errado nesta célula. Compare com as outras linhas da mesma coluna.</span>'; }
        }));
        $('.hs-all', el).onclick = () => { $$('.cell[data-p]:not([data-p=""])', el).forEach((b) => reveal(b, true)); det.innerHTML = '<span class="muted">Todos os problemas estão marcados. Clique em uma célula marcada para ver a explicação.</span>'; $$('.event', el).forEach((e) => e.classList.add('on')); };
        $$('.event', el).forEach((e) => e.addEventListener('click', () => { e.classList.toggle('on'); ev.add(e.dataset.e); }));
      } },
    ],
    activities: [
      { kind: 'classify', t: 'Que tipo de banco para cada necessidade?', d: 'A Loja Bella cresceu. Arraste cada necessidade para a tecnologia que melhor a atende.', cfg: {
        choices: ['Relacional (MySQL, PostgreSQL)', 'Data warehouse (BigQuery, Snowflake)', 'Documentos (MongoDB)', 'Chave-valor (Redis)', 'Vetorial (pgvector, Pinecone)'],
        items: [
          { t: 'Registrar cada venda do caixa garantindo que estoque e pagamento batem.', a: 0, why: 'Operação transacional com integridade e ACID: território do banco relacional.' },
          { t: 'Painel com cinco anos de vendas, filtrado por loja, mês e categoria.', a: 1, why: 'Consultas analíticas pesadas sobre muito histórico: um data warehouse (OLAP) atende sem pesar no caixa.' },
          { t: 'Catálogo de produtos em que cada categoria tem atributos muito diferentes.', a: 2, why: 'Documentos com estrutura flexível evitam dezenas de colunas vazias.' },
          { t: 'Guardar o carrinho de compras do site e responder em milissegundos.', a: 3, why: 'Acesso por chave, em memória e muito rápido: Redis.' },
          { t: 'Chatbot que encontra a resposta nos manuais dos produtos por semelhança de sentido.', a: 4, why: 'Busca por similaridade entre embeddings: banco vetorial, base de aplicações RAG.' },
          { t: 'Cadastro de clientes e vendedores, com regras de integridade entre eles.', a: 0, why: 'Entidades com relacionamentos e restrições: modelo relacional.' },
          { t: 'Base consolidada para treinar o modelo de previsão de demanda.', a: 1, why: 'Dados históricos integrados e prontos para análise: ambiente analítico.' },
        ] } },
      { kind: 'order', t: 'Da planilha ao banco: em que ordem?', d: 'Organize as etapas de um projeto de migração da planilha para um banco de dados.', cfg: {
        items: ['Entender o negócio e as perguntas que o banco precisa responder', 'Desenhar o modelo conceitual (diagrama E-R)', 'Converter para o modelo lógico (tabelas, chaves)', 'Criar o banco no SGBD com SQL (DDL)', 'Limpar a planilha e carregar os dados (DML)', 'Consultar, analisar e integrar com Python (DQL)'],
        why: 'Essa é também a ordem da disciplina: Aula 2 (conceitual), Aula 3 (lógico e DDL), Aula 4 (DML) e Aulas 5 e 6 (consultas e Python).' } },
      { kind: 'qa', t: 'Para discutir em grupo', d: 'Pense na resposta antes de abrir.', items: [
        ['Que entidades (coisas sobre as quais vale guardar dados) você enxerga na planilha?', `<p>Cliente, produto, vendedor e pedido. Um olhar mais atento mostra também o <b>item do pedido</b> (um pedido pode ter vários produtos) e a <b>loja</b>.</p>`],
        ['Que pergunta de negócio a planilha não consegue responder com confiança hoje?', `<p>Faturamento por cliente (a mesma cliente aparece com grafias diferentes), ticket médio (quantidades inválidas), comissão por vendedor (vendas sem vendedor) e qualquer série histórica (datas inválidas).</p>`],
        ['Que regras de negócio poderiam virar restrições no banco?', ul(['Quantidade maior que zero (CHECK)', 'Preço maior que zero (CHECK)', 'Número do pedido único (PRIMARY KEY)', 'Data válida (tipo DATE)', 'Vendedor e cliente cadastrados (FOREIGN KEY)'])],
        ['Por que não basta “arrumar a planilha” uma vez?', `<p>Porque os erros voltam: nada na planilha impede que alguém digite de novo um valor inválido. O SGBD transforma as regras em restrições que valem para todo mundo, o tempo todo.</p>`],
      ] },
    ],
    challenges: [
      { stem: 'Na planilha da Loja Bella, a cliente Ana Souza aparece com dois telefones diferentes em pedidos distintos. Que problema é esse e como um banco relacional bem modelado o evita?',
        opts: ['Falha de concorrência; resolvida com transações.', 'Inconsistência causada por redundância; resolvida cadastrando o cliente uma vez e referenciando-o pela chave.', 'Falta de backup; resolvida com cópias diárias.', 'Erro de tipo de dado; resolvido com a coluna INT.', 'Problema de desempenho; resolvido com índices.'],
        c: 1, e: 'O dado foi digitado de novo e ficou diferente. Guardando o cliente em uma tabela própria, o telefone existe em um único lugar e os pedidos apontam para ele.' },
      { stem: 'Dois vendedores salvaram a planilha quase ao mesmo tempo e uma das vendas sumiu. Qual recurso do SGBD evita esse problema?',
        opts: ['Chave estrangeira', 'Controle de concorrência, que isola as transações', 'Restrição CHECK', 'Normalização', 'Metadados'],
        c: 1, e: 'O isolamento (o “I” de ACID) faz cada transação se comportar como se estivesse sozinha. As duas gravações acontecem sem que uma apague a outra.' },
      { stem: 'A gerente quer prever a demanda usando cinco anos de vendas, com consultas pesadas, sem deixar o caixa lento. Qual arquitetura atende melhor?',
        opts: ['Rodar as consultas analíticas direto no banco do caixa, no horário de pico.', 'Voltar a usar a planilha para a análise.', 'Manter o banco transacional para a operação e copiar os dados para um ambiente analítico (data warehouse).', 'Guardar as vendas em um banco chave-valor.', 'Apagar o histórico antigo para o banco ficar mais leve.'],
        c: 2, e: 'Separar OLTP (operação) de OLAP (análise) é a prática padrão: cada ambiente é otimizado para o seu tipo de carga.' },
    ],
  });
})();
