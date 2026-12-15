'use strict';
/* =====================================================================
   Console SQL no navegador (sql.js = SQLite compilado para WebAssembly)
   Vem com a base "streaming" criada e povoada. Traduz o essencial do
   dialeto MySQL usado na disciplina e registra funções do MySQL que o
   SQLite não tem (YEAR, MONTH, CONCAT, LEFT, NOW...).
   ===================================================================== */
const SQLJS_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
const CON = { db: null, loading: null, pending: null, hist: store.get('bdesp_hist', []) };

function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Não foi possível baixar o motor SQL (sql.js).'));
    document.head.appendChild(s);
  });
}
function loadSqlJs() {
  if (CON.loading) return CON.loading;
  const timeout = (p) => Promise.race([p, new Promise((_, f) => setTimeout(() => f(new Error('O motor SQL demorou demais para carregar.')), 25000))]);
  // 1ª opção: versão WebAssembly (mais rápida). Se o ambiente bloquear o .wasm,
  // usa a versão 100% JavaScript (sql-asm.js), que não precisa baixar mais nada.
  CON.loading = timeout(
    loadScript(SQLJS_BASE + 'sql-wasm.js')
      .then(() => window.initSqlJs({ locateFile: (f) => SQLJS_BASE + f }))
      .catch(() => { window.initSqlJs = undefined; return loadScript(SQLJS_BASE + 'sql-asm.js').then(() => window.initSqlJs()); })
  );
  CON.loading.catch(() => { CON.loading = null; });
  return CON.loading;
}

function mysqlToSqlite(src) {
  // no MySQL, "/" sempre devolve número decimal; no SQLite, inteiro / inteiro trunca.
  // Fora das strings, "x / 60" vira "x / 60.0" para manter o resultado do MySQL.
  src = src.split(/('(?:[^']|'')*')/).map((part, i) => (i % 2 ? part : part.replace(/\/\s*(\d+)(?![\d.])/g, '/ $1.0'))).join('');
  return src
    .replace(/CREATE\s+(DATABASE|SCHEMA)[^;]*;/gi, '')
    .replace(/^\s*USE\s+\w+\s*;/gim, '')
    .replace(/\bINT(EGER)?\s+PRIMARY\s+KEY\s+AUTO_INCREMENT\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/\bINT(EGER)?\s+AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/\bAUTO_INCREMENT\b/gi, '')
    .replace(/\)\s*ENGINE\s*=\s*\w+[^;]*;/gi, ');')
    .replace(/\b(DEFAULT\s+)?CHARACTER\s+SET\s+\w+(\s+COLLATE\s+\w+)?/gi, '')
    .replace(/^\s*SHOW\s+TABLES\s*;?/gim, "SELECT name AS tabela FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%';")
    .replace(/^\s*(DESCRIBE|DESC)\s+(\w+)\s*(;|$)/gim, 'PRAGMA table_info($2);')
    .replace(/\bSTART\s+TRANSACTION\b/gi, 'BEGIN TRANSACTION')
    .replace(/\bMINUS\b/gi, 'EXCEPT');
}

function addMysqlFunctions(db) {
  const d = (v) => (v == null ? null : String(v));
  const f = {
    YEAR: (v) => (v == null ? null : +d(v).slice(0, 4)),
    MONTH: (v) => (v == null ? null : +d(v).slice(5, 7)),
    DAY: (v) => (v == null ? null : +d(v).slice(8, 10)),
    HOUR: (v) => (v == null ? null : +(d(v).split(' ')[1] || '0').slice(0, 2)),
    NOW: () => new Date().toISOString().slice(0, 19).replace('T', ' '),
    CURDATE: () => new Date().toISOString().slice(0, 10),
    LEFT: (s, n) => (s == null ? null : d(s).slice(0, n)),
    RIGHT: (s, n) => (s == null ? null : d(s).slice(-n)),
    UCASE: (s) => (s == null ? null : d(s).toUpperCase()),
    LCASE: (s) => (s == null ? null : d(s).toLowerCase()),
    CHAR_LENGTH: (s) => (s == null ? null : [...d(s)].length),
    DATEDIFF: (a, b) => (a == null || b == null ? null : Math.round((Date.parse(d(a).slice(0, 10)) - Date.parse(d(b).slice(0, 10))) / 864e5)),
    TRUNCATE: (x, n) => (x == null ? null : Math.trunc(x * 10 ** n) / 10 ** n),
  };
  Object.entries(f).forEach(([k, fn]) => { try { db.create_function(k, fn); } catch (e) { /* ignora */ } });
}

async function conDB(reset) {
  const SQL = await loadSqlJs();
  if (!CON.db || reset) {
    if (CON.db) CON.db.close();
    CON.db = new SQL.Database();
    addMysqlFunctions(CON.db);
    CON.db.exec('PRAGMA foreign_keys = ON;');
    CON.db.exec(mysqlToSqlite(STREAM_SQL));
  }
  return CON.db;
}

const EXAMPLES = [
  ['Todas as músicas', 'SELECT * FROM musica;'],
  ['Filtro e ordenação', "SELECT titulo, ano\nFROM album\nWHERE ano >= 2020\nORDER BY ano DESC;"],
  ['Contagem por plano', 'SELECT plano, COUNT(*) AS qtd\nFROM usuario\nGROUP BY plano;'],
  ['Junção de 3 tabelas', 'SELECT m.titulo, al.titulo AS album, ar.nome AS artista\nFROM musica m\nJOIN album al   ON m.id_album = al.id_album\nJOIN artista ar ON al.id_artista = ar.id_artista;'],
  ['Mais ouvidas', 'SELECT m.titulo, COUNT(*) AS vezes\nFROM reproducao r\nJOIN musica m ON r.id_musica = m.id_musica\nGROUP BY m.titulo\nORDER BY vezes DESC\nLIMIT 3;'],
  ['Subconsulta', 'SELECT titulo, duracao_seg\nFROM musica\nWHERE duracao_seg > (SELECT AVG(duracao_seg) FROM musica);'],
  ['Inserir e conferir', "INSERT INTO usuario VALUES (1005, 'Lia Campos', 'lia@mail.com', 'premium', '2025-10-01');\nSELECT * FROM usuario;"],
  ['Listar tabelas', 'SHOW TABLES;'],
];

/* ---------- execução compartilhada (console e mini consoles) ---------- */
function hintFor(m) {
  if (/already exists/i.test(m)) return '<div class="c-hint">O console já vem com a base streaming criada. Para recriar do zero, clique em <b>Restaurar base</b> e rode só os comandos novos.</div>';
  if (/no such table/i.test(m)) return '<div class="c-hint">Confira o nome da tabela. As tabelas da base são artista, album, musica, usuario e reproducao (sem acento).</div>';
  if (/no such column/i.test(m)) return '<div class="c-hint">Confira o nome da coluna e o apelido da tabela (por exemplo, <code>m.titulo</code>).</div>';
  if (/no such function/i.test(m)) return '<div class="c-hint">Essa função existe no MySQL, mas não no motor do console. Rode a consulta no DBeaver.</div>';
  if (/FOREIGN KEY/i.test(m)) return '<div class="c-hint">A chave estrangeira impediu a operação: o valor precisa existir na tabela referenciada, e uma linha referenciada não pode ser apagada. No MySQL, o erro equivalente é o 1451 ou o 1452.</div>';
  if (/UNIQUE|PRIMARY KEY/i.test(m)) return '<div class="c-hint">Já existe uma linha com essa chave. Use outro valor para a chave primária.</div>';
  if (/CHECK constraint/i.test(m)) return '<div class="c-hint">Uma restrição CHECK recusou o valor.</div>';
  if (/NOT NULL/i.test(m)) return '<div class="c-hint">Uma coluna obrigatória (NOT NULL) ficou sem valor.</div>';
  if (/syntax error|incomplete input/i.test(m)) return '<div class="c-hint">Erro de sintaxe: confira vírgulas, parênteses, aspas simples e o ponto e vírgula entre os comandos.</div>';
  return '';
}
async function execSQL(raw) {
  const db = await conDB();
  const src = mysqlToSqlite(raw);
  const blocks = []; const t0 = performance.now();
  try {
    if (db.iterateStatements) {
      for (const st of db.iterateStatements(src)) {
        const cols = st.getColumnNames(), rows = [];
        while (st.step()) rows.push(st.get());
        const q = st.getSQL().trim();
        if (cols.length) blocks.push({ q, cols, rows }); else blocks.push({ q, mod: db.getRowsModified() });
        // o iterador libera cada comando antes de preparar o próximo (não chamar free)
      }
    } else db.exec(src).forEach((r) => blocks.push({ q: '', cols: r.columns, rows: r.values }));
  } catch (e) { blocks.push({ err: e.message }); }
  return { blocks, ms: Math.max(1, Math.round(performance.now() - t0)) };
}
function blocksHTML(res) {
  const short = (q, n) => esc(q.split('\n')[0].slice(0, n)) + (q.length > n || q.includes('\n') ? '…' : '');
  return res.blocks.map((b) => {
    if (b.err) return `<div class="c-msg bad"><b>Erro:</b> ${esc(b.err)}${hintFor(b.err)}</div>`;
    if (b.cols) return `<div class="c-res"><div class="c-res-h"><code>${short(b.q, 80)}</code><span>${b.rows.length} ${b.rows.length === 1 ? 'linha' : 'linhas'}</span></div>${b.rows.length ? T(b.cols.map(esc), b.rows.slice(0, 500).map((r) => r.map((v) => (v == null ? null : esc(v))))) : '<div class="muted" style="padding:12px 2px">Nenhuma linha atende à consulta.</div>'}</div>`;
    return `<div class="c-msg ok">${ic('check', 15)} <code>${short(b.q, 70)}</code> · ${b.mod} ${b.mod === 1 ? 'linha afetada' : 'linhas afetadas'}</div>`;
  }).join('') + `<div class="c-time">${res.blocks.filter((b) => !b.err).length} comando(s) em ${res.ms} ms</div>`;
}
const LOAD_ERR = (e) => `<div class="c-msg bad"><b>${e.message}</b> O console precisa de internet na primeira vez para baixar o motor SQL. Sem conexão, rode o mesmo código no DBeaver.</div>`;
function editor(wrap, value, onRun) {
  wrap.innerHTML = `<pre class="c-hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor SQL"></textarea>`;
  const ta = $('textarea', wrap), hl = $('.c-hl', wrap);
  const sync = () => { hl.innerHTML = sqlHL(ta.value) + '\n'; hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; };
  ta.addEventListener('input', sync); ta.addEventListener('scroll', sync);
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); }
    if (e.key === 'Tab') { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); sync(); }
  });
  ta.value = value; sync();
  return { ta, sync, get: () => ta.value, set: (v) => { ta.value = v; sync(); } };
}
/* mini console embutido nas aulas */
function miniConsole(el, initial, o = {}) {
  el.innerHTML = `<div class="mini-con"><div class="c-area sm"></div><div class="ctrl"><button class="btn sm run">${ic('play', 15)} Executar</button><span class="c-kbd"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></span><span class="sp"></span>${o.tasks ? `<select class="mc-task" aria-label="Escolher uma consulta">${o.tasks.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('')}</select>` : ''}<button class="smallbtn reset" title="Recria a base com os dados originais">${ic('refresh', 14)} Restaurar</button><a class="smallbtn" href="#/console">${ic('ext', 14)} Console completo</a></div><div class="c-out"></div></div>`;
  const out = $('.c-out', el);
  const run = async () => {
    out.innerHTML = `<div class="c-msg">${ic('refresh', 15)} Executando…</div>`;
    try { out.innerHTML = blocksHTML(await execSQL(ed.get())); } catch (e) { out.innerHTML = LOAD_ERR(e); }
  };
  const ed = editor($('.c-area', el), initial, run);
  $('.run', el).onclick = run;
  $('.reset', el).onclick = async () => { try { await conDB(true); out.innerHTML = `<div class="c-msg ok">${ic('check', 15)} Base restaurada.</div>`; } catch (e) { out.innerHTML = LOAD_ERR(e); } };
  const sel = $('.mc-task', el); if (sel) sel.onchange = () => { ed.set(o.tasks[+sel.value][1]); out.innerHTML = ''; };
}

function renderConsole(view) {
  view.innerHTML = `
  <div class="page-head"><span class="eyebrow">${ic('terminal', 14)} Ferramenta</span><h1>Console SQL</h1>
    <p class="blurb">Escreva e execute SQL direto no navegador, sobre a base <b>streaming</b> da disciplina (artista, álbum, música, usuário e reprodução). Nada é instalado e nada sai do seu computador. Use <kbd>Ctrl</kbd> + <kbd>Enter</kbd> para executar.</p></div>
  <div class="console">
    <aside class="c-side">
      <div class="c-side-h">Tabelas <button class="iconmini" id="c-er" title="Ver diagrama E-R" aria-label="Ver diagrama E-R">${ic('layers', 15)}</button></div>
      <div id="c-schema" class="c-schema"><div class="muted">Carregando…</div></div>
      <div class="c-side-h" style="margin-top:18px">Exemplos</div>
      <div class="c-ex">${EXAMPLES.map((e, i) => `<button class="c-exb" data-ex="${i}">${e[0]}</button>`).join('')}</div>
    </aside>
    <section class="c-main">
      <div class="c-editor">
        <div class="c-bar">
          <button class="btn sm" id="c-run">${ic('play', 15)} Executar</button>
          <span class="c-kbd"><kbd>Ctrl</kbd>+<kbd>Enter</kbd></span>
          <span class="sp"></span>
          <button class="smallbtn" id="c-clear" title="Limpar o editor">${ic('trash', 14)} Limpar</button>
          <button class="smallbtn" id="c-reset" title="Recria a base streaming com os dados originais">${ic('refresh', 14)} Restaurar base</button>
        </div>
        <div class="c-area" id="c-area"></div>
      </div>
      <div id="c-out" class="c-out"></div>
      <details class="c-hist"><summary>${ic('undo', 14)} Histórico</summary><div id="c-hist"></div></details>
      ${note('O console usa SQLite, o mesmo motor de banco que vem dentro do Python. Quase todo o SQL da disciplina roda igual ao MySQL; o console traduz <code>AUTO_INCREMENT</code>, <code>SHOW TABLES</code>, <code>DESCRIBE</code>, <code>START TRANSACTION</code> e as funções <code>YEAR</code>, <code>MONTH</code>, <code>LEFT</code>, <code>DATEDIFF</code>, <code>NOW</code>. Procedures, triggers no estilo MySQL, <code>GRANT</code> e <code>ALTER TABLE … MODIFY</code> só funcionam no MySQL de verdade (no DBeaver).', 'Sobre o motor')}
    </section>
  </div>`;
  const out = $('#c-out');
  const auto = !!CON.pending;
  const ed = editor($('#c-area'), CON.pending || store.get('bdesp_con_last', EXAMPLES[0][1]), () => run());
  CON.pending = null;
  $$('.c-exb').forEach((b) => b.onclick = () => { ed.set(EXAMPLES[+b.dataset.ex][1]); run(); });
  $('#c-run').onclick = () => run();
  $('#c-clear').onclick = () => { ed.set(''); ed.ta.focus(); };
  $('#c-reset').onclick = async () => { try { await conDB(true); drawSchema(); out.innerHTML = `<div class="c-msg ok">${ic('check', 15)} Base streaming restaurada com os dados originais.</div>`; } catch (e) { out.innerHTML = LOAD_ERR(e); } };
  $('#c-er').onclick = () => { out.innerHTML = `<div class="c-res"><div class="c-res-h">Diagrama E-R da base streaming</div>${streamER()}</div>`; };
  const drawHist = () => { $('#c-hist').innerHTML = CON.hist.length ? CON.hist.map((h, i) => `<button class="c-h" data-h="${i}"><code>${esc(h.length > 140 ? h.slice(0, 140) + '…' : h)}</code></button>`).join('') : '<div class="muted" style="padding:8px 0">As consultas executadas aparecem aqui.</div>'; $$('.c-h').forEach((b) => b.onclick = () => { ed.set(CON.hist[+b.dataset.h]); ed.ta.focus(); }); };
  drawHist();

  function drawSchema() {
    const db = CON.db; if (!db) return;
    const tabs = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid")[0];
    const names = tabs ? tabs.values.map((v) => v[0]) : [];
    $('#c-schema').innerHTML = names.map((t) => {
      const info = db.exec(`PRAGMA table_info("${t}")`)[0] || { values: [] };
      const fks = (db.exec(`PRAGMA foreign_key_list("${t}")`)[0] || { values: [] }).values.map((v) => v[3]);
      const n = db.exec(`SELECT COUNT(*) FROM "${t}"`)[0].values[0][0];
      return `<details class="c-t" open><summary><button class="c-tn" data-t="${t}" title="SELECT * FROM ${t}">${ic('table', 14)}${t}</button><span class="c-n">${n}</span></summary><ul>${info.values.map((c) => `<li><span class="${c[5] ? 'pk' : fks.includes(c[1]) ? 'fk' : ''}">${c[1]}</span><small>${(c[2] || '').toLowerCase()}</small></li>`).join('')}</ul></details>`;
    }).join('') || '<div class="muted">Nenhuma tabela.</div>';
    $$('.c-tn').forEach((b) => b.onclick = (e) => { e.preventDefault(); ed.set(`SELECT * FROM ${b.dataset.t};`); run(); });
  }
  async function run() {
    const raw = ed.get().trim(); if (!raw) return;
    store.set('bdesp_con_last', ed.get());
    CON.hist = [raw, ...CON.hist.filter((h) => h !== raw)].slice(0, 15); store.set('bdesp_hist', CON.hist); drawHist();
    out.innerHTML = `<div class="c-msg">${ic('refresh', 15)} Executando…</div>`;
    try { out.innerHTML = blocksHTML(await execSQL(raw)); drawSchema(); } catch (e) { out.innerHTML = LOAD_ERR(e); }
  }
  conDB().then(() => { drawSchema(); if (auto) run(); }).catch((e) => { $('#c-schema').innerHTML = `<div class="muted">${e.message}</div>`; out.innerHTML = LOAD_ERR(e); });
}
