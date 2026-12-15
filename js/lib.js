'use strict';
/* =====================================================================
   Biblioteca de blocos e widgets do site
   (conteúdo, código com realce, diagramas E-R arrastáveis,
    autoavaliação, arrastar e soltar, ordenar, cartões)
   ===================================================================== */

// animação de consulta SQL: figura com legenda, em cartão claro
function anim(key, legenda) {
  return `<figure class="sqlgif"><img src="${GIF[key]}" alt="Animação: ${legenda.replace(/<[^>]+>/g, '')}" loading="lazy">
    <figcaption>${legenda}</figcaption></figure>`;
}

const MODULES = [];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento: segue em memória */ } },
};
let ANS = store.get('bdesp_ans_v1', {});
const saveAns = () => store.set('bdesp_ans_v1', ANS);
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 19a2 2 0 0 1 2-2h13"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  pencil: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  play: '<path d="M7 5l12 7-12 7V5z"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  max: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  cmd: '<path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  flip: '<path d="M4 8a8 8 0 0 1 14-3l2 2M20 16a8 8 0 0 1-14 3l-2-2"/><path d="M20 3v4h-4M4 21v-4h4"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  python: '<path d="M12 3c-4 0-4 1.8-4 3v2h4.5v1H6c-2 0-3 1.5-3 4s1 4 3 4h2v-2.5c0-1.5 1.2-2.5 2.5-2.5h4c1.4 0 2.5-1 2.5-2.5V6c0-1.5-1.5-3-5.5-3z"/><path d="M12 21c4 0 4-1.8 4-3v-2h-4.5v-1H18c2 0 3-1.5 3-4"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};
const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- blocos de conteúdo ---------- */
const tip = (t, l = 'Ponto-chave') => `<div class="callout"><b>${l}</b><div>${t}</div></div>`;
const trap = (t, l = 'Atenção') => `<div class="callout trap"><b>${l}</b><div>${t}</div></div>`;
const note = (t, l = 'Nota') => `<div class="callout note"><b>${l}</b><div>${t}</div></div>`;
const boxes = (arr, cls = 'grid2') => `<div class="${cls}">${arr.map((b) => `<div class="box"><b class="h">${b[0]}</b><p>${b[1]}</p></div>`).join('')}</div>`;
const ul = (a) => `<ul>${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const ol = (a) => `<ol>${a.map((x) => `<li>${x}</li>`).join('')}</ol>`;
function T(headers, rows, o = {}) {
  const hl = o.hl || [], dim = o.dim || [];
  return (o.cap ? `<div class="tbl-block"><div class="tbl-cap">${o.cap}</div>` : '') + `<div class="tblwrap"><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${hl.includes(i) ? 'hl' : ''} ${dim.includes(i) ? 'dim' : ''}">${r.map((c) => `<td>${c == null ? '<span class="null">NULL</span>' : c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` + (o.cap ? '</div>' : '');
}
const code = (s) => `<pre class="code">${s}</pre>`;
/* esquema relacional: '*col' = PK, '^col' = FK */
function sch(name, cols, refs = []) {
  const c = cols.map((x) => (x.startsWith('*^') ? `<u class="fk">${x.slice(2)}</u>` : x[0] === '*' ? `<u>${x.slice(1)}</u>` : x[0] === '^' ? `<span class="fk">${x.slice(1)}</span>` : x)).join(', ');
  return `<div class="sch"><div class="l">${name}(${c})</div>${refs.map((r) => `<div class="r">${r}</div>`).join('')}</div>`;
}

/* ---------- blocos de código: copiar, executar no console ---------- */
const CODES = [];
const STREAM_RE = /\b(artista|album|musica|usuario|reproducao)\b/i;
function codeBlock(html, raw, lang, o = {}) {
  const i = CODES.push({ raw, lang }) - 1;
  const run = lang === 'sql' && (o.run != null ? o.run : STREAM_RE.test(raw) && !/\b(procedure|trigger|function|delimiter|grant|revoke|create\s+user|create\s+role)\b/i.test(raw));
  const label = { sql: 'SQL', py: 'Python', sh: 'Terminal', txt: 'Texto' }[lang] || lang;
  return `<div class="cb" data-lang="${lang}"><div class="cb-bar"><span class="cb-l">${label}</span><span class="cb-act">${run ? `<button class="cb-btn run" data-run="${i}" title="Abre esta consulta no console SQL do site">${ic('play', 13)}Executar</button>` : ''}<button class="cb-btn" data-copy="${i}" title="Copiar código">${ic('copy', 13)}<span>Copiar</span></button></span></div><pre class="code">${html}</pre></div>`;
}

/* ---------- SQL com realce (palavras-chave clicáveis) ---------- */
const SQL_KW = ['create database','create schema','create table','create or replace view','create view','create procedure','create function','create trigger','create user','create role','create index','drop table','drop view','drop procedure','drop function','drop trigger','drop column','drop user','drop database','alter table','alter view','alter user','truncate table','insert into','delete from','group by','order by','primary key','foreign key','not null','is not null','is null','union all','inner join','left join','right join','full outer join','full join','left outer join','right outer join','cross join','for each row','end if','end case','end loop','end while','end repeat','with check option','not exists','not between','not like','not in','show grants','grant option','flush privileges','identified by','delimiter','select','from','where','having','distinct','and','or','not','in','between','like','as','values','update','set','references','unique','check','default','constraint','join','on','union','intersect','minus','except','exists','any','some','all','limit','offset','asc','desc','count','sum','avg','min','max','round','coalesce','ifnull','concat','upper','lower','length','date','year','month','now','add','modify','rename','column','to','returns','return','begin','end','declare','if','then','else','elseif','while','do','loop','repeat','until','leave','iterate','call','trigger','before','after','insert','delete','case','when','auto_increment','signal','sqlstate','message_text','into','null','with','view','procedure','function','deterministic','temporary','true','false','out','inout','grant','revoke','privileges','commit','rollback','start transaction','use','show','describe','index','cascade','engine','char','varchar','int','integer','smallint','bigint','decimal','datetime','text','enum','boolean','float'];
const SQL_RE = new RegExp('(--[^\\n]*|#[^\\n]*)|(\'(?:[^\'\\\\]|\'\'|\\\\.)*\')|\\b(' + SQL_KW.slice().sort((a, b) => b.length - a.length).map((k) => k.replace(/ /g, '\\s+')).join('|') + ')\\b|\\b(\\d+(?:\\.\\d+)?)\\b', 'gi');
function sqlHL(src) {
  let out = '', last = 0, m;
  SQL_RE.lastIndex = 0;
  while ((m = SQL_RE.exec(src))) {
    out += esc(src.slice(last, m.index));
    if (m[1]) out += `<span class="cm">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="st">${esc(m[2])}</span>`;
    else if (m[3]) {
      const k = m[3].toLowerCase().replace(/\s+/g, ' ');
      const g = typeof GLOSS !== 'undefined' && GLOSS[k];
      out += g ? `<span class="kw g" data-k="${k}" tabindex="0" role="button">${esc(m[3])}</span>` : `<span class="kw">${esc(m[3])}</span>`;
    } else out += `<span class="nu">${m[4]}</span>`;
    last = SQL_RE.lastIndex;
  }
  return out + esc(src.slice(last));
}
const sql = (src, o) => codeBlock(sqlHL(src), src, 'sql', o);
const sqlRun = (src) => sql(src, { run: true });

/* ---------- Python com realce ---------- */
const PY_RE = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[fr]?"(?:[^"\\\n]|\\.)*"|[fr]?'(?:[^'\\\n]|\\.)*')|\b(import|from|as|def|return|if|elif|else|for|while|in|not|and|or|with|try|except|finally|raise|class|lambda|None|True|False|pass|break|continue|is|yield)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)(?=\()/g;
function py(src) {
  let out = '', last = 0, m;
  PY_RE.lastIndex = 0;
  while ((m = PY_RE.exec(src))) {
    out += esc(src.slice(last, m.index));
    out += m[1] ? `<span class="cm">${esc(m[1])}</span>` : m[2] ? `<span class="st">${esc(m[2])}</span>` : m[3] ? `<span class="kw">${m[3]}</span>` : m[4] ? `<span class="nu">${m[4]}</span>` : `<span class="fn">${m[5]}</span>`;
    last = PY_RE.lastIndex;
  }
  return codeBlock(out + esc(src.slice(last)), src, 'py');
}
/* terminal: linhas com comentário # em cinza */
const sh = (src) => codeBlock(src.split('\n').map((l) => (l.trim().startsWith('#') ? `<span class="cm">${esc(l)}</span>` : `<span class="pr">$</span> ${esc(l)}`)).join('\n'), src, 'sh');

const flow = (a) => `<div class="flow">${a.map((x, i) => (i ? '<span class="ar">' + ic('right', 16) + '</span>' : '') + `<span class="n">${x}</span>`).join('')}</div>`;
const qa = (q, a) => `<details class="qa"><summary><span>${q}</span>${ic('chev', 18)}</summary><div class="qa-a">${a}</div></details>`;

/* =====================================================================
   Diagrama E-R (SVG) com elementos arrastáveis
   ===================================================================== */
function edgePt(n, tx, ty) {
  const dx = tx - n.x, dy = ty - n.y;
  if (!dx && !dy) return [n.x, n.y];
  const hw = n.w / 2, hh = n.h / 2;
  let k;
  if (n.t === 'a' || n.t === 'g') k = 1 / Math.sqrt((dx * dx) / (hw * hw) + (dy * dy) / (hh * hh));
  else if (n.t === 'r') k = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh);
  else k = Math.min(hw / Math.max(Math.abs(dx), 1e-9), hh / Math.max(Math.abs(dy), 1e-9));
  return [n.x + dx * k, n.y + dy * k];
}
function cardLabel(p, q, txt) {
  const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  let px = -uy, py_ = ux;
  if (Math.abs(uy) > 0.75) { if (px < 0) { px = -px; py_ = -py_; } } else if (py_ > 0) { px = -px; py_ = -py_; }
  const x = p[0] + ux * 24 + px * 12, y = p[1] + uy * 24 + py_ * 12;
  return `<text class="card" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${txt}</text>`;
}
function erPrep(spec, pos) {
  const step = spec.step == null ? 99 : spec.step;
  const N = {};
  spec.nodes.forEach((n0) => {
    let n = Object.assign({ s: 1 }, n0);
    if (n.up && step >= n.up[0]) n = Object.assign(n, n.up[1]);
    if (n.ws != null && step >= n.ws) n.t = 'w';
    const L = (n.l || '').split('\n').reduce((a, b) => Math.max(a, b.length), 0);
    if (!n.w) n.w = n.t === 'e' || n.t === 'w' ? Math.max(96, L * 9 + 30) : n.t === 'r' ? Math.max(92, L * 8.6 + 46) : n.t === 'a' ? Math.max(58, L * 6.8 + 22) : n.t === 'g' ? 26 : 100;
    if (!n.h) n.h = n.t === 'e' ? 44 : n.t === 'w' ? 48 : n.t === 'r' ? 54 : n.t === 'a' ? 28 : n.t === 'g' ? 26 : 60;
    if (pos && pos[n.id]) { n.x = pos[n.id][0]; n.y = pos[n.id][1]; }
    N[n.id] = n;
  });
  return { N, step };
}
function erInner(spec, pos) {
  const { N, step } = erPrep(spec, pos);
  const vis = (n) => n && n.s <= step;
  let boxes_ = '', lines = '', shapes = '', labels = '';
  const showLab = step >= (spec.ls == null ? 0 : spec.ls);
  spec.edges.forEach((e) => {
    const [a, b, la, lb, o = {}] = e;
    const A = N[a], B = N[b];
    if (!vis(A) || !vis(B) || (o.s || 0) > step) return;
    const thin = A.t === 'a' || B.t === 'a' ? ' thin' : '';
    let p0, p1;
    const via = o.via && !(pos && (pos[a] || pos[b])) ? o.via : null; // se o usuário moveu, a linha fica reta
    if (via) {
      p0 = edgePt(A, via[0], via[1]); p1 = edgePt(B, via[0], via[1]);
      lines += `<path class="ln${thin}" data-a="${a}" data-b="${b}" d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${via[0]} ${via[1]} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}"/>`;
      if (showLab && la) labels += cardLabel(p0, via, la);
      if (showLab && lb) labels += cardLabel(p1, via, lb);
    } else {
      p0 = edgePt(A, B.x, B.y); p1 = edgePt(B, A.x, A.y);
      lines += `<line class="ln${thin}" data-a="${a}" data-b="${b}" x1="${p0[0].toFixed(1)}" y1="${p0[1].toFixed(1)}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}"/>`;
      if (showLab && la) labels += cardLabel(p0, p1, la);
      if (showLab && lb) labels += cardLabel(p1, p0, lb);
    }
  });
  Object.values(N).forEach((n) => {
    if (!vis(n)) return;
    const x = n.x, y = n.y, w = n.w, h = n.h, lines_ = (n.l || '').split('\n');
    const tx = (dy = 5) => lines_.map((t, i) => `<tspan x="${x}" dy="${i ? 15 : dy - (lines_.length - 1) * 7.5}">${t}</tspan>`).join('');
    let s = '';
    if (n.t === 'e') s = `<rect class="ent" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3"/><text class="entT" y="${y}">${tx()}</text>`;
    else if (n.t === 'w') s = `<rect class="ent" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" style="stroke:var(--rel)"/><rect class="weak" x="${x - w / 2 + 5}" y="${y - h / 2 + 5}" width="${w - 10}" height="${h - 10}"/><text class="entT" y="${y}">${tx()}</text>`;
    else if (n.t === 'r') s = `<polygon class="rel" points="${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2} ${x - w / 2},${y}"/><text class="relT" y="${y}">${tx()}</text>`;
    else if (n.t === 'a') {
      const dash = n.d ? ' stroke-dasharray="4 3"' : '', und = n.k ? ' text-decoration="underline"' : n.p ? ' text-decoration="underline" style="text-decoration-style:dashed"' : '';
      s = `${n.m ? `<ellipse class="att2" cx="${x}" cy="${y}" rx="${w / 2 + 4}" ry="${h / 2 + 4}"/>` : ''}<ellipse class="att${n.k ? ' key' : ''}" cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}"${dash}/><text class="attT" x="${x}" y="${y + 4}"${und}>${n.l}</text>`;
    } else if (n.t === 'g') s = `<circle class="gen" cx="${x}" cy="${y}" r="13"/><text class="genT" x="${x}" y="${y + 5}">${n.l}</text>`;
    else if (n.t === 'box') { boxes_ += `<rect class="agg" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="10"/><text class="aggT" x="${x - w / 2 + 10}" y="${y - h / 2 + 16}">${n.l}</text>`; return; }
    else if (n.t === 'cap') { shapes += `<text class="cap" x="${x}" y="${y}">${n.l}</text>`; return; }
    shapes += `<g class="nd" data-n="${n.id}">${s}</g>`;
  });
  return `${boxes_}${lines}${shapes}${labels}`;
}
const ER_REG = [];
function er(spec) {
  const id = ER_REG.push({ spec, pos: {} }) - 1;
  const W = spec.w || 600, H = spec.h || 200;
  return `<div class="erwrap" data-er="${id}"><div class="er-tools"><span class="er-hint">${ic('move', 13)}Arraste os elementos</span><button class="er-btn" data-er-reset title="Restaurar posições" aria-label="Restaurar posições">${ic('undo', 15)}</button><button class="er-btn" data-er-full title="Ampliar" aria-label="Ampliar diagrama">${ic('max', 15)}</button></div><div class="ern" style="min-width:${Math.min(W, spec.minw || 520)}px"><svg class="er" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.12)}px;margin:0 auto" role="img" aria-label="${esc(spec.alt || 'Diagrama entidade-relacionamento')}" xmlns="http://www.w3.org/2000/svg">${erInner(spec, null)}</svg></div></div>`;
}
/* quem acompanha o elemento arrastado: atributos ligados a ele (e os sub-atributos) */
function erFollowers(spec, N, id) {
  const out = new Set(), q = [id];
  const deg = {}; spec.edges.forEach((e) => { deg[e[0]] = (deg[e[0]] || 0) + 1; deg[e[1]] = (deg[e[1]] || 0) + 1; });
  while (q.length) {
    const cur = q.shift();
    spec.edges.forEach((e) => {
      const other = e[0] === cur ? e[1] : e[1] === cur ? e[0] : null;
      if (!other || other === id || out.has(other) || !N[other]) return;
      if (N[other].t === 'a' && (N[cur].t !== 'a' || deg[other] <= 2)) { out.add(other); q.push(other); }
    });
  }
  return [...out];
}
function svgPt(svg, e) {
  // mapeia a posição do ponteiro para as coordenadas do viewBox (o SVG mantém a proporção do viewBox)
  const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
  const k = Math.min(r.width / vb.width, r.height / vb.height) || 1;
  const ox = (r.width - vb.width * k) / 2, oy = (r.height - vb.height * k) / 2;
  return { x: vb.x + (e.clientX - r.left - ox) / k, y: vb.y + (e.clientY - r.top - oy) / k };
}
function initErDrag() {
  document.addEventListener('pointerdown', (ev) => {
    const g = ev.target.closest && ev.target.closest('.erwrap[data-er] g.nd');
    if (!g || ev.button > 0) return;
    const wrap = g.closest('.erwrap'), R = ER_REG[+wrap.dataset.er], svg = $('svg.er', wrap);
    if (!R) return;
    ev.preventDefault();
    const nid = g.dataset.n, { N } = erPrep(R.spec, R.pos);
    const ids = [nid, ...erFollowers(R.spec, N, nid)];
    const start = svgPt(svg, ev), base = ids.map((i) => [i, N[i].x, N[i].y]);
    const vb = svg.viewBox.baseVal;
    let raf = 0;
    svg.setPointerCapture(ev.pointerId);
    wrap.classList.add('dragging');
    const move = (e) => {
      const p = svgPt(svg, e), dx = p.x - start.x, dy = p.y - start.y;
      base.forEach(([i, x, y]) => { R.pos[i] = [Math.max(20, Math.min(vb.width - 20, x + dx)), Math.max(14, Math.min(vb.height - 14, y + dy))]; });
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; svg.innerHTML = erInner(R.spec, R.pos); });
    };
    const up = () => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); wrap.classList.remove('dragging'); wrap.classList.add('moved'); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  });
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-er-reset]'), f = e.target.closest('[data-er-full]');
    if (r) { const w = r.closest('.erwrap'), R = ER_REG[+w.dataset.er]; R.pos = {}; $('svg.er', w).innerHTML = erInner(R.spec, null); w.classList.remove('moved'); }
    if (f) { const w = f.closest('.erwrap'); const on = w.classList.toggle('er-full'); document.body.classList.toggle('noscroll', on); f.innerHTML = ic(on ? 'x' : 'max', 15); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $$('.erwrap.er-full').forEach((w) => { w.classList.remove('er-full'); document.body.classList.remove('noscroll'); $('[data-er-full]', w).innerHTML = ic('max', 15); }); });
  // realce das ligações ao passar o mouse
  document.addEventListener('pointerover', (e) => {
    const g = e.target.closest && e.target.closest('.erwrap g.nd'); if (!g) return;
    const svg = g.closest('svg'), id = g.dataset.n;
    $$('.ln', svg).forEach((l) => l.classList.toggle('hl', l.dataset.a === id || l.dataset.b === id));
  });
  document.addEventListener('pointerout', (e) => {
    const g = e.target.closest && e.target.closest('.erwrap g.nd'); if (!g) return;
    $$('.ln.hl', g.closest('svg')).forEach((l) => l.classList.remove('hl'));
  });
}
/* diagrama binário rápido: A -R- B. atributos: '*k' chave, '~d' derivado, '+m' multivalorado */
function bin(A, B, R, ca, cb, o = {}) {
  const nodes = [{ id: 'A', t: 'e', l: A, x: 110, y: 66 }, { id: 'R', t: 'r', l: R, x: 300, y: 66 }, { id: 'B', t: 'e', l: B, x: 490, y: 66 }];
  const edges = [['A', 'R', ca], ['R', 'B', '', cb]];
  const add = (list, id, bx) => (list || []).forEach((s, i, arr) => {
    const f = s[0], k = '*~+'.includes(f), l = k ? s.slice(1) : s, nid = id + i;
    nodes.push({ id: nid, t: 'a', l, k: f === '*', d: f === '~', m: f === '+', x: bx + (i - (arr.length - 1) / 2) * 104, y: 148 });
    edges.push([id === 'r' ? 'R' : id.toUpperCase(), nid]);
  });
  add(o.aA, 'a', 110); add(o.aR, 'r', 300); add(o.aB, 'b', 490);
  return er({ w: 600, h: (o.aA || o.aR || o.aB) ? 176 : 118, nodes, edges, alt: `${A} ${R} ${B}` });
}

/* =====================================================================
   Autoavaliação: múltipla escolha
   ===================================================================== */
function renderMCQ(el, q, id, onChange) {
  const draw = () => {
    const a = ANS[id];
    const done = a != null;
    el.innerHTML = `<div class="q-stem">${q.stem}</div><div class="opts">${q.opts.map((o, i) => {
      const cls = done ? (i === q.c ? 'ok' : (i === a ? 'bad' : '')) : '';
      return `<button class="opt ${cls}" data-i="${i}" ${done ? 'disabled' : ''}><span class="bub">${'ABCDE'[i]}</span><span class="opt-t">${o}</span></button>`;
    }).join('')}</div>${done ? `<div class="fb ${a === q.c ? 'good' : 'miss'}"><b class="res">${a === q.c ? ic('check', 16) + ' Correto.' : 'Resposta esperada: alternativa ' + 'ABCDE'[q.c] + '.'}</b>${q.e}${q.w ? ul(q.w) : ''}<button class="smallbtn again">${ic('refresh', 14)} Refazer</button></div>` : ''}`;
    $$('.opt', el).forEach((b) => b.addEventListener('click', () => { ANS[id] = +b.dataset.i; saveAns(); draw(); onChange && onChange(); }));
    const ag = $('.again', el);
    if (ag) ag.addEventListener('click', () => { delete ANS[id]; saveAns(); draw(); onChange && onChange(); });
  };
  draw();
}

/* =====================================================================
   Arrastar e soltar (mouse, caneta e toque)
   el: elemento arrastável; target: seletor do alvo; onDrop(alvo)
   Um toque sem arrastar vira clique normal.
   ===================================================================== */
function draggable(el, targetSel, onDrop, scope) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || el.disabled) return;
    const sx = e.clientX, sy = e.clientY;
    let ghost = null, over = null, off = [0, 0];
    const mv = (ev) => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        const r = el.getBoundingClientRect();
        ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
        document.body.appendChild(ghost); el.classList.add('lifting'); off = [sx - r.left, sy - r.top];
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${ev.clientX - off[0]}px, ${ev.clientY - off[1]}px) rotate(-1.5deg)`;
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      let t = hit && hit.closest(targetSel);
      if (t && scope && !scope.contains(t)) t = null;
      if (t !== over) { if (over) over.classList.remove('over'); over = t; if (over) over.classList.add('over'); }
    };
    const end = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!ghost) return;
      ghost.remove(); el.classList.remove('lifting'); el.dataset.dragged = '1'; setTimeout(() => delete el.dataset.dragged, 30);
      if (over) { over.classList.remove('over'); onDrop(over); }
    };
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  });
}

/* ---------- classificar: cartões arrastados para categorias ---------- */
function renderClassify(el, cfg) {
  const st = {}; let right = 0;
  const order = shuffle(cfg.items.map((_, i) => i));
  el.innerHTML = `${cfg.intro ? `<p class="lead-in">${cfg.intro}</p>` : ''}
    <div class="dnd-hint">${ic('move', 14)} Arraste cada cartão para a categoria certa. Também funciona tocando no cartão e depois na categoria.</div>
    <div class="dnd-pool">${order.map((i) => `<button class="dcard" data-i="${i}">${cfg.items[i].t}</button>`).join('')}</div>
    <div class="dnd-buckets">${cfg.choices.map((c, j) => `<div class="bucket" data-j="${j}" role="button" tabindex="0"><div class="bucket-h"><span>${c}</span><span class="bucket-n">0</span></div><div class="bucket-b"></div></div>`).join('')}</div>
    <div class="dnd-fb" aria-live="polite"></div>
    <div class="score"><span class="sc">0 de ${cfg.items.length} classificados</span><div class="bar"><i style="width:0%"></i></div><button class="smallbtn rs">${ic('refresh', 14)} Recomeçar</button></div>`;
  const fb = $('.dnd-fb', el);
  const show = (i) => {
    const it = cfg.items[i], j = st[i], ok = j === it.a;
    fb.innerHTML = `<div class="fbcard ${ok ? 'good' : 'miss'}"><b>${ok ? ic('check', 15) + ' Certo' : `Você escolheu “${cfg.choices[j]}”. A resposta é “${cfg.choices[it.a]}”.`}</b><span class="fbt">${it.t}</span>${it.why ? `<span>${it.why}</span>` : ''}</div>`;
  };
  const place = (i, j) => {
    if (st[i] != null) return;
    st[i] = j; const it = cfg.items[i], ok = j === it.a; if (ok) right++;
    const card = $(`.dcard[data-i="${i}"]`, el);
    card.classList.remove('sel'); card.classList.add(ok ? 'ok' : 'bad', 'placed');
    if (!ok) card.title = 'Você escolheu: ' + cfg.choices[j];
    const b = $(`.bucket[data-j="${it.a}"]`, el); $('.bucket-b', b).appendChild(card);
    b.classList.add(ok ? 'flash-ok' : 'flash-bad'); setTimeout(() => b.classList.remove('flash-ok', 'flash-bad'), 600);
    $$('.bucket', el).forEach((bk) => { $('.bucket-n', bk).textContent = $$('.dcard', bk).length; });
    const n = Object.keys(st).length;
    $('.sc', el).textContent = n === cfg.items.length ? `${right} de ${cfg.items.length} certos` : `${n} de ${cfg.items.length} classificados · ${right} certos`;
    $('.bar i', el).style.width = (n / cfg.items.length * 100) + '%';
    show(i);
    if (n === cfg.items.length) $('.dnd-pool', el).classList.add('empty-pool');
  };
  let sel = null;
  $$('.dcard', el).forEach((c) => {
    const i = +c.dataset.i;
    draggable(c, '.bucket', (b) => place(i, +b.dataset.j), el);
    c.addEventListener('click', () => {
      if (c.dataset.dragged) return;
      if (st[i] != null) { show(i); return; }
      $$('.dcard.sel', el).forEach((x) => x.classList.remove('sel'));
      if (sel === i) { sel = null; return; }
      sel = i; c.classList.add('sel');
    });
  });
  $$('.bucket', el).forEach((b) => {
    const go = () => { if (sel != null) { place(sel, +b.dataset.j); sel = null; } };
    b.addEventListener('click', (e) => { if (!e.target.closest('.dcard')) go(); });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $('.rs', el).addEventListener('click', () => renderClassify(el, cfg));
}

/* ---------- ordenar: arrastar itens para a sequência certa ---------- */
function renderOrder(el, cfg) {
  let cur = shuffle(cfg.items.map((_, i) => i));
  if (cur.every((v, i) => v === i) && cur.length > 1) cur.reverse();
  const draw = (checked) => {
    el.innerHTML = `${cfg.intro ? `<p class="lead-in">${cfg.intro}</p>` : ''}<div class="dnd-hint">${ic('move', 14)} Arraste os itens (ou use as setas) até a ordem correta.</div>
      <ol class="olist">${cur.map((i, p) => `<li class="oitem ${checked ? (i === p ? 'ok' : 'bad') : ''}" data-i="${i}"><span class="grip">${ic('move', 15)}</span><span class="ot">${cfg.items[i]}</span><span class="oarr"><button class="iconmini" data-mv="-1" aria-label="Subir">${ic('up', 15)}</button><button class="iconmini" data-mv="1" aria-label="Descer">${ic('down', 15)}</button></span></li>`).join('')}</ol>
      <div class="ctrl"><button class="btn sm chk">${ic('check', 16)} Verificar ordem</button><button class="smallbtn shf">${ic('shuffle', 14)} Embaralhar</button></div>
      ${checked ? `<div class="fbcard ${cur.every((v, i) => v === i) ? 'good' : 'miss'}"><b>${cur.every((v, i) => v === i) ? ic('check', 15) + ' Ordem correta.' : `${cur.filter((v, i) => v === i).length} de ${cur.length} itens na posição certa. Ajuste os destacados e verifique de novo.`}</b>${cur.every((v, i) => v === i) && cfg.why ? `<span>${cfg.why}</span>` : ''}</div>` : ''}`;
    const list = $('.olist', el);
    $$('.oitem', el).forEach((li) => {
      li.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || e.button > 0) return;
        e.preventDefault(); li.classList.add('drag'); li.setPointerCapture(e.pointerId);
        const mv = (ev) => {
          const sib = $$('.oitem', list).filter((x) => x !== li);
          const after = sib.find((x) => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
          if (after) { if (li.nextSibling !== after) list.insertBefore(li, after); } else if (list.lastElementChild !== li) list.appendChild(li);
        };
        const up = () => { li.classList.remove('drag'); li.removeEventListener('pointermove', mv); cur = $$('.oitem', list).map((x) => +x.dataset.i); $$('.oitem', list).forEach((x) => x.classList.remove('ok', 'bad')); };
        li.addEventListener('pointermove', mv); li.addEventListener('pointerup', up, { once: true }); li.addEventListener('pointercancel', up, { once: true });
      });
    });
    $$('[data-mv]', el).forEach((b) => b.addEventListener('click', () => {
      const i = +b.closest('.oitem').dataset.i, p = cur.indexOf(i), q = p + +b.dataset.mv;
      if (q < 0 || q >= cur.length) return; [cur[p], cur[q]] = [cur[q], cur[p]]; draw(false);
    }));
    $('.chk', el).onclick = () => draw(true);
    $('.shf', el).onclick = () => { cur = shuffle(cur); draw(false); };
  };
  draw(false);
}

/* ---------- cartões de revisão (frente e verso) ---------- */
function renderCards(el, cfg) {
  let cards = cfg.cards.slice();
  const draw = () => {
    el.innerHTML = `${cfg.intro ? `<p class="lead-in">${cfg.intro}</p>` : ''}<div class="ctrl"><button class="smallbtn shf">${ic('shuffle', 14)} Embaralhar</button><button class="smallbtn all">${ic('flip', 14)} Virar todos</button></div>
      <div class="fcards">${cards.map((c, i) => `<button class="fcard" data-i="${i}" aria-label="Cartão: ${esc(c[0].replace(/<[^>]+>/g, ''))}. Toque para virar."><span class="fin"><span class="ff"><small>Conceito</small><b>${c[0]}</b><i>${ic('flip', 14)} virar</i></span><span class="fb2"><small>${c[0]}</small><span>${c[1]}</span></span></span></button>`).join('')}</div>`;
    $$('.fcard', el).forEach((c) => c.addEventListener('click', () => c.classList.toggle('on')));
    $('.shf', el).onclick = () => { cards = shuffle(cards); draw(); };
    $('.all', el).onclick = () => { const any = $$('.fcard:not(.on)', el).length; $$('.fcard', el).forEach((c) => c.classList.toggle('on', !!any)); };
  };
  draw();
}

/* ---------- checklist de autoavaliação ---------- */
function renderChecklist(el, cfg) {
  el.innerHTML = `${cfg.intro ? `<p class="lead-in">${cfg.intro}</p>` : ''}${cfg.items.map((t, i) => `<label class="chk"><input type="checkbox" data-i="${i}"><span>${t}</span></label>`).join('')}<div class="score" style="margin:12px 0 0"><span class="cs">0 de ${cfg.items.length} itens conferidos</span><div class="bar"><i style="width:0%"></i></div></div>`;
  $$('input', el).forEach((c) => c.addEventListener('change', () => {
    const n = $$('input:checked', el).length; $('.cs', el).textContent = `${n} de ${cfg.items.length} itens conferidos`;
    $('.bar i', el).style.width = (n / cfg.items.length * 100) + '%';
  }));
}
/* ---------- passo a passo ---------- */
function renderStepper(el, cfg) {
  let i = 0;
  const draw = () => {
    const s = cfg.steps[i];
    el.innerHTML = `<div class="stepbar"><button class="smallbtn pv" ${i === 0 ? 'disabled' : ''}>${ic('left', 16)} Anterior</button><div class="stepdots">${cfg.steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><button class="smallbtn nx" ${i === cfg.steps.length - 1 ? 'disabled' : ''}>Próximo ${ic('right', 16)}</button></div><div class="stepinfo"><b>${i + 1}. ${s.t}</b><div>${s.d}</div></div>${cfg.render(i + 1)}`;
    $('.pv', el).onclick = () => { i--; draw(); };
    $('.nx', el).onclick = () => { i++; draw(); };
  };
  draw();
}
