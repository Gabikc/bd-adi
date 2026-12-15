'use strict';
/* =====================================================================
   Prancheta E-R: desenhe um diagrama entidade-relacionamento no navegador.
   Usa o mesmo desenho dos diagramas do site (erInner).
   ===================================================================== */
const PR_KEY = 'bdesp_prancheta_v1';
const PR_EXAMPLE = { nodes: [
  { id: 'n1', t: 'e', l: 'Aluno', x: 164, y: 190 }, { id: 'n2', t: 'r', l: 'cursa', x: 394, y: 190 }, { id: 'n3', t: 'e', l: 'Disciplina', x: 623, y: 190 },
  { id: 'n4', t: 'a', l: 'matricula', k: 1, x: 98, y: 100 }, { id: 'n5', t: 'a', l: 'nome', x: 205, y: 92 }, { id: 'n6', t: 'a', l: 'nota', x: 394, y: 281 },
  { id: 'n7', t: 'a', l: 'codigo', k: 1, x: 574, y: 100 }, { id: 'n8', t: 'a', l: 'nome', x: 681, y: 100 },
], edges: [['n1', 'n2', '(0,N)'], ['n3', 'n2', '(1,N)'], ['n1', 'n4'], ['n1', 'n5'], ['n2', 'n6'], ['n3', 'n7'], ['n3', 'n8']] };

function renderPrancheta(el) {
  let S = store.get(PR_KEY, null) || JSON.parse(JSON.stringify(PR_EXAMPLE));
  let sel = null, linkFrom = null, linking = false;
  const W = 820, H = 480;
  const save = () => store.set(PR_KEY, S);
  const nid = () => 'n' + (Math.max(0, ...S.nodes.map((n) => +n.id.slice(1) || 0)) + 1);
  const node = (id) => S.nodes.find((n) => n.id === id);
  const isEnt = (n) => n && (n.t === 'e' || n.t === 'w');

  el.innerHTML = `<div class="pr">
    <div class="pr-bar">
      <button class="smallbtn" data-add="e">${ic('plus', 14)} Entidade</button>
      <button class="smallbtn" data-add="r">${ic('plus', 14)} Relacionamento</button>
      <button class="smallbtn" data-add="a">${ic('plus', 14)} Atributo</button>
      <button class="smallbtn" id="pr-link" aria-pressed="false">${ic('link', 14)} Ligar</button>
      <span class="sp"></span>
      <button class="smallbtn" id="pr-ex">Exemplo</button>
      <button class="smallbtn" id="pr-clear">${ic('trash', 14)} Limpar</button>
      <button class="smallbtn" id="pr-svg">${ic('download', 14)} Baixar SVG</button>
    </div>
    <div class="pr-body">
      <div class="pr-canvas"><svg class="er pr-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Prancheta de diagrama E-R"></svg><div class="pr-tip"></div></div>
      <aside class="pr-insp"></aside>
    </div></div>`;
  const svg = $('.pr-svg', el), insp = $('.pr-insp', el), tipEl = $('.pr-tip', el);

  const draw = () => {
    svg.innerHTML = `<rect class="pr-bg" x="0" y="0" width="${W}" height="${H}"/>` + erInner({ nodes: S.nodes, edges: S.edges }, null);
    if (sel) { const g = $(`g.nd[data-n="${sel}"]`, svg); if (g) g.classList.add('sel'); }
    if (linkFrom) { const g = $(`g.nd[data-n="${linkFrom}"]`, svg); if (g) g.classList.add('src'); }
    tipEl.textContent = linking ? (linkFrom ? 'Agora clique no elemento de destino.' : 'Modo ligar: clique no primeiro elemento.') : 'Arraste para mover · clique para editar · duplo clique para renomear';
    drawInsp();
  };
  function drawInsp() {
    const n = sel && node(sel);
    if (!n) {
      insp.innerHTML = `<h4>Como usar</h4><ol class="pr-help"><li>Adicione entidades, relacionamentos e atributos pela barra.</li><li>Use <b>Ligar</b> e clique em dois elementos para conectá-los.</li><li>Clique num elemento para renomear, marcar chave ou definir cardinalidades.</li></ol><p class="muted">O desenho fica salvo neste navegador.</p>`;
      return;
    }
    const kind = { e: 'Entidade', w: 'Entidade fraca', r: 'Relacionamento', a: 'Atributo' }[n.t];
    const edges = S.edges.map((e, i) => [e, i]).filter(([e]) => e[0] === n.id || e[1] === n.id);
    insp.innerHTML = `<h4>${kind}</h4>
      <label class="fld">Nome<input type="text" id="pr-l" value="${esc(n.l)}"></label>
      ${n.t === 'a' ? `<label class="chkline"><input type="checkbox" data-f="k" ${n.k ? 'checked' : ''}> Identificador (chave)</label><label class="chkline"><input type="checkbox" data-f="m" ${n.m ? 'checked' : ''}> Multivalorado</label><label class="chkline"><input type="checkbox" data-f="d" ${n.d ? 'checked' : ''}> Derivado</label>` : ''}
      ${isEnt(n) ? `<label class="chkline"><input type="checkbox" id="pr-weak" ${n.t === 'w' ? 'checked' : ''}> Entidade fraca</label>` : ''}
      ${edges.length ? `<div class="pr-edges"><b>Ligações</b>${edges.map(([e, i]) => { const o = node(e[0] === n.id ? e[1] : e[0]); const card = (isEnt(node(e[0])) && node(e[1]) && node(e[1]).t === 'r'); return `<div class="pr-e"><span>${o ? esc(o.l) : '?'}</span>${card ? `<select data-ei="${i}" aria-label="Cardinalidade">${['', '(0,1)', '(1,1)', '(0,N)', '(1,N)'].map((c) => `<option ${e[2] === c ? 'selected' : ''} value="${c}">${c || 'cardinalidade'}</option>`).join('')}</select>` : ''}<button class="iconmini" data-del-e="${i}" aria-label="Remover ligação">${ic('x', 14)}</button></div>`; }).join('')}</div>` : ''}
      <button class="smallbtn danger" id="pr-del">${ic('trash', 14)} Excluir ${kind.toLowerCase()}</button>`;
    const li = $('#pr-l', insp);
    li.addEventListener('input', () => { n.l = li.value; save(); svg.innerHTML = `<rect class="pr-bg" x="0" y="0" width="${W}" height="${H}"/>` + erInner({ nodes: S.nodes, edges: S.edges }, null); const g = $(`g.nd[data-n="${sel}"]`, svg); if (g) g.classList.add('sel'); });
    $$('[data-f]', insp).forEach((c) => c.onchange = () => { n[c.dataset.f] = c.checked ? 1 : 0; save(); draw(); });
    const wk = $('#pr-weak', insp); if (wk) wk.onchange = () => { n.t = wk.checked ? 'w' : 'e'; save(); draw(); };
    $$('[data-ei]', insp).forEach((s) => s.onchange = () => { S.edges[+s.dataset.ei][2] = s.value; save(); draw(); });
    $$('[data-del-e]', insp).forEach((b) => b.onclick = () => { S.edges.splice(+b.dataset.delE, 1); save(); draw(); });
    $('#pr-del', insp).onclick = () => removeSel();
  }
  const removeSel = () => { if (!sel) return; S.nodes = S.nodes.filter((n) => n.id !== sel); S.edges = S.edges.filter((e) => e[0] !== sel && e[1] !== sel); sel = null; save(); draw(); };

    $$('[data-add]', el).forEach((b) => b.onclick = () => {
    const t = b.dataset.add, id = nid();
    const base = sel && node(sel);
    let x, y;
    if (base && t === 'a' && base.t !== 'a') {
      const ang = [-90, -40, -140, 40, 140, 90][S.edges.filter((e) => e[0] === base.id || e[1] === base.id).length % 6] * Math.PI / 180;
      x = base.x + Math.cos(ang) * 95; y = base.y + Math.sin(ang) * 80;
    } else {
      // primeiro lugar livre numa grade, longe dos elementos existentes
      const free = [];
      for (let gy = 70; gy < H - 40; gy += 90) for (let gx = 90; gx < W - 60; gx += 130) free.push([gx, gy]);
      const spot = free.find(([gx, gy]) => S.nodes.every((n) => Math.hypot(n.x - gx, n.y - gy) > 95)) || [W / 2, H / 2];
      [x, y] = spot;
    }
    const lbl = { e: 'Entidade', r: 'relaciona', a: 'atributo' }[t];
    S.nodes.push({ id, t, l: lbl, x: Math.max(40, Math.min(W - 40, x)), y: Math.max(30, Math.min(H - 30, y)) });
    if (base && t === 'a' && base.t !== 'a') S.edges.push([base.id, id]);
    sel = id; save(); draw(); const li = $('#pr-l', insp); if (li) { li.focus(); li.select(); }
  });
  const lk = $('#pr-link', el);
  lk.onclick = () => { linking = !linking; linkFrom = null; lk.setAttribute('aria-pressed', linking); draw(); };
  $('#pr-ex', el).onclick = () => { S = JSON.parse(JSON.stringify(PR_EXAMPLE)); sel = null; save(); draw(); };
  $('#pr-clear', el).onclick = () => { S = { nodes: [], edges: [] }; sel = null; save(); draw(); };
  $('#pr-svg', el).onclick = () => {
    const css = '.ent{fill:#EEF0FF;stroke:#4F5BD5;stroke-width:1.8}.weak{fill:none;stroke:#D2456B;stroke-width:1.5}.entT{fill:#17171A;font:600 14px sans-serif;text-anchor:middle}.rel{fill:#D2456B}.relT{fill:#fff;font:600 11.5px sans-serif;text-anchor:middle}.att,.att2{fill:#F4F4F2;stroke:#6B6B73;stroke-width:1.1}.att2{fill:none}.attT{fill:#17171A;font:12px sans-serif;text-anchor:middle}.ln{stroke:#6B6B73;stroke-width:1.5;fill:none}.ln.thin{stroke-width:1}.card{fill:#3D47B8;font:600 12px sans-serif}';
    const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><style>${css}</style><rect width="100%" height="100%" fill="#fff"/>${erInner({ nodes: S.nodes, edges: S.edges }, null)}</svg>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'image/svg+xml' })); a.download = 'diagrama-er.svg'; document.body.appendChild(a); a.click(); a.remove();
  };

  svg.addEventListener('pointerdown', (ev) => {
    const g = ev.target.closest('g.nd');
    if (!g) { sel = null; linkFrom = null; draw(); return; }
    const id = g.dataset.n, n = node(id);
    if (linking) {
      if (!linkFrom) { linkFrom = id; draw(); return; }
      if (linkFrom !== id && !S.edges.some((e) => (e[0] === linkFrom && e[1] === id) || (e[0] === id && e[1] === linkFrom))) {
        const a = node(linkFrom), b = n;
        S.edges.push(isEnt(b) && a.t === 'r' ? [id, linkFrom, ''] : [linkFrom, id, '']);
      }
      linkFrom = null; sel = id; save(); draw(); return;
    }
    ev.preventDefault(); sel = id;
    const p0 = svgPt(svg, ev), ox = n.x, oy = n.y;
    const { N } = erPrep({ nodes: S.nodes, edges: S.edges }, null);
    const fol = erFollowers({ nodes: S.nodes, edges: S.edges }, N, id).map((f) => [node(f), node(f).x, node(f).y]);
    svg.setPointerCapture(ev.pointerId); let moved = false, raf = 0;
    const mv = (e) => {
      const p = svgPt(svg, e), dx = p.x - p0.x, dy = p.y - p0.y; if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      n.x = Math.max(40, Math.min(W - 40, ox + dx)); n.y = Math.max(24, Math.min(H - 24, oy + dy));
      fol.forEach(([f, fx, fy]) => { f.x = Math.max(30, Math.min(W - 30, fx + dx)); f.y = Math.max(16, Math.min(H - 16, fy + dy)); });
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; svg.innerHTML = `<rect class="pr-bg" x="0" y="0" width="${W}" height="${H}"/>` + erInner({ nodes: S.nodes, edges: S.edges }, null); const gg = $(`g.nd[data-n="${id}"]`, svg); if (gg) gg.classList.add('sel'); });
    };
    const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); save(); draw(); };
    svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up);
    if (!moved) drawInsp();
  });
  svg.addEventListener('dblclick', (e) => { if (e.target.closest('g.nd')) { const li = $('#pr-l', insp); if (li) { li.focus(); li.select(); } } });
  el.addEventListener('keydown', (e) => { if ((e.key === 'Delete' || e.key === 'Backspace') && sel && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); removeSel(); } });
  el.tabIndex = -1;
  draw();
}
