'use strict';
/* =====================================================================
   Casca do site: navegação por aulas e partes, busca e paleta de
   comandos (Ctrl+K), glossário clicável, console SQL e prancheta.
   ===================================================================== */
const TABS = [['c', 'Conceitos', 'book', 'T'], ['l', 'Laboratório', 'flask', 'E'], ['p', 'Prática', 'pencil', 'A'], ['q', 'Autoavaliação', 'target', 'Q']];
const ALL_AULAS = () => AULAS.concat([EXTRA]);
const aulaKey = (a) => (a.id || String(a.n));
const findAula = (k) => ALL_AULAS().find((a) => aulaKey(a) === String(k));
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
let VISITED = store.get('bdesp_visit', {});
const markVisit = (k) => { if (!VISITED[k]) { VISITED[k] = 1; store.set('bdesp_visit', VISITED); } };
const pkey = (a, pi) => aulaKey(a) + '.' + pi;
/* ---------- liberação para os alunos (js/config.js) ---------- */
const PROF = () => !!store.get('bdesp_prof', false);
const LIB = typeof LIBERACAO !== 'undefined' ? LIBERACAO : { aulas: AULAS.map((a) => a.n), complementar: true, ferramentas: true };
const isOpen = (a) => PROF() || (a.complementar ? !!LIB.complementar : (LIB.aulas || []).includes(a.n));
const toolsOpen = () => PROF() || !!LIB.ferramentas;
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

/* ---------- montagem: resolve as referências das partes ---------- */
function resolveParts() {
  const effG = {};
  MODULES.forEach((m) => { let g = null; effG[m.id] = m.topics.map((t) => (g = t.g || g)); });
  const get = (ref, kind) => {
    if (!Array.isArray(ref)) return { o: ref, src: null };
    const [id, i, over] = ref; const m = MODULES.find((x) => x.id === id);
    if (!m || !m[kind][i]) { console.warn('Referência não encontrada', ref, kind); return null; }
    const o = m[kind][i];
    return { o, src: id, i, g: over && over.g ? over.g : kind === 'topics' ? effG[id][i] : null };
  };
  ALL_AULAS().forEach((a) => a.parts.forEach((p) => {
    p.T = (p.topics || []).map((r) => get(r, 'topics')).filter(Boolean);
    p.E = (p.examples || []).map((r) => get(r, 'examples')).filter(Boolean);
    p.A = (p.activities || []).map((r) => get(r, 'activities')).filter(Boolean);
    p.Q = (p.checks || []).map((r) => { const x = get(r, 'challenges'); return x && { q: x.o, id: x.src + '-d' + x.i }; }).filter(Boolean);
  }));
}
function partProg(p) { let ok = 0, bad = 0; p.Q.forEach((x) => { const a = ANS[x.id]; if (a != null) { if (a === x.q.c) ok++; else bad++; } }); return { ok, bad, tot: p.Q.length }; }
function aulaProg(a) { const v = a.parts.filter((p, i) => VISITED[pkey(a, i)]).length; return { v, tot: a.parts.length }; }

/* ---------- índice de busca ---------- */
let INDEX = [];
function buildIndex() {
  INDEX = [];
  ALL_AULAS().filter(isOpen).forEach((a) => a.parts.forEach((p, pi) => {
    const base = `#/aula/${aulaKey(a)}/${pi + 1}`;
    const where = `${a.complementar ? 'Complementar' : 'Aula ' + a.n} · ${p.t}`;
    p.T.forEach((t, i) => INDEX.push({ title: t.o.t, where: where + ' · Conceitos', href: `${base}/c/${i}`, n: norm(t.o.t + ' ' + strip(t.o.h)), w: 3 }));
    p.E.forEach((t, i) => INDEX.push({ title: t.o.t, where: where + ' · Laboratório', href: `${base}/l/${i}`, n: norm(t.o.t + ' ' + strip(t.o.d)), w: 2 }));
    p.A.forEach((t, i) => INDEX.push({ title: t.o.t, where: where + ' · Prática', href: `${base}/p/${i}`, n: norm(t.o.t + ' ' + strip(t.o.d) + ' ' + (t.o.items ? t.o.items.map((x) => (Array.isArray(x) ? x[0] : x.t || '')).join(' ') : '')), w: 1 }));
  }));
  PREP.forEach((st) => INDEX.push({ title: 'Instalar: ' + st.t, where: 'Preparação do ambiente', href: '#/preparacao', n: norm(st.t + ' instalar instalação ' + st.why + ' ' + strip(st.all || '') + ' ' + (st.os ? strip(Object.values(st.os).join(' ')) : '') + ' ' + st.errors.map((e) => e[0]).join(' ')), w: 3 }));
  if (toolsOpen()) Object.entries(GLOSS).forEach(([k, g]) => INDEX.push({ title: k.toUpperCase(), where: 'Comando SQL · ' + g.c, href: '#/comandos/' + encodeURIComponent(k), n: norm(k + ' ' + g.d), w: 2, kw: k }));
}
const COMMANDS = () => [
  ...AULAS.map((a) => ({ title: `Aula ${a.n} · ${a.title}`, where: 'Ir para a aula', href: `#/aula/${a.n}`, icon: 'book' })),
  { title: 'Preparação do ambiente', where: 'Instalar MySQL, DBeaver, VS Code, Python e brModelo', href: '#/preparacao', icon: 'download' },
  ...(toolsOpen() ? [
    { title: 'Console SQL', where: 'Executar SQL na base streaming', href: '#/console', icon: 'terminal' },
    { title: 'Prancheta E-R', where: 'Desenhar um diagrama entidade-relacionamento', href: '#/prancheta', icon: 'layers' },
    { title: 'Comandos SQL', where: 'Glossário de comandos', href: '#/comandos', icon: 'code' }] : []),
  ...(isOpen(EXTRA) ? [{ title: 'SQL procedural (complementar)', where: 'Views, procedures, functions e triggers', href: '#/aula/extra', icon: 'grid' }] : []),
  { title: 'Alternar tema claro ou escuro', where: 'Aparência', act: () => toggleTheme(), icon: 'moon' },
];

/* ---------- casca ---------- */
function buildShell() {
  $('#app').innerHTML = `
  <header class="top">
    <button class="iconbtn menu-btn" id="menu" aria-label="Mostrar ou ocultar o menu">${ic('menu')}</button>
    <a class="brand" href="#/"><span class="logo">${ic('db', 17)}</span><span class="bt"><b>Banco de Dados</b><small>Especialização em Análise de Dados e IA</small></span></a>
    <button class="searchbtn" id="open-k" aria-label="Buscar ou ir para (Ctrl+K)">${ic('search', 17)}<span>Buscar ou ir para…</span><kbd>Ctrl K</kbd></button>
    ${toolsOpen() ? `<a class="iconbtn" href="#/console" title="Console SQL" aria-label="Console SQL">${ic('terminal')}</a>` : ''}
    <button class="iconbtn" id="theme" aria-label="Alternar tema claro e escuro"></button>
  </header>
  ${PROF() ? `<div class="profbar">${ic('lock', 14)} <b>Modo professora</b><span>Você vê todo o conteúdo. Os alunos veem só o que está liberado em <code>js/config.js</code>.</span><button class="smallbtn" id="prof-off">Sair</button></div>` : ''}
  <div class="scrim" id="scrim"></div>
  <div class="app">
    <nav class="side" id="side" aria-label="Aulas"></nav>
    <main id="view" tabindex="-1"></main>
  </div>
  <div class="kpal" id="kpal" hidden><div class="kbox" role="dialog" aria-label="Buscar ou ir para"><div class="kin">${ic('search', 18)}<input id="kq" type="text" placeholder="Busque um conceito, um comando SQL ou uma aula…" autocomplete="off"><kbd>Esc</kbd></div><div class="kres" id="kres" role="listbox"></div><div class="kfoot"><span><kbd>↑</kbd><kbd>↓</kbd> navegar</span><span><kbd>Enter</kbd> abrir</span><span>Clique numa palavra-chave azul de qualquer SQL para ver a definição</span></div></div></div>
  <div class="pop" id="pop" hidden></div>
  <div class="toast" id="toast" aria-live="polite"></div>`;
  $('#menu').onclick = () => { if (matchMedia('(min-width: 1000px)').matches) { const off = $('.app').classList.toggle('nosb'); store.set('bdesp_nosb', off); } else toggleSide(); };
  if (store.get('bdesp_nosb', false)) $('.app').classList.add('nosb');
  $('#scrim').onclick = () => toggleSide(false);
  $('#theme').onclick = toggleTheme;
  $('#open-k').onclick = openK;
  const po = $('#prof-off'); if (po) po.onclick = () => { store.set('bdesp_prof', false); location.hash = '#/'; location.reload(); };
  syncThemeIcon();
}
function toggleSide(on) { const s = $('#side'); const v = on == null ? !s.classList.contains('on') : on; s.classList.toggle('on', v); $('#scrim').classList.toggle('on', v); }
const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
function toggleTheme() { document.documentElement.dataset.theme = isDark() ? 'light' : 'dark'; store.set('bdesp_theme', document.documentElement.dataset.theme); syncThemeIcon(); }
function syncThemeIcon() { $('#theme').innerHTML = ic(isDark() ? 'sun' : 'moon'); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 1800); }

function buildSide(curA, curP) {
  const tool = (h, i, t) => `<a class="tool ${toolsOpen() ? '' : 'locked'}" href="${h}" ${location.hash.startsWith(h) ? 'aria-current="page"' : ''}>${ic(i, 17)}<span>${t}</span>${toolsOpen() ? '' : `<span class="lk">${ic('lock', 13)}</span>`}</a>`;
  $('#side').innerHTML = `<a class="homelink" href="#/" ${!location.hash || location.hash === '#/' ? 'aria-current="page"' : ''}>${ic('home', 17)} Início</a>
    <a class="tool prep-link" href="#/preparacao" ${location.hash.startsWith('#/preparacao') ? 'aria-current="page"' : ''}>${ic('download', 17)}<span>Preparação do ambiente</span><span class="pd" style="--p:${prepCount() / PREP.length}" title="${prepCount()} de ${PREP.length} etapas"></span></a>
    <div class="side-h">Aulas</div>
    <ol class="trail">${AULAS.map((a) => { const on = curA === a; const pr = aulaProg(a); return `<li data-acc="${a.acc}" class="${on ? 'open' : ''}"><a class="ta" href="#/aula/${a.n}" ${on && curP == null ? 'aria-current="page"' : ''}><span class="nb">${a.n}</span><span class="nm">${a.short}</span>${isOpen(a) ? `<span class="pd" style="--p:${pr.v / pr.tot}" title="${pr.v} de ${pr.tot} partes vistas"></span>` : `<span class="lk" title="Ainda não liberada">${ic('lock', 13)}</span>`}</a>${on ? `<ol class="parts">${a.parts.map((p, i) => `<li><a href="#/aula/${a.n}/${i + 1}" ${curP === i ? 'aria-current="page"' : ''}><span class="pk ${VISITED[pkey(a, i)] ? 'done' : ''}">${VISITED[pkey(a, i)] ? ic('check', 11) : i + 1}</span>${p.t}</a></li>`).join('')}</ol>` : ''}</li>`; }).join('')}</ol>
    <div class="side-h">Ferramentas</div>
    ${tool('#/console', 'terminal', 'Console SQL')}${tool('#/prancheta', 'layers', 'Prancheta E-R')}${tool('#/comandos', 'code', 'Comandos SQL')}
    <div class="side-h">Complementar</div>
    <ol class="trail">${[EXTRA].map((a) => { const on = curA === a; return `<li data-acc="${a.acc}" class="${on ? 'open' : ''}"><a class="ta" href="#/aula/extra" ${on && curP == null ? 'aria-current="page"' : ''}><span class="nb">+</span><span class="nm">${a.short}</span>${isOpen(a) ? '' : `<span class="lk">${ic('lock', 13)}</span>`}</a>${on ? `<ol class="parts">${a.parts.map((p, i) => `<li><a href="#/aula/extra/${i + 1}" ${curP === i ? 'aria-current="page"' : ''}><span class="pk ${VISITED[pkey(a, i)] ? 'done' : ''}">${VISITED[pkey(a, i)] ? ic('check', 11) : i + 1}</span>${p.t}</a></li>`).join('')}</ol>` : ''}</li>`; }).join('')}</ol>`;
  $$('#side a').forEach((a) => a.addEventListener('click', () => toggleSide(false)));
}

/* ---------- início ---------- */
function renderHome() {
  document.title = 'Banco de Dados · Especialização em Análise de Dados e IA';
  const abertas = AULAS.filter(isOpen);
  const next = abertas.find((a) => aulaProg(a).v < a.parts.length) || abertas[0];
  const started = Object.keys(VISITED).length > 0;
  $('#view').innerHTML = `
  <section class="hero">
    <div class="hero-t">
      <span class="eyebrow">${ic('spark', 14)} Especialização · Análise de Dados e IA</span>
      <h1>Banco de Dados</h1>
      <p class="hero-sub">Do modelo conceitual ao SQL e à integração com Python, em sete aulas com conceitos, laboratórios interativos, prática guiada e autoavaliação.</p>
      <div class="btnrow">${next ? `<a class="btn" href="#/aula/${next.n}">${started ? `Continuar: Aula ${next.n}` : `Começar pela Aula ${next.n}`} ${ic('right', 16)}</a>` : `<a class="btn" href="#/preparacao">${ic('download', 16)} Comece pela preparação do ambiente</a>`}${toolsOpen() ? `<a class="btn ghost" href="#/console">${ic('terminal', 16)} Abrir o console SQL</a>` : next ? `<a class="btn ghost" href="#/preparacao">${ic('download', 16)} Preparação do ambiente</a>` : ''}</div>
      <div class="hero-meta"><span>${ic('book', 15)} 7 aulas</span><span>${ic('flask', 15)} ${ALL_AULAS().reduce((s, a) => s + a.parts.reduce((t, p) => t + p.E.length, 0), 0)} laboratórios</span><span>${ic('target', 15)} ${new Set(ALL_AULAS().flatMap((a) => a.parts.flatMap((p) => p.Q.map((x) => x.id)))).size} questões</span></div>
    </div>
    ${isOpen(AULAS[2]) ? `<div class="hero-er"><div class="hero-er-h"><span>A base que você vai construir</span><span class="muted">${ic('move', 13)} arraste as entidades</span></div>${streamER()}</div>` : `<div class="hero-er hero-map"><div class="hero-er-h"><span>As ferramentas da disciplina</span><a class="muted" href="#/preparacao">${ic('download', 13)} como instalar</a></div>${prepMap()}</div>`}
  </section>

  <a class="prep-cta" href="#/preparacao"><span class="ti">${ic('download', 20)}</span><span class="pc-t"><b>Antes da primeira aula: prepare o seu computador</b><span>Tutoriais de instalação do MySQL, DBeaver, VS Code, Python e brModelo para Windows, macOS e Linux.</span></span><span class="pc-p">${prepCount()} de ${PREP.length} ${ic('right', 16)}</span></a>
  <h2 class="sec">As aulas</h2>
  <div class="aulas">${AULAS.map((a) => { const pr = aulaProg(a); return `<a class="acard ${isOpen(a) ? '' : 'locked'}" data-acc="${a.acc}" href="#/aula/${a.n}"><div class="acard-top"><span class="anum">${String(a.n).padStart(2, '0')}</span>${isOpen(a) ? `<span class="aprog"><i style="width:${pr.v / pr.tot * 100}%"></i></span>` : `<span class="soon">${ic('lock', 12)} Em breve</span>`}</div><h3>${a.title}</h3><p>${a.blurb}</p><ul class="aparts">${a.parts.map((p, i) => `<li class="${VISITED[pkey(a, i)] ? 'done' : ''}">${VISITED[pkey(a, i)] ? ic('check', 12) : '<i></i>'}${p.t}</li>`).join('')}</ul></a>`; }).join('')}</div>

  <h2 class="sec">Ferramentas</h2>
  <div class="tools ${toolsOpen() ? '' : 'locked'}">
    <a class="tcard" href="#/console"><span class="ti">${ic('terminal', 20)}</span><b>Console SQL</b><span>Rode consultas no navegador, sobre a base streaming, sem instalar nada.</span></a>
    <a class="tcard" href="#/prancheta"><span class="ti">${ic('layers', 20)}</span><b>Prancheta E-R</b><span>Desenhe diagramas entidade-relacionamento e baixe em SVG.</span></a>
    <a class="tcard" href="#/comandos"><span class="ti">${ic('code', 20)}</span><b>Comandos SQL</b><span>Glossário com definição e exemplo de cada comando.</span></a>
    <button class="tcard" id="home-k"><span class="ti">${ic('search', 20)}</span><b>Buscar</b><span>Encontre qualquer conceito com <kbd>Ctrl</kbd> + <kbd>K</kbd>.</span></button>
  </div>

  <h2 class="sec">Como cada parte está organizada</h2>
  <div class="how">${TABS.map((t, i) => `<div><span class="hi">${ic(t[2], 18)}</span><b>${t[1]}</b><span>${['Os conceitos em tópicos que abrem e fecham, com exemplos e diagramas que se movem.', 'Simuladores, consoles e diagramas para experimentar e ver o resultado na hora.', 'Atividades de arrastar, ordenar, cartões e exercícios com resposta para conferir.', 'Questões de múltipla escolha com explicação, para verificar o que ficou.'][i]}</span></div>`).join('')}</div>
  <footer>Material da disciplina de Banco de Dados da especialização em Análise de Dados e IA. Ferramentas usadas nas aulas: MySQL, DBeaver, Python e Streamlit.</footer>`;
  $('#home-k').onclick = openK;
}

/* ---------- aula ---------- */
function renderLockedAula(a) {
  const label = a.complementar ? 'Complementar' : 'Aula ' + String(a.n).padStart(2, '0');
  document.title = `${a.complementar ? 'Complementar' : 'Aula ' + a.n} · Banco de Dados`;
  $('#view').innerHTML = `<div class="aula" data-acc="${a.acc}">
    <header class="ahead"><span class="eyebrow">${label}</span><h1>${a.title}</h1><p class="blurb">${a.blurb}</p></header>
    <div class="lockcard">${ic('lock', 26)}<div><b>Conteúdo ainda não liberado</b><span>Esta aula será aberta pela professora na data do encontro. Enquanto isso, deixe o seu computador pronto.</span><a class="btn sm" href="#/preparacao">${ic('download', 15)} Preparação do ambiente</a></div></div>
    <h2 class="group">O que vem nesta aula</h2>
    <ol class="lockparts">${a.parts.map((pp, j) => `<li><span class="pn">${j + 1}</span><span class="pt"><b>${pp.t}</b><small>${pp.extra ? 'Opcional · ' : ''}${pp.d}</small></span></li>`).join('')}</ol>
  </div>`;
  buildSide(a, null); window.scrollTo(0, 0);
}
function renderLockedTool(name) {
  document.title = name + ' · Banco de Dados';
  $('#view').innerHTML = `<div class="page-head"><span class="eyebrow">${ic('lock', 14)} Ferramenta</span><h1>${name}</h1></div><div class="lockcard">${ic('lock', 26)}<div><b>Disponível a partir das aulas</b><span>As ferramentas do site serão liberadas junto com o conteúdo. Por enquanto, comece pela preparação do ambiente.</span><a class="btn sm" href="#/preparacao">${ic('download', 15)} Preparação do ambiente</a></div></div>`;
  buildSide(); window.scrollTo(0, 0);
}
function renderAula(a, pi, tab, idx) {
  if (!isOpen(a)) { renderLockedAula(a); return; }
  const p = a.parts[pi]; if (!p) { location.hash = `#/aula/${aulaKey(a)}`; return; }
  markVisit(pkey(a, pi));
  const tabs = TABS.filter((t) => p[t[3]].length);
  const cur = tabs.find((t) => t[0] === tab) || tabs[0];
  const label = a.complementar ? 'Complementar' : 'Aula ' + String(a.n).padStart(2, '0');
  document.title = `${p.t} · ${a.complementar ? 'Complementar' : 'Aula ' + a.n} · Banco de Dados`;
  const flat = []; ALL_AULAS().forEach((x) => x.parts.forEach((pp, j) => flat.push([x, j])));
  const k = flat.findIndex((f) => f[0] === a && f[1] === pi), prev = flat[k - 1], next = flat[k + 1];
  const href = (x, j) => `#/aula/${aulaKey(x)}/${j + 1}`;
  $('#view').innerHTML = `<div class="aula" data-acc="${a.acc}">
    <header class="ahead">
      <span class="eyebrow">${label}</span>
      <h1>${a.title}</h1>
      <p class="blurb">${a.blurb}</p>
      <details class="goals" ${pi === 0 && !idx ? 'open' : ''}><summary>${ic('flag', 15)} Objetivos da aula ${ic('chev', 15)}</summary><ul>${a.goals.map((g) => `<li>${g}</li>`).join('')}</ul></details>
    </header>
    <nav class="partnav" aria-label="Partes da aula">${a.parts.map((pp, j) => `<a href="${href(a, j)}" class="${j === pi ? 'on' : ''} ${VISITED[pkey(a, j)] ? 'done' : ''} ${pp.extra ? 'xtra' : ''}" ${j === pi ? 'aria-current="page"' : ''}><span class="pn">${VISITED[pkey(a, j)] && j !== pi ? ic('check', 12) : j + 1}</span><span class="pt"><b>${pp.t}</b><small>${pp.extra ? 'Opcional · ' : ''}${pp.d}</small></span></a>`).join('')}</nav>
    <div class="tabs" role="tablist">${tabs.map((t) => `<a class="tab" role="tab" aria-selected="${t === cur}" href="${href(a, pi)}/${t[0]}">${ic(t[2], 17)}<span class="tl">${t[1]}</span><span class="tc">${p[t[3]].length}</span></a>`).join('')}</div>
    <div id="panel"></div>
    <div class="pager">${prev ? `<a href="${href(prev[0], prev[1])}"><small>${ic('left', 14)} Anterior</small><b>${prev[0].parts[prev[1]].t}</b></a>` : '<span></span>'}${next ? `<a class="nx" href="${href(next[0], next[1])}"><small>Próxima ${ic('right', 14)}</small><b>${next[0].parts[next[1]].t}</b></a>` : ''}</div>
  </div>`;
  const P = $('#panel'), idxNum = idx == null ? null : +idx;
  if (cur[0] === 'c') {
    let html = `<div class="toolbar"><button class="smallbtn" id="xa">Abrir todos</button><button class="smallbtn" id="xc">Fechar todos</button></div>`, lastG = null;
    p.T.forEach((t, i) => {
      if (t.g && t.g !== lastG) { html += `<h2 class="group">${t.g}</h2>`; lastG = t.g; }
      html += `<details class="topic" id="i${i}" ${i === idxNum || (idxNum == null && i === 0) ? 'open' : ''}><summary><span class="tn">${String(i + 1).padStart(2, '0')}</span><span>${t.o.t}</span>${ic('chev', 18)}</summary><div class="prose">${t.o.h}</div></details>`;
    });
    P.innerHTML = html;
    $('#xa').onclick = () => $$('details.topic', P).forEach((d) => (d.open = true));
    $('#xc').onclick = () => $$('details.topic', P).forEach((d) => (d.open = false));
  } else if (cur[0] === 'l') {
    P.innerHTML = p.E.map((e, i) => `<section class="lab" id="i${i}"><div class="lab-h"><span class="lab-k">${ic('flask', 14)} Laboratório ${i + 1}</span><h3>${e.o.t}</h3>${e.o.d ? `<p class="lead">${e.o.d}</p>` : ''}</div><div class="body" id="eb${i}"></div></section>`).join('');
    p.E.forEach((e, i) => { try { e.o.mount($('#eb' + i)); } catch (err) { console.error(err); $('#eb' + i).innerHTML = '<div class="muted">Não foi possível carregar este laboratório.</div>'; } });
  } else if (cur[0] === 'p') {
    const kinds = { classify: 'Arrastar e soltar', order: 'Ordenar', cards: 'Cartões', check: 'Checklist', qa: 'Exercícios com resposta' };
    P.innerHTML = p.A.map((x, i) => `<section class="lab" id="i${i}"><div class="lab-h"><span class="lab-k">${ic(x.o.kind === 'classify' || x.o.kind === 'order' ? 'move' : x.o.kind === 'cards' ? 'flip' : x.o.kind === 'check' ? 'check' : 'pencil', 14)} ${kinds[x.o.kind] || 'Atividade'}</span><h3>${x.o.t}</h3>${x.o.d ? `<p class="lead">${x.o.d}</p>` : ''}</div><div class="body" id="ab${i}"></div></section>`).join('');
    p.A.forEach((x, i) => {
      const el = $('#ab' + i), o = x.o;
      if (o.kind === 'classify') renderClassify(el, o.cfg);
      else if (o.kind === 'check') renderChecklist(el, o.cfg);
      else if (o.kind === 'order') renderOrder(el, o.cfg);
      else if (o.kind === 'cards') renderCards(el, o.cfg);
      else if (o.kind === 'qa') el.innerHTML = o.items.map((y) => qa(y[0], y[1])).join('');
      else el.innerHTML = o.html || '';
    });
  } else {
    P.innerHTML = `<div class="score" id="sc"></div>${p.Q.map((x, i) => `<article class="q" id="i${i}"><div class="q-head"><span>Questão ${i + 1} de ${p.Q.length}</span></div><div class="qb"></div></article>`).join('')}`;
    const upd = () => { const pr = partProg(p); const done = pr.ok + pr.bad; $('#sc').innerHTML = `<b>${pr.ok} de ${pr.tot} corretas</b><div class="bar"><i style="width:${pr.tot ? pr.ok / pr.tot * 100 : 0}%"></i></div><span>${done} respondidas</span><button class="smallbtn" id="rst">${ic('refresh', 14)} Refazer todas</button>`; $('#rst').onclick = () => { p.Q.forEach((x) => delete ANS[x.id]); saveAns(); renderAula(a, pi, 'q'); }; };
    p.Q.forEach((x, i) => renderMCQ($$('.qb', P)[i], x.q, x.id, upd));
    upd();
  }
  buildSide(a, pi);
  if (idxNum != null) { const t = $('#i' + idxNum); if (t) setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } else window.scrollTo(0, 0);
}

/* ---------- comandos SQL ---------- */
function renderComandos(focus) {
  document.title = 'Comandos SQL · Banco de Dados';
  $('#view').innerHTML = `<div class="page-head"><span class="eyebrow">${ic('code', 14)} Ferramenta</span><h1>Comandos SQL</h1><p class="blurb">Os comandos usados na disciplina, com definição, exemplo e a aula em que aparecem. As mesmas definições abrem quando você clica numa palavra-chave azul dentro de qualquer bloco de SQL.</p></div>
    <div class="cmd-filter">${ic('search', 17)}<input id="cf" type="text" placeholder="Filtrar: join, grant, null…" autocomplete="off" aria-label="Filtrar comandos"></div>
    <div id="cmds">${GLOSS_CATS.map(([cat, keys]) => `<section class="gcat"><h2 class="group">${cat}</h2><div class="gl">${keys.map((k) => { const g = GLOSS[k]; return `<article class="gi" id="k-${k.replace(/\s+/g, '-')}" data-n="${norm(k + ' ' + g.d)}"><div class="gi-h"><code class="gk">${k.toUpperCase()}</code><span class="chip">${g.a === 'extra' ? 'Complementar' : 'Aula ' + g.a}</span></div><p>${g.d}</p>${sql(g.x, { run: false })}</article>`; }).join('')}</div></section>`).join('')}</div>`;
  const cf = $('#cf');
  cf.addEventListener('input', () => { const v = norm(cf.value.trim()); $$('.gi').forEach((g) => { g.hidden = v && !g.dataset.n.includes(v); }); $$('.gcat').forEach((s) => { s.hidden = !$$('.gi:not([hidden])', s).length; }); });
  if (focus) { const t = $('#k-' + focus.replace(/\s+/g, '-')); if (t) { t.classList.add('flash'); setTimeout(() => t.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); } } else window.scrollTo(0, 0);
}
function renderPranchetaPage() {
  document.title = 'Prancheta E-R · Banco de Dados';
  $('#view').innerHTML = `<div class="page-head"><span class="eyebrow">${ic('layers', 14)} Ferramenta</span><h1>Prancheta E-R</h1><p class="blurb">Desenhe um diagrama entidade-relacionamento com a mesma notação usada nas aulas. O desenho fica salvo neste navegador e pode ser baixado em SVG.</p></div><div class="lab"><div id="prw"></div></div>`;
  renderPrancheta($('#prw'));
}

/* ---------- paleta de comandos (Ctrl+K) ---------- */
let kSel = 0, kList = [];
function openK() { const k = $('#kpal'); k.hidden = false; const q = $('#kq'); q.value = ''; drawK(''); q.focus(); document.body.classList.add('noscroll'); }
function closeK() { $('#kpal').hidden = true; document.body.classList.remove('noscroll'); }
function drawK(v) {
  const n = norm(v.trim());
  if (!n) kList = COMMANDS().map((c) => Object.assign({ cmd: 1 }, c));
  else {
    const cmds = COMMANDS().filter((c) => norm(c.title + ' ' + c.where).includes(n)).map((c) => Object.assign({ cmd: 1 }, c));
    const hits = INDEX.map((x) => { const t = norm(x.title); const s = (t === n ? 100 : t.startsWith(n) ? 50 : t.includes(n) ? 20 : x.n.includes(n) ? 5 : 0); return [s ? s + x.w : 0, x]; }).filter((x) => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x[1]);
    kList = cmds.concat(hits);
  }
  kSel = 0;
  $('#kres').innerHTML = kList.length ? kList.map((x, i) => `<a class="kit ${i === kSel ? 'on' : ''}" data-i="${i}" ${x.href ? `href="${x.href}"` : 'href="#" role="button"'}><span class="kic">${ic(x.icon || (x.kw ? 'code' : 'book'), 16)}</span><span><b>${x.title}</b><small>${x.where}</small></span></a>`).join('') : '<div class="empty">Nada encontrado. Tente outra palavra.</div>';
  $$('.kit').forEach((a) => a.addEventListener('click', (e) => { const x = kList[+a.dataset.i]; if (x.act) { e.preventDefault(); x.act(); } closeK(); }));
}
function moveK(d) { const items = $$('.kit'); if (!items.length) return; kSel = (kSel + d + items.length) % items.length; items.forEach((x, i) => x.classList.toggle('on', i === kSel)); items[kSel].scrollIntoView({ block: 'nearest' }); }

/* ---------- glossário em popover, copiar e executar ---------- */
function showPop(el) {
  const k = el.dataset.k, g = GLOSS[k]; if (!g) return;
  const pop = $('#pop');
  pop.innerHTML = `<div class="pop-h"><code>${k.toUpperCase()}</code><span class="chip">${g.c.split('·')[0].trim()}</span></div><p>${g.d}</p><pre class="code sm">${sqlHL(g.x)}</pre><a href="#/comandos/${encodeURIComponent(k)}" class="pop-l">Ver todos os comandos ${ic('right', 13)}</a>`;
  pop.hidden = false;
  const r = el.getBoundingClientRect(), pw = Math.min(340, innerWidth - 24);
  pop.style.width = pw + 'px';
  let x = Math.min(Math.max(12, r.left + r.width / 2 - pw / 2), innerWidth - pw - 12), y = r.bottom + 8;
  const ph = pop.offsetHeight; if (y + ph > innerHeight - 12) y = Math.max(12, r.top - ph - 8);
  pop.style.left = x + 'px'; pop.style.top = y + 'px';
}
function initGlobal() {
  document.addEventListener('click', (e) => {
    const kw = e.target.closest('.kw.g');
    if (kw && !e.target.closest('.c-area')) { e.preventDefault(); showPop(kw); return; }
    if (!e.target.closest('#pop')) $('#pop').hidden = true;
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const raw = CODES[+cp.dataset.copy].raw;
      const done = () => { cp.classList.add('ok'); cp.innerHTML = ic('check', 13) + '<span>Copiado</span>'; setTimeout(() => { cp.classList.remove('ok'); cp.innerHTML = ic('copy', 13) + '<span>Copiar</span>'; }, 1400); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(raw).then(done, () => fallbackCopy(raw, done)); else fallbackCopy(raw, done);
    }
    const rn = e.target.closest('[data-run]');
    if (rn) { CON.pending = CODES[+rn.dataset.run].raw; if (location.hash === '#/console') route(); else location.hash = '#/console'; }
    if (e.target.closest('#kpal') && !e.target.closest('.kbox')) closeK();
  });
  document.addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#kpal').hidden ? openK() : closeK(); return; }
    if (e.key === '/' && !typing && $('#kpal').hidden) { e.preventDefault(); openK(); return; }
    if (!$('#kpal').hidden) {
      if (e.key === 'Escape') closeK();
      else if (e.key === 'ArrowDown') { e.preventDefault(); moveK(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveK(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); const x = kList[kSel]; if (x) { if (x.act) x.act(); else location.hash = x.href; } closeK(); }
      return;
    }
    if (e.key === 'Escape') $('#pop').hidden = true;
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.classList.contains('g')) { e.preventDefault(); showPop(document.activeElement); }
  });
  $('#kq').addEventListener('input', (e) => drawK(e.target.value));
  window.addEventListener('scroll', () => { $('#pop').hidden = true; }, { passive: true });
}
function fallbackCopy(t, done) { const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Não foi possível copiar'); } ta.remove(); }

/* ---------- rotas ---------- */
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  $('#pop').hidden = true;
  if (!$('#kpal').hidden) closeK();
  if (parts[0] === 'aula') {
    const a = findAula(parts[1]);
    if (!a) { renderHome(); buildSide(); return; }
    renderAula(a, parts[2] ? Math.max(0, +parts[2] - 1) : 0, parts[3] || 'c', parts[4]);
    return;
  }
  if (parts[0] === 'modo-professor') { store.set('bdesp_prof', true); location.hash = '#/'; location.reload(); return; }
  if (['console', 'prancheta', 'comandos'].includes(parts[0]) && !toolsOpen()) { renderLockedTool({ console: 'Console SQL', prancheta: 'Prancheta E-R', comandos: 'Comandos SQL' }[parts[0]]); return; }
  if (parts[0] === 'console') { document.title = 'Console SQL · Banco de Dados'; buildSide(); renderConsole($('#view')); window.scrollTo(0, 0); return; }
  if (parts[0] === 'preparacao') { buildSide(); renderPreparacao($('#view')); window.scrollTo(0, 0); return; }
  if (parts[0] === 'prancheta') { buildSide(); renderPranchetaPage(); window.scrollTo(0, 0); return; }
  if (parts[0] === 'comandos') { buildSide(); renderComandos(parts[1]); return; }
  buildSide(); renderHome(); window.scrollTo(0, 0);
}
function boot() {
  const t = store.get('bdesp_theme', null); if (t) document.documentElement.dataset.theme = t;
  resolveParts(); buildShell(); buildIndex(); initGlobal(); initErDrag();
  window.addEventListener('hashchange', route);
  route();
}
