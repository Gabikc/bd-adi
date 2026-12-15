'use strict';
/* =====================================================================
   Preparação do ambiente (antes da primeira aula)
   Tutoriais por sistema operacional, com checklist salvo no navegador.
   Versões conferidas em dezembro de 2026.
   ===================================================================== */
const PREP_OS = [['win', 'Windows'], ['mac', 'macOS'], ['lin', 'Linux']];
function detectOS() {
  const ua = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent || '';
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent || '')) return 'mobile';
  if (/Win/i.test(ua)) return 'win';
  if (/Mac/i.test(ua)) return 'mac';
  if (/Linux|X11/i.test(ua)) return 'lin';
  return 'win';
}
const ext = (href, label) => `<a class="dlbtn" href="${href}" target="_blank" rel="noopener">${ic('download', 15)} ${label} ${ic('ext', 13)}</a>`;
const steps = (list) => `<ol class="psteps">${list.map((s) => `<li>${s}</li>`).join('')}</ol>`;

const PREP = [
  { id: 'mysql', t: 'MySQL Server', time: '15 min', icon: 'db',
    why: 'O banco de dados que vamos usar em todas as aulas. Ele roda no seu computador como um serviço, em segundo plano.',
    refs: [
      ['Como instalar MySQL no Windows: do download à primeira tabela', 'https://www.alura.com.br/artigos/mysql-do-download-e-instalacao-ate-sua-primeira-tabela', 'Alura', 'Artigo', 'PT', 'win', 'Usa o instalador antigo: algumas telas mudaram, mas a lógica é a mesma.'],
      ['How to Install and Configure MySQL on Windows (MSI + MySQL Configurator)', 'https://phoenixnap.com/kb/install-mysql-on-windows', 'phoenixNAP', 'Artigo com telas', 'EN', 'win', 'Mostra exatamente o fluxo atual: MSI seguido do MySQL Configurator.'],
      ['Introducing the MySQL Configurator tool', 'https://blogs.oracle.com/mysql/post/introducing-the-mysql-configurator-tool', 'Blog oficial do MySQL', 'Artigo', 'EN', 'win', ''],
      ['Installing MySQL on Microsoft Windows', 'https://dev.mysql.com/doc/refman/9.7/en/windows-installation.html', 'Documentação oficial', 'Documentação', 'EN', 'win', ''],
      ['Installing MySQL on macOS Using Native Packages', 'https://dev.mysql.com/doc/refman/9.7/en/macos-installation-pkg.html', 'Documentação oficial', 'Documentação', 'EN', 'mac', 'Passo a passo do instalador .pkg, com as telas.'],
      ['MySQL: da instalação até a configuração (Windows, Linux e macOS)', 'https://www.alura.com.br/artigos/mysql-instalacao-configuracao', 'Alura', 'Artigo', 'PT', 'win mac lin', 'Cobre os três sistemas.'],
      ['Install and configure a MySQL server', 'https://ubuntu.com/server/docs/how-to/databases/install-mysql/', 'Documentação oficial do Ubuntu', 'Documentação', 'EN', 'lin', ''],
      ['How to Install MySQL on Ubuntu 24.04', 'https://linuxize.com/post/how-to-install-mysql-on-ubuntu-24-04/', 'Linuxize', 'Artigo', 'EN', 'lin', 'Inclui o mysql_secure_installation e o acesso do root.'],
      ['Como baixar e instalar o MySQL (vídeo)', 'https://youtu.be/W6l3vIsZJGQ', 'Olival Neto · YouTube', 'Vídeo', 'PT', 'win', 'Gravado em 2023, com o instalador antigo.'],
    ],
    links: [['https://dev.mysql.com/downloads/mysql/', 'Baixar o MySQL Community Server']],
    os: {
      win: steps([
        'Abra a página de download do <b>MySQL Community Server</b>. Em <i>Select Version</i>, escolha a versão marcada como <b>LTS</b> mais recente; em <i>Operating System</i>, <b>Microsoft Windows</b>.',
        'Baixe o pacote <b>MSI Installer</b> (Windows x86, 64-bit). Na página seguinte, clique em <i>No thanks, just start my download</i>: não é preciso criar conta.',
        'Execute o arquivo .msi, escolha a instalação <b>Typical</b> e, no fim, deixe marcada a opção para abrir o <b>MySQL Configurator</b>.',
        'No Configurator, mantenha os padrões (porta <code>3306</code>). Na tela de contas, defina a <b>senha do root</b> e <b>anote</b>: ela será usada no DBeaver e no Python.',
        'Mantenha <i>Configure MySQL Server as a Windows Service</i> e <i>Start the MySQL Server at System Startup</i> marcados e clique em <b>Execute</b> até concluir.',
      ]) + note('Se o instalador acusar a falta do <b>Microsoft Visual C++ Redistributable</b>, instale-o pelo site da Microsoft e rode o instalador do MySQL de novo.'),
      mac: steps([
        'Descubra o processador do seu Mac: menu da Apple → <b>Sobre este Mac</b>. Apple M1, M2, M3, M4… é <b>Apple Silicon</b>; caso contrário, é <b>Intel</b>.',
        'Na página de download, em <i>Operating System</i>, escolha <b>macOS</b> e baixe o <b>DMG Archive</b>: <i>ARM, 64-bit</i> para Apple Silicon ou <i>x86, 64-bit</i> para Intel. Clique em <i>No thanks, just start my download</i>.',
        'Abra o .dmg e dê duplo clique no instalador .pkg. Avance pelas telas com as opções padrão.',
        'No fim, o instalador pede a <b>senha do root</b>: escolha a criptografia forte (padrão), defina a senha, <b>anote</b> e deixe marcado para iniciar o servidor.',
        'Para iniciar ou parar o MySQL depois, abra <b>Ajustes do Sistema</b> e procure o painel <b>MySQL</b>, no fim da lista.',
      ]),
      lin: `<p>No Ubuntu, Debian e derivados, o MySQL está no repositório padrão:</p>` + sh('sudo apt update\nsudo apt install mysql-server\nsudo systemctl status mysql') +
        `<p>No Ubuntu, o usuário <code>root</code> do MySQL entra sem senha, apenas com <code>sudo</code>, e por isso não funciona no DBeaver. Crie um usuário com senha para usar na disciplina:</p>` +
        sh('sudo mysql') +
        sql("CREATE USER 'aluno'@'localhost' IDENTIFIED BY 'SuaSenha#2026';\nGRANT ALL PRIVILEGES ON *.* TO 'aluno'@'localhost' WITH GRANT OPTION;\nEXIT;", { run: false }) +
        note('Nas próximas etapas, use o usuário <code>aluno</code> no lugar de <code>root</code>. O repositório do Ubuntu pode trazer uma versão anterior à mais recente do site do MySQL; ela atende a disciplina sem problemas.'),
    },
    check: { win: 'Abra o menu Iniciar, digite <b>Serviços</b> e procure um serviço cujo nome começa com <b>MySQL</b> (por exemplo, MySQL84 ou MySQL97). O status deve ser <b>Em execução</b>.', mac: 'No painel MySQL dos Ajustes do Sistema, o servidor deve aparecer como <b>ativo</b> (indicador verde).', lin: 'O comando <code>sudo systemctl status mysql</code> deve mostrar <b>active (running)</b>.' },
    errors: [['Esqueci a senha do root', 'O caminho mais simples em computador pessoal é desinstalar o MySQL, apagar a pasta de dados e instalar de novo. Por isso vale anotar a senha durante a instalação.'], ['O serviço não inicia', 'Outro programa pode estar usando a porta 3306 (por exemplo, um XAMPP instalado antes). Feche-o, ou desinstale-o, e reinicie o serviço.']] },

  { id: 'dbeaver', t: 'DBeaver Community', time: '5 min', icon: 'table',
    why: 'A ferramenta visual que usaremos para escrever SQL, ver as tabelas e conferir os dados. A versão Community é gratuita.',
    refs: [
      ['Como instalar e usar o DBeaver no Windows 11', 'https://windowsreport.com/pt/?p=7752', 'Windows Report', 'Artigo', 'PT', 'win', 'Instalação e primeira conexão.'],
      ['Passos para instalar o DBeaver e o MySQL', 'https://www.dio.me/articles/passos-para-instalar-o-dbeaver-e-mysql', 'DIO', 'Artigo', 'PT', 'win mac lin', ''],
      ['Para quem usa Linux: DBeaver via Flatpak', 'https://www.dio.me/articles/para-quem-usa-linux-e-nao-conseguiu-fazer-as-aulas-de-banco-de-dados-no-formacao-net-developer', 'DIO', 'Artigo', 'PT', 'lin', 'Alternativa ao .deb e ao Snap.'],
      ['Página oficial de download e notas de versão', 'https://dbeaver.io/download/', 'DBeaver', 'Oficial', 'EN', 'win mac lin', ''],
    ],
    links: [['https://dbeaver.io/download/', 'Baixar o DBeaver Community']],
    os: {
      win: steps(['Na página de download, escolha <b>Windows (installer)</b>.', 'Execute o instalador e avance com as opções padrão.', 'Abra o DBeaver pelo menu Iniciar. Se ele perguntar sobre uma base de exemplo, pode recusar.']),
      mac: steps(['Na página de download, escolha <b>macOS Apple Silicon</b> ou <b>macOS Intel</b>, conforme o seu Mac.', 'Abra o .dmg e arraste o DBeaver para a pasta <b>Aplicativos</b>.', 'Na primeira abertura, se o macOS bloquear, clique com o botão direito no ícone e escolha <b>Abrir</b>.']),
      lin: `<p>Baixe o pacote <b>Linux Debian package</b> (.deb) e instale pelo terminal, na pasta do download:</p>` + sh('sudo apt install ./dbeaver-ce_*_amd64.deb') + `<p>Ou instale pelo Snap:</p>` + sh('sudo snap install dbeaver-ce'),
    },
    check: { all: 'O DBeaver abre e mostra o painel <b>Database Navigator</b> à esquerda.' },
    errors: [['O DBeaver está em inglês. Dá para mudar?', 'Sim: <b>Window → Preferences → User Interface → Interface language</b>. Nas aulas, os nomes dos menus aparecem em inglês, que é o padrão.']] },

  { id: 'conexao', t: 'Conectar o DBeaver ao MySQL', time: '5 min', icon: 'link',
    why: 'É aqui que confirmamos que as duas primeiras etapas funcionaram: o DBeaver precisa enxergar o servidor MySQL.',
    refs: [
      ['Create connection', 'https://dbeaver.com/docs/dbeaver/Create-Connection/', 'Documentação oficial do DBeaver', 'Documentação', 'EN', 'win mac lin', 'O assistente de nova conexão, campo a campo.'],
      ['Database driver MySQL', 'https://dbeaver.com/docs/dbeaver/Database-driver-MySQL/', 'Documentação oficial do DBeaver', 'Documentação', 'EN', 'win mac lin', 'Configurações e propriedades do driver do MySQL.'],
      ['DBeaver: guia de como gerenciar o MySQL', 'https://www.homehost.com.br/blog/tutoriais/mysql/dbeaver/', 'HomeHost', 'Artigo com telas', 'PT', 'win mac lin', 'Conexão, navegação pelas tabelas e consultas.'],
      ['Como resolver “Public Key Retrieval is not allowed” no DBeaver', 'https://www.cnelecar.com/blog/how-to-solve-the-error-public-key-retrieval-is-not-allowed-on-dbeaver/', 'cnelecar', 'Artigo', 'EN', 'win mac lin', 'O erro mais comum na primeira conexão.'],
    ],
    links: [['assets/projeto/streaming.sql', 'Baixar a base da disciplina (streaming.sql)']],
    all: steps([
      'No DBeaver, clique no ícone de <b>tomada com +</b> (<i>New Database Connection</i>), no canto superior esquerdo.',
      'Escolha <b>MySQL</b> e clique em <b>Next</b>.',
      'Preencha: <b>Server Host</b> <code>localhost</code> · <b>Port</b> <code>3306</code> · <b>Database</b> em branco · <b>Username</b> <code>root</code> (no Linux, <code>aluno</code>) · <b>Password</b> a senha definida na instalação. Marque <i>Save password</i>.',
      'Clique em <b>Test Connection</b>. Na primeira vez, o DBeaver pede para baixar o driver do MySQL: clique em <b>Download</b> (precisa de internet).',
      'Com a mensagem <i>Connected</i>, clique em <b>Finish</b>. A conexão aparece no painel da esquerda.',
      'Abra um editor SQL: selecione a conexão e aperte <kbd>Ctrl</kbd> + <kbd>]</kbd> (no Mac, <kbd>Cmd</kbd> + <kbd>]</kbd>). Digite o comando abaixo e execute com <kbd>Ctrl</kbd> + <kbd>Enter</kbd>.',
    ]) + sql('SELECT VERSION();', { run: false }) +
      `<p><b>Opcional:</b> crie já a base usada nas aulas. Baixe o <b>streaming.sql</b> (botão abaixo), abra no DBeaver (<i>File → Open File</i>) e execute o script inteiro com <kbd>Alt</kbd> + <kbd>X</kbd>.</p>`,
    check: { all: 'O <code>SELECT VERSION();</code> devolve o número da versão do MySQL.' },
    errors: [['Public Key Retrieval is not allowed', 'Clique com o botão direito na conexão → <b>Edit Connection</b> → aba <b>Driver properties</b>. Mude <code>allowPublicKeyRetrieval</code> para <code>true</code> (e, para uso local, <code>useSSL</code> para <code>false</code>). Clique em OK e conecte de novo.'], ['Access denied for user', 'Usuário ou senha errados. No Linux, lembre-se de usar o usuário <code>aluno</code> criado na etapa 1.'], ["Communications link failure / Can't connect", 'O servidor MySQL não está rodando. Volte à verificação da etapa 1 e inicie o serviço.'], ['O driver não baixa', 'A rede (por exemplo, a do laboratório) pode estar bloqueando. Tente em outra rede ou peça ajuda ao suporte.']] },

  { id: 'vscode', t: 'Visual Studio Code', time: '5 min', icon: 'code',
    why: 'O editor onde vamos escrever e rodar o código Python das Aulas 6 e 7.',
    links: [['https://code.visualstudio.com/download', 'Baixar o Visual Studio Code']],
    os: {
      win: steps(['Baixe o instalador <b>Windows · User Installer</b>.', 'Durante a instalação, marque <i>Adicionar ao PATH</i> e <i>Adicionar a ação “Abrir com Code”</i>.', 'Conclua e abra o VS Code.']),
      mac: steps(['Baixe a versão <b>Mac · Universal</b> (funciona em Apple Silicon e Intel).', 'Abra o .zip e arraste o <b>Visual Studio Code</b> para <b>Aplicativos</b>.', 'Para abrir pelo terminal com <code>code</code>: no VS Code, <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> → <i>Shell Command: Install \'code\' command in PATH</i>.']),
      lin: `<p>Baixe o pacote <b>.deb</b> e instale:</p>` + sh('sudo apt install ./code_*_amd64.deb') + `<p>Ou pelo Snap:</p>` + sh('sudo snap install code --classic'),
    },
    after: `<p>Depois de instalar, abra a aba de extensões (<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>X</kbd>), procure <b>Python</b> e instale a extensão da <b>Microsoft</b>. Ela já traz o suporte a depuração e ao autocompletar.</p>`,
    check: { all: 'A extensão <b>Python</b> aparece como instalada na aba de extensões.' },
    errors: [] },

  { id: 'python', t: 'Python e bibliotecas', time: '10 min', icon: 'python',
    why: 'Vamos ligar o Python ao MySQL para analisar os dados com pandas e criar uma interface com Streamlit.',
    links: [['https://www.python.org/downloads/', 'Baixar o Python']],
    os: {
      win: steps([
        'Instale o <b>Python install manager</b>, o instalador oficial atual para Windows: pela <b>Microsoft Store</b> (procure “Python Install Manager”) ou pela página de download do python.org.',
        'Na primeira execução, ele confere a configuração e instala a versão mais recente do Python. Aceite as sugestões.',
        'Abra um terminal novo (no VS Code: <kbd>Ctrl</kbd> + <kbd>\'</kbd>) e confira com <code>python --version</code>.',
      ]) + note('Se você preferir o instalador tradicional (.exe), marque <b>Add python.exe to PATH</b> na primeira tela. Sem isso, o comando <code>python</code> não é reconhecido.'),
      mac: steps([
        'Na página de download do python.org, baixe o instalador <b>macOS 64-bit universal2</b> (.pkg) e instale com as opções padrão.',
        'No fim, abra a pasta <b>Aplicativos → Python 3.x</b> e dê duplo clique em <b>Install Certificates.command</b>.',
        'No terminal, use sempre <code>python3</code>: confira com <code>python3 --version</code>.',
      ]),
      lin: `<p>O Python 3 já vem instalado. Instale o pip e o módulo de ambientes virtuais:</p>` + sh('python3 --version\nsudo apt install python3-pip python3-venv'),
    },
    after: `<h4>Ambiente do projeto e bibliotecas</h4><p>Crie uma pasta para a disciplina, abra-a no VS Code (<i>Arquivo → Abrir Pasta</i>) e, no terminal do VS Code, crie um <b>ambiente virtual</b> e instale as bibliotecas:</p>` +
      `<div class="ostab" data-only="win">${sh('py -m venv .venv\n.venv\\Scripts\\activate\npython -m pip install mysql-connector-python pandas sqlalchemy matplotlib streamlit')}</div>` +
      `<div class="ostab" data-only="mac lin">${sh('python3 -m venv .venv\nsource .venv/bin/activate\npython -m pip install mysql-connector-python pandas sqlalchemy matplotlib streamlit')}</div>` +
      note('O ambiente virtual (<code>.venv</code>) mantém as bibliotecas da disciplina separadas do resto do sistema. No Linux e no Python do Homebrew ele é obrigatório: sem ele, o pip recusa a instalação com o erro <i>externally-managed-environment</i>. Quando o VS Code perguntar se deve usar o ambiente <code>.venv</code>, responda que sim.'),
    check: { all: 'Com o ambiente ativado, o comando abaixo mostra <b>Tudo certo!</b>' + sh('python -c "import mysql.connector, pandas, sqlalchemy, streamlit; print(\'Tudo certo!\')"') },
    errors: [['“python” não é reconhecido como comando', 'No Windows, feche e abra o terminal (ou o VS Code) depois de instalar. Se persistir, teste <code>py --version</code>; se funcionar, use <code>py</code> no lugar de <code>python</code>.'], ['Digitar python abre a Microsoft Store', 'Em <b>Configurações → Aplicativos → Configurações avançadas de aplicativos → Aliases de execução de aplicativo</b>, desligue os itens python.exe e python3.exe e abra um terminal novo.'], ["No module named 'mysql'", 'A biblioteca foi instalada em outro Python. Ative o ambiente (<code>.venv</code>) e rode de novo o <code>python -m pip install …</code>. No VS Code, confira o interpretador no canto inferior direito.'], ['O activate dá erro de “execução de scripts desabilitada” (Windows)', 'No PowerShell, rode uma vez <code>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned</code> e tente de novo. Outra opção é trocar o terminal do VS Code para <b>Command Prompt</b>.']] },

  { id: 'brmodelo', t: 'brModelo', time: '3 min', icon: 'layers',
    why: 'A ferramenta de modelagem entidade-relacionamento das Aulas 2 e 3: desenha o diagrama e gera o script SQL.',
    links: [['https://www.brmodeloweb.com/', 'Abrir o brModelo Web'], ['https://sourceforge.net/projects/brmodelo/', 'brModelo desktop (alternativa)']],
    all: steps([
      'Use o <b>brModelo Web</b>: ele roda no navegador e não precisa de instalação.',
      'Crie uma conta gratuita com o seu e-mail e faça login.',
      'Clique para criar um novo modelo <b>conceitual</b> e teste: arraste uma entidade e um relacionamento para a área de desenho.',
    ]) + note('A versão desktop (brModelo 3.2) continua disponível e funciona sem internet, mas exige o <b>Java</b> instalado. Ela é útil em laboratórios sem acesso à web.', 'Alternativa') +
      tip('Para exercícios rápidos em sala, a <a href="#/prancheta">Prancheta E-R</a> deste site também funciona, sem cadastro.'),
    check: { all: 'Você consegue criar e salvar um modelo conceitual com uma entidade.' },
    errors: [] },

  { id: 'teste', t: 'Teste final: Python conversando com o MySQL', time: '3 min', icon: 'check',
    why: 'Junta tudo: se este teste funcionar, o seu computador está pronto para a disciplina.',
    links: [],
    all: `<p>Na pasta da disciplina, crie o arquivo <code>teste_ambiente.py</code>, troque a senha e rode no terminal do VS Code com <code>python teste_ambiente.py</code>:</p>` +
      py(`import mysql.connector

con = mysql.connector.connect(
    host="localhost",
    port=3306,
    user="root",            # no Linux: "aluno"
    password="SUA_SENHA",
)
cur = con.cursor()
cur.execute("SELECT VERSION()")
print("Conectado! Versão do MySQL:", cur.fetchone()[0])
con.close()`),
    check: { all: 'O terminal mostra <b>Conectado! Versão do MySQL: …</b>' },
    errors: [['1045 Access denied', 'Senha ou usuário errados no código. Use os mesmos dados da conexão do DBeaver.'], ["2003 Can't connect to MySQL server", 'O MySQL não está rodando. Confira a etapa 1.'], ["ModuleNotFoundError: No module named 'mysql'", 'O ambiente virtual não está ativado, ou o VS Code está usando outro Python. Veja os erros da etapa 5.']] },
];

function prepMap() {
  const { t, r, arr, cyl, fig } = IL;
  return fig(760, 236,
    r(16, 22, 170, 56, 's-box', 10) + t(101, 46, 'brModelo', 'tb') + t(101, 64, 'desenha o modelo', 'tsm') +
    arr(188, 54, 300, 84, 'a d') + t(246, 50, 'gera o SQL', 'tsm') +
    cyl(380, 62, 150, 70) + t(380, 124, 'MySQL Server', 'tb') + t(380, 168, 'guarda os dados · porta 3306', 'tsm') +
    r(574, 22, 170, 56, 's-acc', 10) + t(659, 46, 'DBeaver', 'tb') + t(659, 64, 'SQL e tabelas, visual', 'tsm') +
    arr(572, 46, 460, 78, 'a') + arr(460, 90, 572, 60) +
    r(574, 150, 170, 56, 's-acc', 10) + t(659, 174, 'VS Code + Python', 'tb') + t(659, 192, 'pandas e Streamlit', 'tsm') +
    arr(572, 164, 460, 118, 'a') + arr(460, 130, 572, 178) +
    r(16, 150, 170, 56, 's-ok', 10) + t(101, 174, 'Navegador', 'tb') + t(101, 192, 'interface do mini projeto', 'tsm') +
    arr(572, 200, 188, 200, 'd') + t(380, 222, 'o Streamlit abre a interface no navegador', 'tsm'),
    'Como as ferramentas se encaixam. O MySQL fica no centro; DBeaver e Python se conectam a ele. O brModelo desenha o modelo que vira as tabelas.');
}
function renderPreparacao(view) {
  document.title = 'Preparação do ambiente · Banco de Dados';
  const done = store.get('bdesp_prep', {});
  let os = store.get('bdesp_os', null) || detectOS();
  const mobile = os === 'mobile'; if (mobile) os = 'win';
  const mapa = prepMap();
  const count = () => PREP.filter((s) => done[s.id]).length;
  view.innerHTML = `<div class="prep" data-acc="a7">
    <header class="ahead">
      <span class="eyebrow">Antes da primeira aula</span>
      <h1>Preparação do ambiente</h1>
      <p class="blurb">Instale as ferramentas da disciplina com antecedência. São sete etapas, cerca de uma hora no total. Escolha o seu sistema operacional e marque cada etapa ao concluir: o progresso fica salvo neste navegador.</p>
    </header>
    ${mobile ? `<div class="callout trap"><b>Atenção</b><div>Parece que você está no celular ou tablet. O MySQL, o DBeaver e o Python precisam de um computador com <b>Windows, macOS ou Linux</b>; iPhone e iPad não rodam esses programas. Abra esta página no computador. Enquanto isso, o <a href="#/console">Console SQL</a> do site funciona no celular.</div></div>` : ''}
    <div class="prep-top">
      <div><span class="mini-h" style="margin:0 0 6px">Seu sistema</span><div class="seg os-seg" role="group" aria-label="Sistema operacional">${PREP_OS.map(([k, l]) => `<button aria-pressed="${k === os}" data-os="${k}">${l}</button>`).join('')}</div></div>
      <div class="prep-prog"><span class="pp-t"><b class="pp-n">${count()}</b> de ${PREP.length} etapas concluídas</span><div class="bar"><i style="width:${count() / PREP.length * 100}%"></i></div></div>
    </div>
    ${mapa}
    <div class="grid3 prep-req">${[['Computador', 'Windows 10 ou 11, macOS recente ou Linux (Ubuntu, Debian e derivados), com cerca de 3 GB livres.'], ['Permissão', 'Conta de administrador para instalar programas. Em computador do trabalho, peça ao suporte com antecedência.'], ['Internet', 'Necessária para os downloads e, na primeira conexão, para o DBeaver baixar o driver do MySQL.']].map(([a, b]) => `<div class="box"><b class="h">${a}</b><p>${b}</p></div>`).join('')}</div>
    <div class="prep-list">${PREP.map((s, i) => `
      <section class="pstep ${done[s.id] ? 'done' : ''}" id="p-${s.id}">
        <div class="pstep-h">
          <span class="pnum">${done[s.id] ? ic('check', 16) : i + 1}</span>
          <div class="pstep-t"><h2>${s.t}</h2><span class="muted">${ic(s.icon, 14)} ${s.time} · ${s.why}</span></div>
          <label class="pdone"><input type="checkbox" data-done="${s.id}" ${done[s.id] ? 'checked' : ''}> Concluído</label>
        </div>
        <div class="pstep-b">
          ${s.all || ''}
          ${s.os ? PREP_OS.map(([k]) => `<div class="ostab" data-only="${k}">${s.os[k]}</div>`).join('') : ''}
          ${s.after || ''}
          ${s.links.length ? `<div class="btnrow plinks">${s.links.map(([h, l]) => (h.startsWith('http') ? ext(h, l) : `<a class="dlbtn" href="${h}" download>${ic('download', 15)} ${l}</a>`)).join('')}</div>` : ''}
          <div class="pcheck"><b>${ic('check', 15)} Como conferir</b>${s.check.all ? `<div>${s.check.all}</div>` : PREP_OS.map(([k]) => `<div class="ostab" data-only="${k}">${s.check[k]}</div>`).join('')}</div>
          ${s.refs ? `<div class="prefs"><div class="mini-h">${ic('book', 14)} Tutoriais na internet</div><div class="pref-list">${s.refs.map(([ti, url, src, kind, lang, oses, obs]) => `<a class="pref" data-os-ref="${oses}" href="${url}" target="_blank" rel="noopener"><span class="pref-k">${kind} · ${lang}</span><b>${ti} ${ic('ext', 13)}</b><small>${src}${obs ? ' · ' + obs : ''}</small></a>`).join('')}</div></div>` : ''}
          ${s.errors.length ? `<div class="perr"><div class="mini-h">Se der problema</div>${s.errors.map((e) => qa(e[0], `<p>${e[1]}</p>`)).join('')}</div>` : ''}
        </div>
      </section>`).join('')}</div>
    <div class="prep-end ${count() === PREP.length ? 'on' : ''}"><b>${ic('check', 18)} Tudo pronto!</b><span>O seu computador está preparado. Comece pela <a href="#/aula/1">Aula 1</a>.</span></div>
    <footer>Versões e telas conferidas em dezembro de 2026. Os tutoriais externos são de outros autores e podem mostrar versões anteriores dos instaladores. Os instaladores mudam com o tempo: se algum passo estiver diferente, siga as opções padrão do instalador e confira com o teste da etapa.</footer>
  </div>`;
  const P = $('.prep', view);
  const applyOS = () => { P.dataset.os = os; $$('[data-os]', P).forEach((b) => b.setAttribute('aria-pressed', b.dataset.os === os)); $$('.ostab', P).forEach((d) => { d.hidden = !d.dataset.only.split(' ').includes(os); }); $$('[data-os-ref]', P).forEach((a) => { a.hidden = !a.dataset.osRef.split(' ').includes(os); }); };
  $$('[data-os]', P).forEach((b) => b.onclick = () => { os = b.dataset.os; store.set('bdesp_os', os); applyOS(); });
  $$('[data-done]', P).forEach((c) => c.onchange = () => {
    done[c.dataset.done] = c.checked; store.set('bdesp_prep', done);
    const sec = c.closest('.pstep'), n = PREP.findIndex((s) => s.id === c.dataset.done);
    sec.classList.toggle('done', c.checked); $('.pnum', sec).innerHTML = c.checked ? ic('check', 16) : n + 1;
    $('.pp-n', P).textContent = count(); $('.prep-prog .bar i', P).style.width = (count() / PREP.length * 100) + '%';
    $('.prep-end', P).classList.toggle('on', count() === PREP.length);
    buildSide();
  });
  applyOS();
}
const prepCount = () => { const d = store.get('bdesp_prep', {}); return PREP.filter((s) => d[s.id]).length; };
