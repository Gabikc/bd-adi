'use strict';
/* =====================================================================
   Ilustrações (SVG) da Aula 1 e tópicos novos de apoio.
   Desenhadas com as cores do tema: funcionam no claro e no escuro.
   Os pacotes animados param para quem prefere menos movimento.
   ===================================================================== */
const IL = (() => {
  const t = (x, y, s, c = 't', a = 'middle') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${s}</text>`;
  const r = (x, y, w, h, c = 's-box', rx = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`;
  const arr = (x1, y1, x2, y2, c = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8, W = 4.5, bx = x2 - L * Math.cos(a), by = y2 - L * Math.sin(a);
    const p1 = [bx + W * Math.sin(a), by - W * Math.cos(a)].map((v) => v.toFixed(1)), p2 = [bx - W * Math.sin(a), by + W * Math.cos(a)].map((v) => v.toFixed(1));
    return `<g class="arw ${c}"><line x1="${x1}" y1="${y1}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/><polygon points="${x2},${y2} ${p1} ${p2}"/></g>`;
  };
  const cyl = (cx, y, w, h, c = 's-acc') => { const rx = w / 2, ry = Math.min(10, h * 0.2); return `<g class="${c}"><path d="M${cx - rx} ${y} v${h} a${rx} ${ry} 0 0 0 ${w} 0 v${-h}"/><ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${ry}"/><path class="cl" d="M${cx - rx} ${y + h / 2} a${rx} ${ry} 0 0 0 ${w} 0"/></g>`; };
  const file = (x, y, w, h, c = 's-box') => `<g class="${c}"><path d="M${x} ${y} h${w - 14} l14 14 v${h - 14} h${-w} z"/></g><path class="fold" d="M${x + w - 14} ${y} v14 h14"/>`;
  const person = (cx, cy, c = 's-acc') => `<g class="${c}"><circle cx="${cx}" cy="${cy - 10}" r="7.5"/><path d="M${cx - 13} ${cy + 13} a13 12 0 0 1 26 0 z"/></g>`;
  const pkt = (path, dur = 2.8, begin = 0, c = 'pkt') => `<circle r="4.5" class="${c}" visibility="hidden"><set attributeName="visibility" to="visible" begin="${begin}s" fill="freeze"/><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/></circle>`;
  const fig = (w, h, body, cap, alt) => `<figure class="il"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt || cap.replace(/<[^>]+>/g, ''))}" xmlns="http://www.w3.org/2000/svg">${body}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
  const ent = (x, y, w, h, l) => r(x, y, w, h, 's-acc', 3) + t(x + w / 2, y + h / 2 + 4.5, l, 'th');
  const dia = (cx, cy, w, h, l) => `<polygon class="s-rel" points="${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}"/>` + t(cx, cy + 4, l, 'trel');
  return { t, r, arr, cyl, file, person, pkt, fig, ent, dia };
})();

(function () {
  const { t, r, arr, cyl, file, person, pkt, fig, ent, dia } = IL;

  /* ---------- 1. Conceitual, lógico e físico ---------- */
  const F_NIVEIS = fig(760, 262,
    // painéis
    [10, 265, 520].map((x) => r(x, 40, 230, 178, 's-box', 12)).join('') +
    t(125, 27, '1 · Conceitual', 'th') + t(380, 27, '2 · Lógico', 'th') + t(635, 27, '3 · Físico', 'th') +
    t(125, 240, 'O quê guardar', 'tm') + t(125, 255, 'independe do SGBD', 'tm') +
    t(380, 240, 'Como organizar em tabelas', 'tm') + t(380, 255, 'depende do modelo relacional', 'tm') +
    t(635, 240, 'Como armazenar', 'tm') + t(635, 255, 'depende do SGBD (MySQL)', 'tm') +
    // conceitual: mini DER
    `<line class="ln2" x1="92" y1="128" x2="175" y2="128"/>` + `<line class="ln2" x1="58" y1="112" x2="58" y2="90"/><line class="ln2" x1="205" y1="112" x2="205" y2="90"/>` +
    `<ellipse class="s-att" cx="58" cy="80" rx="28" ry="12"/>` + t(58, 84, 'nome', 'tsm') + `<ellipse class="s-att" cx="205" cy="80" rx="26" ry="12"/>` + t(205, 84, 'data', 'tsm') +
    ent(22, 112, 70, 32, 'Cliente') + dia(134, 128, 54, 34, 'faz') + ent(175, 112, 60, 32, 'Pedido') +
    t(105, 120, '1', 'tcard') + t(165, 120, 'N', 'tcard') + t(125, 190, 'diagrama E-R', 'tm') +
    // lógico: esquemas
    r(282, 62, 196, 54, 's-acc', 8) + t(296, 82, 'cliente', 'tb', 'start') + t(296, 102, '<tspan class="pk">id_cliente</tspan>, nome', 'mono', 'start') +
    r(282, 132, 196, 64, 's-acc', 8) + t(296, 152, 'pedido', 'tb', 'start') + t(296, 171, '<tspan class="pk">id_pedido</tspan>, data,', 'mono', 'start') + t(296, 187, '<tspan class="fkc">id_cliente</tspan> → cliente', 'mono', 'start') +
    `<path class="ln2 acc" d="M478 182 C 500 182, 500 92, 478 92"/>` +
    // físico: disco e DDL
    cyl(562, 76, 60, 74) + t(562, 180, 'arquivos', 'tsm') + t(562, 194, 'e páginas', 'tsm') +
    t(604, 84, 'CREATE TABLE pedido', 'mono', 'start') + t(604, 100, '( id_pedido INT,', 'mono', 'start') + t(604, 116, '  id_cliente INT,', 'mono', 'start') + t(604, 132, '  ... );', 'mono', 'start') +
    r(606, 150, 130, 26, 's-ok', 6) + t(671, 167, 'índice idx_cliente', 'tsm') +
    arr(243, 129, 262, 129, 'a') + arr(498, 129, 517, 129, 'a'),
    'Os três níveis do projeto de um banco de dados. Cada nível detalha o anterior: do <b>que</b> guardar até <b>como</b> o SGBD grava no disco.');

  /* ---------- 2. Sistemas de arquivos ---------- */
  const col = (cx, dep, sis, arq, l1, l2, bad) => t(cx, 22, dep, 'th') + r(cx - 72, 34, 144, 36, 's-box', 8) + t(cx, 57, sis, 'tsm') + arr(cx, 72, cx, 96) +
    file(cx - 78, 100, 156, 92, bad ? 's-file bad' : 's-file') + t(cx - 66, 120, arq, 'mono b', 'start') + t(cx - 66, 146, l1, 'mono', 'start') + t(cx - 66, 164, l2, bad ? 'mono badt' : 'mono', 'start');
  const F_ARQ = fig(760, 290,
    col(130, 'Vendas', 'sistema de vendas', 'clientes.xls', 'Ana Souza', '(81) 99999-1111') +
    col(380, 'Financeiro', 'sistema financeiro', 'cadastro_fin.csv', 'ANA SOUZA', '(81) 97777-3333', true) +
    col(630, 'Logística', 'sistema de entregas', 'entregas.txt', 'Ana S.', 'Rua das Flores, 10') +
    [255, 505].map((x) => `<line class="ln2 dash" x1="${x}" y1="30" x2="${x}" y2="196"/><circle cx="${x}" cy="146" r="11" class="s-bad"/>` + t(x, 151, '✕', 'badt b')).join('') +
    r(20, 214, 230, 62, 's-warn', 10) + t(135, 238, 'Redundância', 'tb') + t(135, 258, 'o mesmo cliente em 3 arquivos', 'tsm') +
    r(265, 214, 230, 62, 's-bad', 10) + t(380, 238, 'Inconsistência', 'tb') + t(380, 258, 'dois telefones: qual vale?', 'tsm') +
    r(510, 214, 230, 62, 's-warn', 10) + t(625, 238, 'Isolamento', 'tb') + t(625, 258, 'sistemas que não conversam', 'tsm'),
    'Antes do banco de dados: cada setor com o seu programa e os seus arquivos. O mesmo cliente aparece três vezes, com dados diferentes.');

  /* ---------- 3. Compartilhamento: SGBD no centro ---------- */
  const apps = [[95, 'Vendas'], [285, 'Financeiro'], [475, 'Logística'], [665, 'Análise de dados']];
  const tops = [300, 350, 410, 460];
  const F_COMP = fig(760, 300,
    apps.map(([cx, l], i) => r(cx - 75, 16, 150, 40, 's-box', 8) + t(cx, 41, l, 't') + `<path class="ln2" id="cp${i}" d="M${cx} 58 L${tops[i]} 118"/>` + arr(tops[i] - (tops[i] - cx) * 0.08, 112, tops[i], 118)).join('') +
    apps.map(([cx], i) => pkt(`M${cx} 58 L${tops[i]} 118`, 2.4, i * 0.6) + pkt(`M${tops[i]} 118 L${cx} 58`, 2.4, i * 0.6 + 1.2, 'pkt2')).join('') +
    r(240, 120, 280, 54, 's-acc', 10) + t(380, 143, 'SGBD', 'th') + t(380, 162, 'controla acesso, regras e concorrência', 'tsm') +
    arr(380, 176, 380, 200, 'a') + cyl(380, 210, 170, 46) + t(380, 251, 'banco de dados', 'tb') +
    t(380, 288, 'cliente Ana Souza · (81) 99999-1111 → uma única cópia, usada por todos', 'tm'),
    'Com o banco de dados, os dados ficam guardados uma única vez e todos os sistemas os acessam por meio do SGBD.');

  /* ---------- 4. Mini-mundo → banco de dados ---------- */
  const F_MINI = fig(760, 220,
    r(10, 20, 250, 180, 's-box', 12) + t(135, 44, 'Mini-mundo (mundo real)', 'th') +
    person(60, 100) + t(60, 132, 'clientes', 'tsm') +
    `<g class="s-acc"><rect x="112" y="78" width="48" height="36" rx="4"/><path d="M106 80 L136 60 L166 80 z"/></g>` + t(136, 132, 'loja', 'tsm') +
    `<g class="s-acc"><rect x="190" y="86" width="40" height="28" rx="3"/><path d="M190 94 h40"/></g>` + t(210, 132, 'produtos', 'tsm') +
    t(135, 166, '“A Ana comprou um fone', 'tm') + t(135, 182, 'no dia 3 de janeiro.”', 'tm') +
    arr(270, 110, 330, 110, 'a') + t(300, 96, 'modelo', 'tsm') + t(300, 128, 'de dados', 'tsm') +
    r(340, 20, 410, 180, 's-box', 12) + t(545, 44, 'Banco de dados (representação)', 'th') +
    r(358, 60, 120, 82, 's-acc', 6) + t(370, 78, 'cliente', 'tb', 'start') + t(370, 98, '1 · Ana', 'mono', 'start') + t(370, 116, '2 · Bruno', 'mono', 'start') +
    r(490, 60, 120, 82, 's-acc', 6) + t(502, 78, 'produto', 'tb', 'start') + t(502, 98, '7 · Fone', 'mono', 'start') + t(502, 116, '8 · Capa', 'mono', 'start') +
    r(622, 60, 116, 82, 's-acc', 6) + t(634, 78, 'pedido', 'tb', 'start') + t(634, 98, '1 · 7 · 03/01', 'mono', 'start') +
    t(545, 172, 'mudou no mundo real → muda no banco', 'tm'),
    'O banco de dados representa uma parte do mundo real, o <b>mini-mundo</b>. O modelo de dados decide como essa realidade vira estrutura.');

  /* ---------- 5. SGBD por dentro ---------- */
  const mods = [['Processador de consultas', 'interpreta e otimiza o SQL'], ['Controle de acesso', 'usuários e permissões'], ['Gerenciador de transações', 'concorrência e recuperação'], ['Gerenciador de armazenamento', 'buffer, arquivos e índices'], ['Catálogo', 'metadados: tabelas, tipos, regras']];
  const F_SGBD = fig(760, 330,
    // usuários
    r(18, 48, 120, 40, 's-box', 8) + t(78, 73, 'Aplicação', 't') +
    person(48, 168) + t(90, 166, 'Analista', 't', 'start') + t(90, 182, 'SQL', 'tsm', 'start') +
    person(48, 268) + t(90, 272, 'DBA', 't', 'start') +
    arr(140, 68, 186, 80) + arr(140, 170, 186, 170) + arr(140, 268, 186, 262) +
    // caixa do SGBD
    r(190, 14, 380, 304, 's-frame', 14) + t(380, 36, 'SGBD (por exemplo, MySQL)', 'th') +
    mods.map(([a, b], i) => r(208, 50 + i * 52, 344, 42, i === 4 ? 's-ok' : 's-acc', 8) + t(222, 68 + i * 52, a, 'tb', 'start') + t(222, 84 + i * 52, b, 'tsm', 'start')).join('') +
    // discos
    cyl(668, 40, 92, 40) + t(668, 100, 'dados', 'tsm') +
    cyl(668, 138, 92, 40) + t(668, 198, 'índices', 'tsm') +
    cyl(668, 236, 92, 40) + t(668, 296, 'log de transações', 'tsm') +
    arr(572, 206, 618, 66) + arr(572, 210, 618, 158) + arr(572, 214, 618, 252) +
    pkt('M140 170 L210 72 L380 72 L380 222 L620 62', 4.2, 0) + pkt('M620 62 L380 222 L380 72 L210 72 L140 170', 4.2, 2.1, 'pkt2'),
    'O que há dentro de um SGBD. A consulta do analista é interpretada, conferida, executada numa transação e buscada no disco, com a ajuda do catálogo.');

  /* ---------- 6. Arquitetura de três esquemas ---------- */
  const F_ANSI = fig(760, 300,
    t(20, 16, 'Nível externo · visões dos usuários', 'tlev', 'start') +
    [[20, 'Visão do analista', 'usuário, plano, minutos ouvidos'], [215, 'Visão do aplicativo', 'usuário, e-mail, plano'], [410, 'Visão do financeiro', 'usuário, plano, valor']].map(([x, a, b]) => r(x, 24, 180, 54, 's-box', 8) + t(x + 90, 46, a, 'tb') + t(x + 90, 65, b, 'tsm')).join('') +
    [110, 305, 500].map((x) => arr(x, 80, 300 + (x - 305) * 0.4, 124)).join('') +
        r(110, 126, 480, 52, 's-acc', 8) + t(350, 148, 'Nível conceitual · esquema conceitual', 'tb') + t(350, 167, 'artista, álbum, música, usuário, reprodução · chaves e restrições', 'tsm') +
    arr(350, 180, 350, 222, 'a') +
        r(110, 226, 480, 52, 's-box', 8) + t(350, 248, 'Nível interno · esquema interno', 'tb') + t(350, 267, 'arquivos, páginas de disco, índices B-tree', 'tsm') +
    `<path class="brk" d="M612 48 h10 v104 h-10"/><path class="brk" d="M612 156 h10 v96 h-10"/>` +
    t(632, 92, 'Independência', 'tb', 'start') + t(632, 108, 'lógica', 'tb', 'start') + t(632, 126, 'muda o conceitual,', 'tsm', 'start') + t(632, 140, 'as visões continuam', 'tsm', 'start') +
    t(632, 196, 'Independência', 'tb', 'start') + t(632, 212, 'física', 'tb', 'start') + t(632, 230, 'muda o disco,', 'tsm', 'start') + t(632, 244, 'o conceitual continua', 'tsm', 'start'),
    'A arquitetura de três esquemas (ANSI/SPARC): cada nível esconde os detalhes do nível de baixo.');

  /* ---------- 7. Metadados ---------- */
  const rows = [['1000', 'Rafaela', 'premium'], ['1001', 'Caio', 'gratuito'], ['1002', 'Diana', 'premium']];
  const F_META = fig(760, 250,
    t(170, 24, 'Dados', 'th') + t(170, 40, 'o conteúdo da tabela usuario', 'tsm') +
    r(20, 54, 300, 34, 's-acc', 0) + ['id_usuario', 'nome', 'plano'].map((h, i) => t(36 + i * 100, 76, h, 'mono b', 'start')).join('') +
    rows.map((rw, j) => r(20, 88 + j * 34, 300, 34, 's-cell', 0) + rw.map((c, i) => t(36 + i * 100, 110 + j * 34, c, 'mono', 'start')).join('')).join('') +
    t(170, 214, '… e mais 2 linhas', 'tsm') +
    arr(430, 120, 326, 120, 'a d') + t(378, 110, 'descreve', 'tsm') +
    r(440, 30, 300, 196, 's-ok', 12) + t(590, 54, 'Metadados (catálogo)', 'th') + t(590, 70, 'dados sobre os dados', 'tsm') +
    [['tabela', 'usuario'], ['id_usuario', 'INT · PK · NOT NULL'], ['nome', 'VARCHAR(80) · NOT NULL'], ['email', 'VARCHAR(120) · aceita NULL'], ['plano', 'VARCHAR(20) · NOT NULL'], ['linhas', '5']].map(([a, b], i) => t(458, 98 + i * 21, a, 'mono b', 'start') + t(548, 98 + i * 21, b, 'mono', 'start')).join(''),
    'Os metadados descrevem a estrutura: nomes, tipos, chaves e restrições. É com eles que o SGBD sabe como ler e validar cada dado.');

  /* ---------- 8. ACID ---------- */
  const P = (i, title) => r(8 + i * 188, 10, 176, 210, 's-box', 12) + t(96 + i * 188, 36, title, 'th');
  const F_ACID = fig(760, 230,
    P(0, 'Atomicidade') + r(24, 52, 144, 30, 's-ok', 6) + t(96, 72, 'debita A − R$ 200', 'tsm') + r(24, 90, 144, 30, 's-bad', 6) + t(96, 110, 'credita B ✕ falhou', 'tsm') +
    `<path class="ln2 acc" d="M170 106 C 186 106, 186 66, 170 66"/>` + t(96, 146, 'ROLLBACK', 'mono b') + t(96, 168, 'tudo ou nada:', 'tsm') + t(96, 184, 'o débito também é desfeito', 'tsm') +
    P(1, 'Consistência') + r(212, 52, 144, 54, 's-acc', 8) + t(284, 74, 'regra', 'tsm') + t(284, 94, 'saldo ≥ 0', 'mono b') + `<circle cx="284" cy="134" r="16" class="s-ok"/>` + t(284, 140, '✓', 'okt b') + t(284, 176, 'o banco sai de um estado', 'tsm') + t(284, 192, 'válido para outro válido', 'tsm') +
    P(2, 'Isolamento') + r(400, 56, 144, 30, 's-acc', 6) + t(472, 76, 'T1 · transferência', 'tsm') + `<line class="wall" x1="400" y1="96" x2="544" y2="96"/>` + r(400, 106, 144, 30, 's-warn', 6) + t(472, 126, 'T2 · relatório', 'tsm') +
    t(472, 168, 'cada transação age como', 'tsm') + t(472, 184, 'se estivesse sozinha', 'tsm') +
    P(3, 'Durabilidade') + cyl(660, 60, 80, 56) + `<path class="bolt" d="M708 52 l-12 22 h10 l-8 20 l20 -26 h-10 l8 -16 z"/>` + r(618, 136, 84, 24, 's-ok', 12) + t(660, 152, 'COMMIT ✓', 'mono b') + t(660, 184, 'confirmou? sobrevive', 'tsm') + t(660, 200, 'a uma queda de energia', 'tsm'),
    'As quatro garantias de uma transação, com o exemplo de uma transferência bancária.');

  /* ---------- 9. Restrições de integridade ---------- */
  const F_INTEG = fig(760, 220,
    r(16, 58, 230, 70, 's-box', 10) + t(131, 84, 'INSERT INTO turma', 'mono b') + t(131, 104, 'VALUES (7, 99);', 'mono') + t(131, 150, 'turma da disciplina 99', 'tsm') +
    arr(250, 93, 324, 93, 'a') +
    `<path class="s-shield" d="M380 40 l50 16 v38 c0 30 -22 48 -50 58 c-28 -10 -50 -28 -50 -58 v-38 z"/>` + t(380, 104, '✕', 'badt big') +
    t(380, 182, 'recusado: a disciplina 99', 'tb') + t(380, 200, 'não existe (chave estrangeira)', 'tsm') +
    r(500, 46, 240, 34, 's-acc', 0) + t(520, 68, 'disciplina', 'mono b', 'start') + t(660, 68, 'código', 'tsm', 'start') +
    ['10 · Banco de Dados', '20 · Estatística', '30 · Python'].map((c, i) => r(500, 80 + i * 30, 240, 30, 's-cell', 0) + t(520, 100 + i * 30, c, 'mono', 'start')).join(''),
    'O SGBD confere cada alteração contra as regras definidas. O que viola uma restrição nem chega a ser gravado.');

  /* ---------- 10. Redundância, segurança e desempenho ---------- */
  const F_TRIO = fig(760, 210,
    r(8, 10, 240, 190, 's-box', 12) + t(128, 34, 'Redundância controlada', 'th') +
    [0, 1, 2].map((i) => file(28 + i * 26, 60 + i * 8, 46, 56, 's-file')).join('') + arr(126, 96, 160, 96, 'a') + cyl(196, 76, 56, 44) + t(128, 168, 'várias cópias → uma só', 'tsm') +
    r(260, 10, 240, 190, 's-box', 12) + t(380, 34, 'Segurança', 'th') +
    `<g class="s-acc"><rect x="352" y="84" width="56" height="44" rx="6"/></g><path class="ln2 acc thick" d="M362 84 v-12 a18 18 0 0 1 36 0 v12"/>` + t(380, 112, '●', 'acct') +
    person(305, 112, 's-ok') + person(455, 112, 's-bad') + t(305, 150, 'lê', 'tb okt') + t(455, 150, 'bloqueado', 'tb badt') + t(380, 176, 'cada perfil vê só o que pode', 'tsm') +
    r(512, 10, 240, 190, 's-box', 12) + t(632, 34, 'Desempenho', 'th') +
    r(532, 50, 92, 108, 's-acc', 4) + t(578, 68, 'ÍNDICE', 'mono b') + ['Ana …… p.3', 'Bruno … p.9', 'Caio …. p.12'].map((s, i) => t(578, 90 + i * 18, s, 'mono')).join('') +
    `<circle cx="680" cy="96" r="22" class="s-ok"/><line class="ln2 thick" x1="696" y1="112" x2="716" y2="132"/>` + t(680, 101, '3', 'okt b') +
    t(632, 178, 'vai direto à página certa', 'tsm') + t(632, 193, 'em vez de ler tudo', 'tsm'),
    'Três ganhos diretos do SGBD: guarda cada dado uma vez, controla quem acessa e usa índices para encontrar dados rápido, como o índice de um livro.');

  /* ---------- 11. Tipos de banco (cartões em HTML) ---------- */
  const G = {
    rel: '<rect x="3" y="5" width="30" height="24" rx="3"/><path d="M3 13h30M3 21h30M14 5v24"/>',
    doc: '<path d="M9 4h14l7 7v21H9z"/><path d="M14 16c-3 0 -3 2 -3 3s0 3 -3 3c3 0 3 2 3 3s0 3 3 3M24 16c3 0 3 2 3 3s0 3 3 3c-3 0 -3 2 -3 3s0 3 -3 3"/>',
    kv: '<rect x="3" y="9" width="12" height="16" rx="3"/><rect x="21" y="9" width="12" height="16" rx="3"/><path d="M15 17h6"/>',
    col: '<rect x="4" y="5" width="7" height="24" rx="2"/><rect x="14.5" y="11" width="7" height="18" rx="2"/><rect x="25" y="16" width="7" height="13" rx="2"/>',
    sea: '<circle cx="15" cy="15" r="9"/><path d="M22 22l9 9"/>',
    gra: '<circle cx="8" cy="9" r="4"/><circle cx="28" cy="9" r="4"/><circle cx="18" cy="27" r="4"/><path d="M12 9h12M10 12l6 12M26 12l-6 12"/>',
    vec: '<path d="M5 29L30 6M5 29L12 6M5 29L32 22"/><circle cx="30" cy="6" r="2.5"/><circle cx="12" cy="6" r="2.5"/><circle cx="32" cy="22" r="2.5"/>',
  };
  const TIPOS = [
    ['rel', 'Relacional', 'Tabelas ligadas por chaves, SQL e transações ACID.', 'MySQL, PostgreSQL, SQL Server, Oracle, SQLite'],
    ['doc', 'Documentos', 'Registros em formato JSON, com estrutura flexível.', 'MongoDB'],
    ['kv', 'Chave-valor', 'Acesso direto por chave, em memória, muito rápido.', 'Redis'],
    ['col', 'Analítico / colunar', 'Consultas pesadas sobre muito histórico (OLAP).', 'Snowflake, BigQuery'],
    ['sea', 'Busca', 'Índices de texto para busca e logs.', 'Elasticsearch'],
    ['gra', 'Grafo', 'Nós e ligações: redes sociais, recomendações.', 'Neo4j'],
    ['vec', 'Vetorial', 'Embeddings e busca por semelhança (RAG).', 'pgvector, Pinecone'],
  ];
  const F_TIPOS = `<div class="kinds">${TIPOS.map(([g, a, b, c]) => `<div class="kind"><svg viewBox="0 0 36 34" aria-hidden="true">${G[g]}</svg><b>${a}</b><span>${b}</span><small>${c}</small></div>`).join('')}</div>`;

  /* ---------- injeta as figuras nos tópicos existentes ---------- */
  const put = (id, title, html, where = 'afterP') => {
    const m = MODULES.find((x) => x.id === id); if (!m) return;
    const tp = m.topics.find((x) => x.t === title); if (!tp) { console.warn('Tópico não encontrado', title); return; }
    if (where === 'top') tp.h = html + tp.h;
    else if (where === 'end') tp.h = tp.h + html;
    else { const i = tp.h.indexOf('</p>'); tp.h = i >= 0 ? tp.h.slice(0, i + 4) + html + tp.h.slice(i + 4) : html + tp.h; }
  };
  put('a1', 'Projeto de BD: conceitual, lógico e físico', F_NIVEIS);
  put('a2', 'Sistemas de arquivos e seus problemas', F_ARQ);
  put('a2', 'A solução: compartilhamento de dados', F_COMP);
  put('a2', 'O que é um banco de dados', F_MINI);
  put('a2', 'O que é um SGBD e o que ele faz', F_SGBD);
  put('a2', 'Redundância, segurança e desempenho', F_TRIO, 'top');
  put('a2', 'Metadados', F_META, 'end');
  put('a2', 'Transações e propriedades ACID', F_ACID);
  put('a2', 'Restrições de integridade e regras de negócio', F_INTEG);
  put('a2', 'Principais SGBDs', `<p>Há vários modelos de banco de dados. Cada um resolve melhor um tipo de problema:</p>${F_TIPOS}<p>Na disciplina usamos um banco <b>relacional</b>, o MySQL. Alguns exemplos de cada tipo:</p>`, 'top');

  // texto com tom de prova → tom de estudo
  const a2 = MODULES.find((x) => x.id === 'a2');
  a2.topics.forEach((tp) => { tp.h = tp.h.replace('Se a questão descreve “o mesmo dado repetido e diferente em dois setores”, é isso.', 'Sempre que o mesmo dado aparece repetido, e diferente, em dois setores, é esse trio em ação.'); });
  const meta = a2.topics.find((x) => x.t === 'Metadados');
  meta.h += `<p>No MySQL, os metadados ficam no banco <code>INFORMATION_SCHEMA</code>, que pode ser consultado com SQL como qualquer outra tabela:</p>` +
    sql(`SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_KEY
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'streaming' AND TABLE_NAME = 'usuario'
ORDER BY ORDINAL_POSITION;`, { run: false }) +
    `<p>O atalho <code>DESCRIBE usuario;</code> mostra quase o mesmo resultado e também funciona no console do site.</p>` +
    note('Em análise de dados, os metadados aparecem como <b>dicionário de dados</b>: o documento que explica o que significa cada coluna, de onde ela vem e quais valores aceita.', 'Na prática');

  /* ---------- tópicos novos ---------- */
  const bars = (list) => `<div class="hbars">${list.map(([l, v, hl]) => `<div class="hb ${hl ? 'hl' : ''}"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${v}%"></i></span><b>${String(v).replace('.', ',')}%</b></div>`).join('')}</div>`;
  MODULES.push({
    id: 'n1x', acc: 'a1', short: 'Apoio aula 1', title: 'Tópicos de apoio da Aula 1',
    topics: [
      { g: 'SGBD', t: 'Níveis de abstração: a arquitetura de três esquemas', h:
        `<p>Um dos papéis mais importantes do SGBD é <b>esconder detalhes</b>. Quem consulta não precisa saber em que arquivo nem em que página do disco o dado está. A arquitetura de três esquemas, proposta em 1975 pelo comitê ANSI/SPARC, organiza essa ideia em três níveis.</p>` + F_ANSI +
        T(['Nível', 'Descreve', 'Quem enxerga'], [['Externo', 'As visões de cada grupo de usuários', 'Analista, aplicação, financeiro'], ['Conceitual', 'A estrutura completa: entidades, relacionamentos, chaves e restrições', 'Projetista do banco'], ['Interno', 'Como os dados são gravados: arquivos, páginas e índices', 'SGBD e DBA']]) +
        tip('<b>Independência de dados</b> é poder mudar um nível sem quebrar o de cima. Criar um índice (nível interno) não obriga a mudar as consultas; acrescentar uma coluna (nível conceitual) não obriga a mudar as visões que não a usam.') +
        note('A proposta ANSI/SPARC nunca virou norma formal, mas influenciou o desenho de praticamente todos os SGBDs. Os nomes variam entre autores: externo, conceitual e interno na arquitetura; conceitual, lógico e físico no projeto de banco de dados.', 'Contexto') },
      { g: 'Ferramentas', t: 'Panorama atual: quais bancos o mercado usa', h:
        `<p>Duas fontes ajudam a acompanhar quais SGBDs estão em alta. Elas medem coisas diferentes, por isso os rankings não coincidem.</p>` +
        boxes([['DB-Engines (Redgate)', 'Ranking mensal de popularidade, com mais de 400 sistemas. Combina buscas na internet, menções em fóruns e redes sociais e vagas de emprego. Segundo análise da própria Redgate em 2026, os quatro primeiros são Oracle, MySQL, SQL Server e PostgreSQL, nessa ordem, sem mudanças há mais de um ano.'], ['Stack Overflow Developer Survey', 'Pesquisa anual com desenvolvedores, que pergunta quais bancos cada um usa. Na edição de 2025, o PostgreSQL foi o mais usado, o mais desejado e o mais admirado.']]) +
        `<p class="res-l">Bancos mais usados · Stack Overflow 2025</p>` +
        bars([['PostgreSQL · todos os respondentes', 55.6, 1], ['MySQL · todos os respondentes', 40.5], ['MySQL · quem está aprendendo', 47.7, 1], ['SQLite · quem está aprendendo', 39.4]]) +
        tip('Os principais bancos relacionais falam praticamente o mesmo SQL. O que se aprende aqui com o MySQL vale, com pequenas diferenças, para PostgreSQL, SQL Server, Oracle, SQLite e para os data warehouses na nuvem.') +
        note('Dados consultados em dezembro de 2026. Os dois rankings são atualizados periodicamente: confira as versões mais recentes nos links da seção “Para saber mais”.', 'Atualização') },
      { g: 'Referências', t: 'Para saber mais', h:
        ul([
          '<a href="https://db-engines.com/en/ranking" target="_blank" rel="noopener">DB-Engines Ranking</a>: popularidade dos SGBDs, atualizada todo mês, com filtro por modelo (relacional, documentos, vetorial…).',
          '<a href="https://survey.stackoverflow.co/2025/technology/" target="_blank" rel="noopener">Stack Overflow Developer Survey 2025: tecnologias</a>: bancos de dados mais usados, desejados e admirados.',
          '<a href="https://dev.mysql.com/doc/refman/8.4/en/information-schema-columns-table.html" target="_blank" rel="noopener">MySQL: a tabela INFORMATION_SCHEMA.COLUMNS</a>: documentação oficial sobre os metadados das colunas.',
          '<a href="https://en.wikipedia.org/wiki/ANSI-SPARC_Architecture" target="_blank" rel="noopener">ANSI-SPARC Architecture (Wikipédia)</a>: origem e detalhes da arquitetura de três esquemas.',
          '<a href="https://www.ime.usp.br/~reverbel/BD-00/Slides/s01.pdf" target="_blank" rel="noopener">Introdução a bancos de dados, IME-USP (slides)</a>: evolução dos sistemas de arquivos aos SGBDs e independência de dados.',
        ]) },
    ],
    examples: [], activities: [], challenges: [
      { stem: 'Uma equipe cria um índice na tabela de reproduções para acelerar as consultas. As consultas e as visões dos analistas continuam funcionando sem nenhuma alteração. Isso exemplifica:',
        opts: ['independência lógica de dados', 'independência física de dados', 'redundância controlada', 'atomicidade', 'normalização'],
        c: 1, e: 'O índice é uma mudança no nível interno (armazenamento). Como o nível conceitual e as visões não mudaram, é independência física.' },
      { stem: 'O que são metadados em um SGBD?',
        opts: ['Os dados apagados que ficam na lixeira', 'As cópias de segurança do banco', 'Dados que descrevem a estrutura: tabelas, colunas, tipos e restrições', 'Os registros mais acessados', 'O log de transações'],
        c: 2, e: 'Metadados são “dados sobre os dados”, guardados no catálogo do SGBD. No MySQL, ficam no INFORMATION_SCHEMA.' },
    ],
  });
})();
