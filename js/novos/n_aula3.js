'use strict';
/* Aula 3: DCL (permissões) e exercício integrado do streaming */
MODULES.push({
  id: 'n3d', acc: 'a3', short: 'DCL',
  title: 'DCL: usuários e permissões',
  topics: [
    { g: 'DCL: controle de acesso', t: 'Quem pode fazer o quê', h:
      `<p>A <b>DCL</b> (Data Control Language) é a parte do SQL que controla o acesso: quem pode ler, inserir, alterar ou apagar dados, e quem pode criar ou destruir estruturas. Os dois comandos centrais são <code>GRANT</code> (conceder) e <code>REVOKE</code> (retirar).</p>` +
      T(['Categoria', 'Para quê', 'Comandos'], [
        ['DDL', 'Definir estruturas', 'CREATE, ALTER, DROP, TRUNCATE'],
        ['DML', 'Manipular dados', 'INSERT, UPDATE, DELETE'],
        ['DQL', 'Consultar dados', 'SELECT'],
        ['<b>DCL</b>', '<b>Controlar acesso</b>', '<b>GRANT, REVOKE</b> (e CREATE USER, no MySQL)'],
        ['TCL', 'Controlar transações', 'START TRANSACTION, COMMIT, ROLLBACK'],
      ]) +
      tip('Princípio do menor privilégio: cada usuário recebe apenas as permissões de que precisa para o seu trabalho. Um analista que só monta painéis não precisa poder apagar tabelas.') },
    { t: 'Criando usuários no MySQL', h:
      `<p>No MySQL, um usuário é identificado pelo nome <b>e</b> pelo endereço de onde ele se conecta: <code>'analista'@'localhost'</code> só entra a partir da própria máquina do servidor; <code>'analista'@'%'</code> entra de qualquer endereço.</p>` +
      sql(`-- conectado como root (ou outro administrador)
CREATE USER 'analista'@'localhost' IDENTIFIED BY 'Analise#2025';

-- trocar a senha
ALTER USER 'analista'@'localhost' IDENTIFIED BY 'NovaSenha#2026';

-- remover o usuário
DROP USER 'analista'@'localhost';`) +
      note('Um usuário recém-criado consegue se conectar, mas não enxerga nenhum banco até receber privilégios com GRANT.') },
    { t: 'GRANT e REVOKE', h:
      sql(`GRANT privilégios ON nível TO 'usuario'@'host';
REVOKE privilégios ON nível FROM 'usuario'@'host';`) +
      T(['Nível', 'Sintaxe', 'Alcance'], [
        ['Global', '<code>*.*</code>', 'Todos os bancos do servidor'],
        ['Banco', '<code>streaming.*</code>', 'Todas as tabelas do banco streaming'],
        ['Tabela', '<code>streaming.reproducao</code>', 'Só a tabela reproducao'],
        ['Coluna', '<code>SELECT (nome, plano) ON streaming.usuario</code>', 'Só as colunas indicadas'],
      ]) +
      T(['Privilégio', 'Permite'], [['SELECT', 'Consultar'], ['INSERT', 'Inserir linhas'], ['UPDATE', 'Alterar linhas'], ['DELETE', 'Excluir linhas'], ['CREATE / ALTER / DROP', 'Criar, alterar e apagar estruturas'], ['ALL PRIVILEGES', 'Tudo no nível indicado']]) +
      sql(`GRANT SELECT ON streaming.* TO 'analista'@'localhost';
GRANT INSERT ON streaming.reproducao TO 'app_streaming'@'localhost';
REVOKE INSERT ON streaming.reproducao FROM 'app_streaming'@'localhost';

-- conferir o que um usuário pode fazer
SHOW GRANTS FOR 'analista'@'localhost';`) },
    { t: 'Papéis (roles)', h:
      `<p>Quando várias pessoas têm o mesmo perfil, é mais simples criar um <b>papel</b> com os privilégios e dar o papel às pessoas. Se o perfil mudar, basta alterar o papel. Disponível a partir do MySQL 8.</p>` +
      sql(`CREATE ROLE leitura_streaming;
GRANT SELECT ON streaming.* TO leitura_streaming;

GRANT leitura_streaming TO 'analista'@'localhost', 'bi'@'localhost';
SET DEFAULT ROLE leitura_streaming TO 'analista'@'localhost', 'bi'@'localhost';`) +
      trap('Sem o <code>SET DEFAULT ROLE</code>, o papel fica concedido mas não é ativado automaticamente quando o usuário se conecta.') },
    { t: 'Perfis típicos em um projeto de dados', h:
      T(['Perfil', 'Privilégios usuais', 'Por quê'], [
        ['Administrador (DBA)', 'ALL PRIVILEGES', 'Cria bancos, usuários, faz backup e manutenção.'],
        ['Aplicação', 'SELECT, INSERT, UPDATE nas tabelas que usa', 'O sistema grava e lê, mas não deve apagar estruturas.'],
        ['Analista / BI', 'SELECT', 'Consulta e monta painéis sem risco de alterar dados.'],
        ['Engenharia de dados (ETL)', 'SELECT na origem; INSERT, CREATE em uma área de preparação', 'Copia e transforma dados para o ambiente analítico.'],
      ]) +
      note('No DBeaver, os comandos de DCL são executados no editor SQL, como qualquer outro. Para testar um usuário novo, crie uma segunda conexão com o login e a senha dele.', 'Na prática') },
  ],
  examples: [
    { t: 'Simulador de permissões', d: 'Marque e desmarque privilégios. O GRANT correspondente aparece ao lado. Depois escolha um usuário e execute comandos para ver o que o MySQL permite.', mount(el) {
      const PR = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'DROP'];
      const U = { analista: new Set(['SELECT']), app_streaming: new Set(['SELECT', 'INSERT', 'UPDATE']), root: new Set(PR) };
      const CMDS = [['SELECT', 'SELECT * FROM musica;', 'musica'], ['INSERT', "INSERT INTO reproducao (id_usuario, id_musica, data_hora) VALUES (1000, 104, NOW());", 'reproducao'], ['UPDATE', "UPDATE usuario SET plano = 'premium' WHERE id_usuario = 1004;", 'usuario'], ['DELETE', 'DELETE FROM usuario WHERE id_usuario = 1004;', 'usuario'], ['CREATE', 'CREATE TABLE teste (id INT);', 'teste'], ['DROP', 'DROP TABLE reproducao;', 'reproducao']];
      let who = 'analista'; const log = [];
      const draw = () => {
        el.innerHTML = `<div class="split"><div>
          <div class="tblwrap"><table class="perm"><thead><tr><th>Usuário</th>${PR.map((p) => `<th>${p}</th>`).join('')}</tr></thead><tbody>${Object.keys(U).map((u) => `<tr><td><code>${u}</code></td>${PR.map((p) => `<td><input type="checkbox" data-u="${u}" data-p="${p}" ${U[u].has(p) ? 'checked' : ''} ${u === 'root' ? 'disabled' : ''} aria-label="${p} para ${u}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>
          <div class="ctrl"><span class="muted">Conectado como</span><div class="seg">${Object.keys(U).map((u) => `<button aria-pressed="${u === who}" data-who="${u}">${u}</button>`).join('')}</div></div>
          <div class="cmdgrid">${CMDS.map((c, i) => `<button class="cmd" data-c="${i}"><b>${c[0]}</b><code>${esc(c[1])}</code></button>`).join('')}</div>
        </div><div>
          ${sql(Object.keys(U).filter((u) => u !== 'root').map((u) => (U[u].size ? `GRANT ${[...U[u]].join(', ')} ON streaming.* TO '${u}'@'localhost';` : `-- ${u}: nenhum privilégio`)).join('\n'), { run: false })}
          <div class="log" aria-live="polite">${log.length ? log.map((l) => `<div class="${l[0] ? 'go' : 'er'}">${l[1]}</div>`).join('') : '<div>mysql&gt; escolha um comando à esquerda</div>'}</div>
        </div></div>`;
        $$('input[data-u]', el).forEach((c) => c.onchange = () => { const s = U[c.dataset.u]; c.checked ? s.add(c.dataset.p) : s.delete(c.dataset.p); log.unshift([1, `-- ${c.checked ? 'GRANT' : 'REVOKE'} ${c.dataset.p} ON streaming.* ${c.checked ? 'TO' : 'FROM'} '${c.dataset.u}'@'localhost';`]); draw(); });
        $$('[data-who]', el).forEach((b) => b.onclick = () => { who = b.dataset.who; draw(); });
        $$('.cmd', el).forEach((b) => b.onclick = () => {
          const c = CMDS[+b.dataset.c], ok = U[who].has(c[0]);
          log.unshift([ok, ok ? `${who}&gt; ${esc(c[1])}<br>Query OK` : `${who}&gt; ${esc(c[1])}<br>ERROR 1142 (42000): ${c[0]} command denied to user '${who}'@'localhost' for table '${c[2]}'`]);
          if (log.length > 8) log.length = 8; draw();
        });
      };
      draw();
    } },
  ],
  activities: [
    { kind: 'classify', t: 'Que privilégio cada necessidade exige?', d: 'Arraste cada situação para o privilégio mínimo que ela precisa.', cfg: {
      choices: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE'],
      items: [
        { t: 'Analista que monta o painel de músicas mais ouvidas.', a: 0, why: 'Só leitura.' },
        { t: 'Aplicativo que registra cada nova reprodução.', a: 1, why: 'Cada reprodução é uma linha nova.' },
        { t: 'Rotina que corrige e-mails digitados com erro.', a: 2, why: 'Altera linhas existentes.' },
        { t: 'Processo que apaga a conta de quem pediu exclusão dos dados.', a: 3, why: 'Remove linhas.' },
        { t: 'Engenheiro de dados que precisa criar tabelas de preparação.', a: 4, why: 'Criar estruturas é privilégio de DDL.' },
        { t: 'Cientista de dados que extrai a base de treino de um modelo.', a: 0, why: 'Extrair dados é consulta: SELECT basta.' },
      ] } },
  ],
  challenges: [
    { stem: 'Qual comando permite que o usuário analista consulte todas as tabelas do banco streaming, e nada mais?',
      opts: ["GRANT ALL PRIVILEGES ON *.* TO 'analista'@'localhost';", "GRANT SELECT ON streaming.* TO 'analista'@'localhost';", "REVOKE SELECT ON streaming.* FROM 'analista'@'localhost';", "CREATE USER 'analista'@'localhost' SELECT streaming;", "GRANT SELECT, INSERT ON streaming.* TO 'analista'@'localhost';"],
      c: 1, e: 'SELECT no nível <code>streaming.*</code> dá leitura a todas as tabelas daquele banco e a nenhum outro.' },
    { stem: 'O princípio do menor privilégio recomenda que:',
      opts: ['todos os usuários usem a conta root, para evitar erros de permissão;', 'cada usuário receba apenas as permissões necessárias para o seu trabalho;', 'as permissões sejam dadas sempre no nível global;', 'nenhum usuário tenha permissão de escrita;', 'as senhas sejam iguais para facilitar o suporte.'],
      c: 1, e: 'Menos privilégios significa menos estrago possível em caso de erro ou de senha vazada.' },
    { stem: 'GRANT e REVOKE pertencem a qual categoria da linguagem SQL?',
      opts: ['DDL', 'DML', 'DQL', 'DCL', 'TCL'], c: 3, e: 'São os comandos de controle de acesso: Data Control Language.' },
  ],
});

(function () {
  const ENUN = `Uma plataforma de streaming de música quer organizar o catálogo e entender como os usuários ouvem. Cada <mark class="e">artista</mark> tem um <mark class="a">código</mark>, um <mark class="a">nome</mark> e o <mark class="a">país</mark> de origem. Um artista <mark class="r">lança</mark> <mark class="c">vários álbuns</mark>, e cada álbum pertence a <mark class="c">um único artista</mark>. Do <mark class="e">álbum</mark> guardamos <mark class="a">código</mark>, <mark class="a">título</mark> e <mark class="a">ano</mark>. Cada álbum <mark class="r">contém</mark> <mark class="c">uma ou mais músicas</mark>; cada <mark class="e">música</mark> está em <mark class="c">exatamente um álbum</mark> e tem <mark class="a">código</mark>, <mark class="a">título</mark> e <mark class="a">duração em segundos</mark>. Os <mark class="e">usuários</mark> têm <mark class="a">código</mark>, <mark class="a">nome</mark>, <mark class="a">e-mail</mark> (opcional), <mark class="a">plano</mark> (gratuito, premium ou família) e <mark class="a">data de cadastro</mark>. Toda vez que um usuário <mark class="r">ouve</mark> uma música, a plataforma registra a <mark class="a">data e a hora</mark> da reprodução. Um usuário pode ouvir <mark class="c">muitas músicas</mark>, e uma música pode ser ouvida por <mark class="c">muitos usuários</mark>, inclusive várias vezes pela mesma pessoa.`;
  const DCL = `-- Rode conectado como root, depois de criar o banco streaming
CREATE USER 'analista'@'localhost' IDENTIFIED BY 'Analise#2025';
GRANT SELECT ON streaming.* TO 'analista'@'localhost';

CREATE USER 'app_streaming'@'localhost' IDENTIFIED BY 'App#2025';
GRANT SELECT ON streaming.* TO 'app_streaming'@'localhost';
GRANT INSERT ON streaming.reproducao TO 'app_streaming'@'localhost';
GRANT INSERT, UPDATE ON streaming.usuario TO 'app_streaming'@'localhost';

SHOW GRANTS FOR 'analista'@'localhost';
SHOW GRANTS FOR 'app_streaming'@'localhost';`;

  MODULES.push({
    id: 'n3x', acc: 'a3', short: 'Exercício integrado',
    title: 'Exercício integrado: do enunciado ao banco',
    topics: [
      { g: 'Exercício integrado', t: 'Enunciado: o serviço de streaming', h:
        `<p>Este exercício percorre o projeto inteiro de um banco pequeno: modelo conceitual, modelo lógico, criação com DDL e permissões com DCL. O mesmo banco será povoado e consultado nas Aulas 4, 5 e 6.</p>` +
        `<div class="legend"><mark class="e">entidade</mark><mark class="a">atributo</mark><mark class="r">relacionamento</mark><mark class="c">cardinalidade</mark></div><blockquote class="enun">${ENUN}</blockquote>` +
        boxes([['1 · Conceitual', 'Desenhe o DER no brModelo ou no papel.'], ['2 · Lógico', 'Converta para tabelas com PK e FK.'], ['3 · Físico', 'Escreva o CREATE TABLE de cada tabela.'], ['4 · Acesso', 'Crie os usuários do analista e da aplicação.']], 'grid4') },
      { t: 'Passo 1 · Modelo conceitual', h:
        ul(['Quatro entidades: Artista, Álbum, Música e Usuário.', 'Artista <b>lança</b> Álbum (1:N) e Álbum <b>contém</b> Música (1:N).', 'Usuário <b>reproduz</b> Música (N:N), com o atributo <b>data_hora</b> no relacionamento: a data não é do usuário nem da música, é de cada vez que alguém ouviu.']) +
        qa('Ver a solução do DER', streamER() + note('Cardinalidades lidas no sentido do relacionamento: um artista lança de zero a N álbuns; cada álbum é de exatamente um artista.')) },
      { t: 'Passo 2 · Modelo lógico', h:
        T(['Elemento do E-R', 'Regra de mapeamento', 'Resultado'], [
          ['Cada entidade', 'Vira tabela; o identificador vira PK', 'artista, album, musica, usuario'],
          ['lança (1:N)', 'FK no lado N', 'album.id_artista → artista'],
          ['contém (1:N)', 'FK no lado N', 'musica.id_album → album'],
          ['reproduz (N:N com atributo)', 'Tabela própria com as duas FKs e o atributo', 'reproducao(id_usuario, id_musica, data_hora)'],
        ]) +
        sch('artista', ['*id_artista', 'nome', 'pais']) +
        sch('album', ['*id_album', 'titulo', 'ano', '^id_artista'], ['id_artista referencia artista']) +
        sch('musica', ['*id_musica', 'titulo', 'duracao_seg', '^id_album'], ['id_album referencia album']) +
        sch('usuario', ['*id_usuario', 'nome', 'email', 'plano', 'data_cadastro']) +
        sch('reproducao', ['*id_reproducao', '^id_usuario', '^id_musica', 'data_hora'], ['id_usuario referencia usuario · id_musica referencia musica']) +
        trap('Por que <code>reproducao</code> tem um id próprio? A mesma pessoa pode ouvir a mesma música várias vezes, então a PK composta (id_usuario, id_musica) se repetiria. Outra solução válida é a PK (id_usuario, id_musica, data_hora).', 'Decisão de projeto') },
      { t: 'Passo 3 · Script DDL', h:
        `<p>Crie as tabelas na ordem certa: primeiro as que não dependem de ninguém (artista, usuario), depois as que têm chave estrangeira.</p>` +
        sql(STREAM_DDL, { run: false }) +
        `<p>Para conferir no DBeaver:</p>` + sql('SHOW TABLES;\nDESCRIBE reproducao;', { run: true }) +
        tip('Melhoria possível: garantir que <code>plano</code> só aceite os três valores com <code>CHECK (plano IN (\'gratuito\', \'premium\', \'familia\'))</code>.', 'Para ir além') },
      { t: 'Passo 4 · Permissões com DCL', h:
        `<p>Dois perfis vão usar o banco: o <b>analista</b>, que só consulta, e a <b>aplicação</b>, que registra usuários e reproduções.</p>` +
        sql(DCL) +
        `<p>Teste: crie no DBeaver uma conexão com o usuário <code>analista</code> e tente um INSERT. O MySQL deve recusar com o erro <b>1142</b> (“INSERT command denied…”). Um SELECT, por outro lado, funciona.</p>` },
    ],
    examples: [
      { t: 'Monte o DER passo a passo', d: 'Avance as etapas e compare com o seu desenho. Os elementos podem ser arrastados.', mount(el) {
        renderStepper(el, { steps: [
          { t: 'Entidades', d: 'Os substantivos centrais do enunciado: artista, álbum, música e usuário.' },
          { t: 'Atributos', d: 'O identificador de cada entidade aparece sublinhado.' },
          { t: 'Relacionamentos', d: 'lança, contém e reproduz. A data e a hora pertencem ao relacionamento reproduz.' },
          { t: 'Cardinalidades', d: 'Duas relações 1:N e uma N:N.' },
        ], render: (s) => streamER(s) });
      } },
    ],
    activities: [
      { kind: 'classify', t: 'Qual regra de mapeamento?', d: 'Arraste cada elemento do modelo do streaming para a regra que o transforma em tabela.', cfg: {
        choices: ['Vira tabela própria', 'FK no lado N', 'Coluna que aceita nulo', 'Coluna NOT NULL'],
        items: [
          { t: 'A entidade Usuário', a: 0, why: 'Toda entidade vira tabela.' },
          { t: 'O relacionamento Artista lança Álbum (1:N)', a: 1, why: 'album recebe id_artista.' },
          { t: 'O relacionamento Usuário reproduz Música (N:N)', a: 0, why: 'N:N sempre vira tabela: reproducao.' },
          { t: 'O e-mail do usuário, que é opcional', a: 2, why: 'Opcional significa que pode ficar sem valor.' },
          { t: 'O relacionamento Álbum contém Música (1:N)', a: 1, why: 'musica recebe id_album.' },
          { t: 'O título da música', a: 3, why: 'Toda música precisa de título.' },
        ] } },
      { kind: 'check', t: 'Checklist de entrega', d: 'Confira o seu trabalho antes de seguir para a Aula 4.', cfg: { items: [
        'O DER tem 4 entidades, 3 relacionamentos e todas as cardinalidades.',
        'O atributo data_hora está no relacionamento reproduz, e não em Usuário ou Música.',
        'O esquema lógico tem as PKs sublinhadas e as FKs indicadas.',
        'O script DDL roda no DBeaver sem erro, na ordem certa das tabelas.',
        'SHOW TABLES lista as 5 tabelas.',
        'O usuário analista consegue fazer SELECT e recebe erro ao tentar INSERT.',
      ] } },
      { kind: 'qa', t: 'Perguntas para justificar o projeto', items: [
        ['Por que a FK entre álbum e música fica em musica, e não em album?', '<p>Porque é o lado N: cada música tem um único álbum, então cabe uma coluna <code>id_album</code> em cada linha de musica. Em album seria preciso guardar uma lista de músicas, o que fere a 1FN.</p>'],
        ['O que aconteceria se data_hora fosse um atributo de Usuário?', '<p>O usuário só poderia ter uma data e hora, sobrescrita a cada música ouvida. O histórico se perderia.</p>'],
        ['Que comando cria a restrição de plano depois que a tabela já existe?', sql("ALTER TABLE usuario\n  ADD CONSTRAINT chk_plano CHECK (plano IN ('gratuito', 'premium', 'familia'));", { run: false })],
      ] },
    ],
    challenges: [
      { stem: 'No streaming, um usuário pode ouvir a mesma música várias vezes. Por isso, a tabela reproducao NÃO pode ter como chave primária:',
        opts: ['id_reproducao', '(id_usuario, id_musica)', '(id_usuario, id_musica, data_hora)', 'um campo AUTO_INCREMENT', 'nenhuma das anteriores; qualquer uma serve'],
        c: 1, e: 'A dupla usuário e música se repete a cada nova audição da mesma faixa. Com data_hora na chave, ou com um id próprio, cada reprodução fica única.' },
      { stem: 'Em que ordem as tabelas precisam ser criadas?',
        opts: ['reproducao, musica, album, artista, usuario', 'artista, album, musica, usuario, reproducao', 'musica, album, artista, reproducao, usuario', 'Qualquer ordem: o MySQL resolve sozinho', 'usuario, reproducao, musica, album, artista'],
        c: 1, e: 'Uma tabela com FK só pode ser criada depois da tabela que ela referencia. reproducao depende de usuario e musica; musica depende de album; album depende de artista.' },
      { stem: 'O atributo data_hora da reprodução, no modelo E-R, pertence:',
        opts: ['à entidade Usuário', 'à entidade Música', 'ao relacionamento entre Usuário e Música', 'à entidade Álbum', 'a nenhum lugar; é calculado'],
        c: 2, e: 'A data e a hora só fazem sentido para o par usuário e música de uma audição. Por isso pertencem ao relacionamento.' },
    ],
  });
})();
