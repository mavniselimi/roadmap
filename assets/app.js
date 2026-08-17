(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const PAGE_SIZE = 50;
  const LAYOUT = { layerGap: 270, nodeW: 220, nodeH: 64, rowGap: 14, top: 96, left: 28 };
  const SOFTWARE_RGB = [47, 107, 255];
  const MECHANICAL_RGB = [228, 87, 87];

  // ---- Collaborative progress layer (thin overlay on the static DAG) ----
  // The static roadmap statuses (✅/🟡/❌) stay untouched in roadmap.json;
  // Supabase rows only OVERRIDE them per node. No row -> baseline applies.
  const PROGRESS_STATUSES = ['todo', 'in_progress', 'blocked', 'done'];
  const PROGRESS_LABELS = { todo: 'Todo', in_progress: 'In Progress', blocked: 'Blocked', done: 'Done' };
  const CONN_LABELS = { live: 'Live', connecting: 'Connecting', reconnecting: 'Reconnecting…', offline: 'Offline', error: 'Error', unconfigured: 'Offline' };
  const NAME_STORAGE_KEY = 'roadmapDisplayName'; // display name only — NOT authentication
  const NOTE_MAX = 2000;

  const state = {
    graph: null,
    paths: null,
    nodesById: new Map(),
    adj: new Map(),
    rev: new Map(),
    positions: new Map(),
    selectedId: null,
    highlightedPath: null,
    view: 'graph',
    pathPage: 1,
    progress: new Map(),          // node_id -> Supabase row (the override layer)
    panelNoteApplied: '',         // last note value programmatically put in the textarea
    connState: 'unconfigured',
    progressControlsBound: false,
  };

  async function fetchJson(url) {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res.json();
  }

  async function autoLoad() {
    try {
      const [graph, paths] = await Promise.all([
        fetchJson('data/roadmap.json'),
        fetchJson('data/paths.json'),
      ]);
      boot(graph, paths);
    } catch (err) {
      console.warn('Auto JSON load failed:', err);
      $('#loadError').classList.remove('hidden');
      $('#subtitle').textContent = 'JSON yüklemek için aşağıdaki yönergeyi kullan.';
      $('#manualFiles').addEventListener('change', manualLoad);
    }
  }

  async function manualLoad(event) {
    const files = [...event.target.files];
    const found = {};
    for (const file of files) {
      try {
        const data = JSON.parse(await file.text());
        if (data.nodes && data.edges) found.graph = data;
        if (data.maximalRootToLeafPaths && data.allDirectedPaths) found.paths = data;
      } catch (err) {
        $('#manualStatus').textContent = `${file.name} okunamadı: ${err.message}`;
        return;
      }
    }
    if (!found.graph || !found.paths) {
      $('#manualStatus').textContent = 'Lütfen data/roadmap.json ve data/paths.json dosyalarının ikisini birden seç.';
      return;
    }
    $('#loadError').classList.add('hidden');
    boot(found.graph, found.paths);
  }

  function boot(graph, paths) {
    state.graph = graph;
    state.paths = paths;
    state.nodesById = new Map(graph.nodes.map(n => [n.id, n]));
    state.adj = new Map(graph.nodes.map(n => [n.id, n.unlocks || []]));
    state.rev = new Map(graph.nodes.map(n => [n.id, n.prerequisites || []]));

    $('#app').classList.remove('hidden');
    $('#criticalBtn').disabled = false;
    $('#resetBtn').disabled = false;
    $('#subtitle').textContent = `${graph.metadata.nodeCount} madde · ${graph.metadata.edgeCount} edge · ${graph.metadata.layerCount} katman · cycle yok · mavi=bilgisayarcı / kırmızı=makineci`;

    renderStats();
    renderDisciplineBanner();
    populateLayerFilter();
    buildGraph();
    bindControls();
    applyFilters();
    renderPaths();
    initProgress();
  }

  function renderStats() {
    const m = state.graph.metadata;
    const stats = [
      [m.nodeCount, 'Node'],
      [m.edgeCount, 'Direct edge'],
      [m.layerCount, 'Katman'],
      [m.rootCount, 'Root'],
      [m.leafCount, 'Leaf'],
      [m.maximalRootToLeafPathCount.toLocaleString('tr-TR'), 'Root→leaf path'],
      [m.allDirectedPathCount.toLocaleString('tr-TR'), 'Tüm yönlü path'],
    ];
    if (m.discipline?.ownerCounts) {
      stats.push([m.discipline.ownerCounts.software, '🖥️ Bil ağırlıklı']);
      stats.push([m.discipline.ownerCounts.shared, '🤝 Ortak']);
      stats.push([m.discipline.ownerCounts.mechanical, '⚙️ Mak ağırlıklı']);
    }
    $('#stats').replaceChildren(...stats.map(([value, label]) => {
      const el = document.createElement('div');
      el.className = 'stat';
      const b = document.createElement('b'); b.textContent = value;
      const s = document.createElement('span'); s.textContent = label;
      el.append(b, s);
      return el;
    }));
  }

  function renderDisciplineBanner() {
    const banner = $('#disciplineBanner');
    const discipline = state.graph.metadata?.discipline;
    if (!banner || !discipline?.sourceIncluded) return;

    banner.classList.remove('hidden');
    banner.replaceChildren();

    const left = document.createElement('div');
    left.className = 'banner-left';
    const title = document.createElement('div');
    title.className = 'banner-title';
    title.textContent = 'Disiplin renk haritası';
    const desc = document.createElement('div');
    desc.className = 'banner-desc';
    desc.textContent = 'Her node’un zemini BIL/MAK ağırlığına göre karışıyor: mavi arttıkça daha bilgisayarcı, kırmızı arttıkça daha makineci. 50/50 civarı mor ton.';
    left.append(title, desc);

    const scale = document.createElement('div');
    scale.className = 'discipline-scale';
    const min = document.createElement('span'); min.textContent = '🖥️ %100 BIL';
    const grad = document.createElement('div'); grad.className = 'discipline-gradient';
    const max = document.createElement('span'); max.textContent = '⚙️ %100 MAK';
    scale.append(min, grad, max);
    left.append(scale);

    const right = document.createElement('div');
    right.className = 'banner-right';
    const cards = [
      [`${discipline.nodeWeightTotals?.bil ?? '—'} / ${discipline.nodeWeightTotals?.mak ?? '—'}`, 'Toplam BIL/MAK ağırlık'],
      [`${discipline.ownerCounts.software} / ${discipline.ownerCounts.shared} / ${discipline.ownerCounts.mechanical}`, '🖥️ / 🤝 / ⚙️ node sayısı'],
      ['Katman 8–10', 'Makinecinin en yoğunlaştığı aralık'],
    ];
    cards.forEach(([v, label]) => {
      const box = document.createElement('div');
      box.className = 'banner-card';
      const b = document.createElement('b'); b.textContent = v;
      const s = document.createElement('span'); s.textContent = label;
      box.append(b, s);
      right.append(box);
    });

    banner.append(left, right);
  }

  function populateLayerFilter() {
    const select = $('#layerFilter');
    if (select.options.length > 1) return;
    for (let i = 0; i < state.graph.metadata.layerCount; i++) {
      const opt = document.createElement('option');
      opt.value = String(i); opt.textContent = `Katman ${i}`;
      select.append(opt);
    }
  }

  function buildGraph() {
    const layerGroups = new Map();
    for (const node of state.graph.nodes) {
      if (!layerGroups.has(node.layer)) layerGroups.set(node.layer, []);
      layerGroups.get(node.layer).push(node);
    }
    for (const list of layerGroups.values()) {
      list.sort((a, b) => b.leverage - a.leverage || a.id.localeCompare(b.id));
    }

    const maxRows = Math.max(...[...layerGroups.values()].map(x => x.length));
    const width = LAYOUT.left * 2 + state.graph.metadata.layerCount * LAYOUT.layerGap;
    const height = LAYOUT.top + maxRows * (LAYOUT.nodeH + LAYOUT.rowGap) + 50;
    const canvas = $('#graphCanvas');
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    $('#edgesSvg').setAttribute('width', width);
    $('#edgesSvg').setAttribute('height', height);
    $('#edgesSvg').setAttribute('viewBox', `0 0 ${width} ${height}`);

    const nodesLayer = $('#nodesLayer');
    nodesLayer.replaceChildren();
    const svg = $('#edgesSvg');
    svg.replaceChildren();

    for (let layer = 0; layer < state.graph.metadata.layerCount; layer++) {
      const label = document.createElement('div');
      label.className = 'layer-label';
      label.style.left = `${LAYOUT.left + layer * LAYOUT.layerGap}px`;
      const count = (layerGroups.get(layer) || []).length;
      const mainLine = document.createElement('span');
      mainLine.className = 'layer-line';
      mainLine.textContent = `KAT ${layer} · ${count} MADDE`;
      const progressLine = document.createElement('span');
      progressLine.className = 'layer-progress';
      progressLine.dataset.layer = String(layer);
      progressLine.textContent = `0 / ${count} DONE`;
      label.append(mainLine, progressLine);
      const workload = state.graph.metadata?.discipline?.layerWorkload?.[String(layer)];
      if (workload) {
        const days = document.createElement('span');
        days.className = 'layer-workload';
        days.textContent = `${workload.bilDays} B / ${workload.makDays} M gün`;
        label.append(days);
      }
      nodesLayer.append(label);

      (layerGroups.get(layer) || []).forEach((node, row) => {
        const x = LAYOUT.left + layer * LAYOUT.layerGap;
        const y = LAYOUT.top + row * (LAYOUT.nodeH + LAYOUT.rowGap);
        state.positions.set(node.id, { x, y });
        nodesLayer.append(makeNode(node, x, y));
      });
    }

    const frag = document.createDocumentFragment();
    for (const edge of state.graph.edges) {
      const p1 = state.positions.get(edge.source);
      const p2 = state.positions.get(edge.target);
      if (!p1 || !p2) continue;
      const x1 = p1.x + LAYOUT.nodeW;
      const y1 = p1.y + LAYOUT.nodeH / 2;
      const x2 = p2.x;
      const y2 = p2.y + LAYOUT.nodeH / 2;
      const dx = Math.max(36, (x2 - x1) * .42);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
      path.setAttribute('class', 'edge');
      path.dataset.source = edge.source;
      path.dataset.target = edge.target;
      frag.append(path);
    }
    svg.append(frag);
  }

  function makeNode(node, x, y) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'node';
    el.dataset.id = node.id;
    el.dataset.status = node.status;
    const disc = getDisciplineAppearance(node);
    el.dataset.owner = node.disciplineOwner || 'unknown';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--bil-pct', disc.bilPctText);
    el.style.setProperty('--discipline-bg', disc.bg);
    el.style.setProperty('--discipline-border', disc.border);
    // Team progress uses its OWN visual channel (corner marker via
    // data-progress) so the BIL/MAK discipline background stays intact.
    el.dataset.progress = effectiveProgress(node.id);
    el.title = `${node.id} — ${node.title} · Team: ${PROGRESS_LABELS[effectiveProgress(node.id)]}`;

    const top = document.createElement('div');
    top.className = 'node-top';
    const id = document.createElement('span'); id.className = 'node-id'; id.textContent = node.id;
    const status = document.createElement('span'); status.textContent = node.status;
    const pri = document.createElement('span'); pri.textContent = node.priority;
    const owner = document.createElement('span'); owner.textContent = `${node.disciplineOwnerIcon || '•'} ${Math.round((node.bilWeight ?? .5) * 100)}/${Math.round((node.makWeight ?? .5) * 100)}`;
    const lev = document.createElement('span'); lev.textContent = `K:${node.leverage}`;
    top.append(id, status, pri, owner, lev);

    const title = document.createElement('div');
    title.className = 'node-title';
    title.textContent = node.title;

    const split = document.createElement('div');
    split.className = 'node-split';
    split.textContent = `BIL ${formatPercent(node.bilWeight)} · MAK ${formatPercent(node.makWeight)}`;

    const progressMarker = document.createElement('span');
    progressMarker.className = 'node-progress-marker';
    progressMarker.setAttribute('aria-hidden', 'true');

    el.append(top, title, split, progressMarker);
    el.addEventListener('click', () => selectNode(node.id));
    return el;
  }

  function bindControls() {
    $$('.tab').forEach(tab => tab.addEventListener('click', () => switchView(tab.dataset.view)));
    ['searchInput', 'statusFilter', 'priorityFilter', 'layerFilter', 'progressFilter'].forEach(id => {
      $('#' + id).addEventListener(id === 'searchInput' ? 'input' : 'change', () => {
        applyFilters();
        if (state.view === 'table') renderTable();
      });
    });
    $('#edgeMode').addEventListener('change', updateFocusStyles);
    $('#criticalBtn').addEventListener('click', () => {
      state.highlightedPath = state.graph.criticalPath;
      state.selectedId = null;
      switchView('graph');
      updateFocusStyles();
      renderCriticalInspector();
      scrollPathIntoView(state.graph.criticalPath);
    });
    $('#resetBtn').addEventListener('click', resetView);

    $('#pathType').addEventListener('change', () => { state.pathPage = 1; renderPaths(); });
    $('#pathSearch').addEventListener('input', () => { state.pathPage = 1; renderPaths(); });
    $('#pathSort').addEventListener('change', () => { state.pathPage = 1; renderPaths(); });
    $('#prevPage').addEventListener('click', () => { if (state.pathPage > 1) { state.pathPage--; renderPaths(); } });
    $('#nextPage').addEventListener('click', () => { state.pathPage++; renderPaths(); });
  }

  function switchView(view) {
    state.view = view;
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
    $$('.view').forEach(v => v.classList.remove('active'));
    $('#' + view + 'View').classList.add('active');
    $('#edgeModeWrap').classList.toggle('hidden', view !== 'graph');
    if (view === 'table') renderTable();
    if (view === 'paths') renderPaths();
  }

  function currentFilteredIds() {
    const q = normalize($('#searchInput').value);
    const status = $('#statusFilter').value;
    const priority = $('#priorityFilter').value;
    const layer = $('#layerFilter').value;
    const progress = $('#progressFilter')?.value || 'all';
    return new Set(state.graph.nodes.filter(n => {
      const matchesQ = !q || normalize(`${n.id} ${n.title}`).includes(q);
      return matchesQ && (status === 'all' || n.status === status) && (priority === 'all' || n.priority === priority) && (layer === 'all' || String(n.layer) === layer) && (progress === 'all' || effectiveProgress(n.id) === progress);
    }).map(n => n.id));
  }

  function normalize(text) {
    return String(text || '').toLocaleLowerCase('tr-TR');
  }

  function applyFilters() {
    const visible = currentFilteredIds();
    $$('.node').forEach(el => el.classList.toggle('filtered-out', !visible.has(el.dataset.id)));
    $('#filterResult').textContent = `${visible.size} / ${state.graph.metadata.nodeCount} madde`;
    updateFocusStyles();
  }

  function ancestorsOf(id) {
    const seen = new Set();
    const stack = [...(state.rev.get(id) || [])];
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      stack.push(...(state.rev.get(cur) || []));
    }
    return seen;
  }

  function descendantsOf(id) {
    const seen = new Set();
    const stack = [...(state.adj.get(id) || [])];
    while (stack.length) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      stack.push(...(state.adj.get(cur) || []));
    }
    return seen;
  }

  function selectNode(id) {
    state.selectedId = id;
    state.highlightedPath = null;
    updateFocusStyles();
    renderInspector(id);
  }

  function updateFocusStyles() {
    const selected = state.selectedId;
    const path = state.highlightedPath;
    const pathSet = new Set(path || []);
    const pathEdges = new Set();
    if (path) for (let i = 0; i < path.length - 1; i++) pathEdges.add(`${path[i]}→${path[i+1]}`);

    const up = selected ? ancestorsOf(selected) : new Set();
    const down = selected ? descendantsOf(selected) : new Set();

    $$('.node').forEach(el => {
      const id = el.dataset.id;
      el.classList.toggle('selected', id === selected);
      el.classList.toggle('related-up', up.has(id));
      el.classList.toggle('related-down', down.has(id));
      el.classList.toggle('path-node', pathSet.has(id));
    });

    const mode = $('#edgeMode')?.value || 'all';
    $$('.edge').forEach(edge => {
      const source = edge.dataset.source;
      const target = edge.dataset.target;
      const focusEdge = selected && ((up.has(source) && (up.has(target) || target === selected)) || ((source === selected || down.has(source)) && down.has(target)));
      const isPath = pathEdges.has(`${source}→${target}`);
      edge.classList.toggle('focus-edge', Boolean(focusEdge));
      edge.classList.toggle('path-edge', isPath);
      const hide = mode === 'off' || (mode === 'focus' && !focusEdge && !isPath);
      edge.classList.toggle('hidden-edge', hide);
    });
  }

  function renderInspector(id) {
    const node = state.nodesById.get(id);
    const inspector = $('#inspector');
    inspector.replaceChildren();

    const idline = document.createElement('div'); idline.className = 'idline'; idline.textContent = node.id;
    const h2 = document.createElement('h2'); h2.textContent = node.title;
    inspector.append(idline, h2);

    const badges = document.createElement('div'); badges.className = 'badges';
    [node.status, node.priority, `Kat ${node.layer}`, `Kaldıraç ${node.leverage}`, `${node.disciplineOwnerIcon || ''} ${node.disciplineOwnerLabel || '—'}`].forEach(x => {
      const b = document.createElement('span'); b.className = 'badge'; b.textContent = x; badges.append(b);
    });
    if (node.titleTruncatedInSource) {
      const b = document.createElement('span'); b.className = 'badge'; b.textContent = 'Başlık kaynakta kısaltılmış'; badges.append(b);
    }
    inspector.append(badges);

    inspector.append(makeDisciplinePanel(node));
    inspector.append(makeProgressPanel(node));

    const grid = document.createElement('div'); grid.className = 'detail-grid';
    const details = [
      [node.rootToNodePathCount, 'Root → bu node path'],
      [node.nodeToLeafPathCount, 'Bu node → leaf path'],
      [node.prerequisites.length, 'Direct prerequisite'],
      [node.unlocks.length, 'Direct unlock'],
    ];
    details.forEach(([v, label]) => {
      const c = document.createElement('div'); c.className = 'detail-card';
      const b = document.createElement('b'); b.textContent = Number(v).toLocaleString('tr-TR');
      const s = document.createElement('span'); s.textContent = label;
      c.append(b, s); grid.append(c);
    });
    inspector.append(grid);

    appendNodeChipSection(inspector, 'Ön koşullar', node.prerequisites);
    appendNodeChipSection(inspector, 'Doğrudan açtığı işler', node.unlocks);

    const actions = document.createElement('div'); actions.className = 'inspector-actions';
    const copy = document.createElement('button'); copy.className = 'btn'; copy.textContent = 'ID’yi kopyala';
    copy.addEventListener('click', () => navigator.clipboard?.writeText(node.id));
    const pathsBtn = document.createElement('button'); pathsBtn.className = 'btn'; pathsBtn.textContent = 'Bu node geçen path’ler';
    pathsBtn.addEventListener('click', () => { $('#pathSearch').value = node.id; state.pathPage = 1; switchView('paths'); });
    actions.append(copy, pathsBtn); inspector.append(actions);
  }

  function makeDisciplinePanel(node) {
    const disc = getDisciplineAppearance(node);
    const wrap = document.createElement('section');
    wrap.className = 'discipline-panel';

    const top = document.createElement('div');
    top.className = 'discipline-panel-top';
    const title = document.createElement('h3');
    title.textContent = 'Disiplin karışımı';
    const meta = document.createElement('div');
    meta.className = 'discipline-panel-meta';
    meta.textContent = `${node.disciplineOwnerIcon || ''} ${node.disciplineOwnerLabel || 'Belirsiz'}`;
    top.append(title, meta);

    const meter = document.createElement('div');
    meter.className = 'mix-meter';
    meter.style.setProperty('--bil-pct', disc.bilPctText);

    const labels = document.createElement('div');
    labels.className = 'mix-labels';
    const left = document.createElement('span'); left.textContent = `🖥️ BIL ${formatPercent(node.bilWeight)}`;
    const right = document.createElement('span'); right.textContent = `⚙️ MAK ${formatPercent(node.makWeight)}`;
    labels.append(left, right);

    const note = document.createElement('div');
    note.className = 'muted small';
    note.textContent = 'Zemin rengi bu orana göre karışır; mor tonlar ortak oturulması gereken işleri işaret eder.';

    wrap.append(top, meter, labels, note);
    return wrap;
  }

  function appendNodeChipSection(parent, title, ids) {
    const h = document.createElement('h3'); h.textContent = `${title} (${ids.length})`; parent.append(h);
    if (!ids.length) {
      const p = document.createElement('div'); p.className = 'muted'; p.textContent = 'Yok'; parent.append(p); return;
    }
    const list = document.createElement('div'); list.className = 'chip-list';
    ids.forEach(id => {
      const btn = document.createElement('button'); btn.className = 'node-chip'; btn.textContent = id;
      btn.title = state.nodesById.get(id)?.title || id;
      tintElementWithNode(btn, state.nodesById.get(id));
      markChipProgress(btn, id);
      btn.addEventListener('click', () => { selectNode(id); scrollNodeIntoView(id); });
      list.append(btn);
    });
    parent.append(list);
  }

  function renderCriticalInspector() {
    const inspector = $('#inspector');
    inspector.replaceChildren();
    const h2 = document.createElement('h2'); h2.textContent = 'Kritik yol';
    const p = document.createElement('p'); p.className = 'muted'; p.textContent = `${state.graph.criticalPath.length} node · grafikteki en uzun prerequisite zinciri`;
    const chain = document.createElement('div'); chain.className = 'chip-list';
    state.graph.criticalPath.forEach(id => {
      const b = document.createElement('button'); b.className = 'node-chip'; b.textContent = id;
      tintElementWithNode(b, state.nodesById.get(id));
      markChipProgress(b, id);
      b.addEventListener('click', () => selectNode(id)); chain.append(b);
    });
    inspector.append(h2, p, chain);
  }

  function scrollNodeIntoView(id) {
    const el = document.querySelector(`.node[data-id="${CSS.escape(id)}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
  }

  function scrollPathIntoView(path) {
    if (!path?.length) return;
    scrollNodeIntoView(path[Math.floor(path.length / 2)]);
  }

  function resetView() {
    state.selectedId = null;
    state.highlightedPath = null;
    $('#searchInput').value = '';
    $('#statusFilter').value = 'all';
    $('#priorityFilter').value = 'all';
    $('#layerFilter').value = 'all';
    $('#progressFilter').value = 'all';
    $('#edgeMode').value = 'all';
    applyFilters();
    $('#inspector').innerHTML = '<div class="empty-inspector"><h2>Bir node seç</h2><p>Node\'a tıklayınca ön koşulları, açtığı işler, path sayıları ve upstream/downstream zinciri burada görünür. Renk tonu BIL/MAK karışımını gösterir.</p></div>';
    $('#graphViewport').scrollTo({ left: 0, top: 0, behavior: 'smooth' });
    if (state.view === 'table') renderTable();
  }

  function renderTable() {
    const visible = currentFilteredIds();
    const body = $('#nodesTableBody');
    body.replaceChildren();
    const frag = document.createDocumentFragment();
    state.graph.nodes.filter(n => visible.has(n.id)).forEach(node => {
      const tr = document.createElement('tr');
      tr.dataset.nodeId = node.id;
      tintElementWithNode(tr, node, true);
      const progressStatus = effectiveProgress(node.id);
      const progressTd = td(PROGRESS_LABELS[progressStatus], 'progress-cell', () => { switchView('graph'); selectNode(node.id); scrollNodeIntoView(node.id); });
      progressTd.dataset.progress = progressStatus;
      progressTd.title = 'Team progress — inspector\'da düzenlemek için tıkla';
      tr.append(
        td(node.id, 'table-id', () => { switchView('graph'); selectNode(node.id); scrollNodeIntoView(node.id); }),
        td(node.title),
        td(node.priority),
        td(node.status),
        progressTd,
        td(node.layer),
        td(node.leverage),
        td(formatPercent(node.bilWeight)),
        td(formatPercent(node.makWeight)),
        td(`${node.disciplineOwnerIcon || ''} ${node.disciplineOwnerLabel || '—'}`),
        td(node.prerequisites.join(', ') || '—', 'dep-list'),
        td(node.unlocks.join(', ') || '—', 'dep-list')
      );
      frag.append(tr);
    });
    body.append(frag);
  }

  function td(value, className = '', onClick = null) {
    const cell = document.createElement('td');
    cell.textContent = value;
    if (className) cell.className = className;
    if (onClick) cell.addEventListener('click', onClick);
    return cell;
  }

  function getFilteredPaths() {
    const type = $('#pathType').value;
    const base = type === 'maximal' ? state.paths.maximalRootToLeafPaths : state.paths.allDirectedPaths;
    const q = normalize($('#pathSearch').value.trim());
    let rows = base.map((path, index) => ({ path, index }));
    if (q) {
      rows = rows.filter(({ path }) => path.some(id => normalize(`${id} ${state.nodesById.get(id)?.title || ''}`).includes(q)));
    }
    const sort = $('#pathSort').value;
    if (sort === 'length-desc') rows.sort((a, b) => b.path.length - a.path.length || a.index - b.index);
    if (sort === 'length-asc') rows.sort((a, b) => a.path.length - b.path.length || a.index - b.index);
    return { rows, type };
  }

  function renderPaths() {
    if (!state.paths) return;
    const { rows, type } = getFilteredPaths();
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    state.pathPage = Math.min(Math.max(1, state.pathPage), pages);
    const start = (state.pathPage - 1) * PAGE_SIZE;
    const pageRows = rows.slice(start, start + PAGE_SIZE);

    $('#pathsSummary').textContent = `${rows.length.toLocaleString('tr-TR')} path eşleşti · ${type === 'maximal' ? 'root→leaf tam zincirler' : 'tüm olası yönlü dependency zincirleri'}`;
    $('#pageInfo').textContent = `${state.pathPage} / ${pages}`;
    $('#prevPage').disabled = state.pathPage <= 1;
    $('#nextPage').disabled = state.pathPage >= pages;

    const list = $('#pathsList'); list.replaceChildren();
    const frag = document.createDocumentFragment();
    pageRows.forEach(({ path, index }) => {
      const card = document.createElement('div'); card.className = 'path-card';
      const meta = document.createElement('div'); meta.className = 'path-meta'; meta.textContent = `#${index + 1} · ${path.length} node · ${path[0]} → ${path[path.length - 1]}`;
      const chain = document.createElement('div'); chain.className = 'path-chain';
      path.forEach((id, i) => {
        const chip = document.createElement('span'); chip.className = 'path-node-chip'; chip.textContent = id; chip.title = state.nodesById.get(id)?.title || id;
        tintElementWithNode(chip, state.nodesById.get(id));
        markChipProgress(chip, id);
        chain.append(chip);
        if (i < path.length - 1) { const arrow = document.createElement('span'); arrow.className = 'arrow'; arrow.textContent = '→'; chain.append(arrow); }
      });
      card.append(meta, chain);
      card.addEventListener('click', () => {
        state.highlightedPath = path;
        state.selectedId = null;
        switchView('graph');
        updateFocusStyles();
        renderPathInspector(path, index + 1, type);
        scrollPathIntoView(path);
      });
      frag.append(card);
    });
    list.append(frag);
  }

  function renderPathInspector(path, index, type) {
    const inspector = $('#inspector'); inspector.replaceChildren();
    const h2 = document.createElement('h2'); h2.textContent = `Path #${index}`;
    const p = document.createElement('p'); p.className = 'muted'; p.textContent = `${path.length} node · ${type === 'maximal' ? 'root→leaf' : 'yönlü alt zincir'}`;
    const chain = document.createElement('div'); chain.className = 'chip-list';
    path.forEach(id => {
      const b = document.createElement('button'); b.className = 'node-chip'; b.textContent = id;
      tintElementWithNode(b, state.nodesById.get(id));
      markChipProgress(b, id);
      b.addEventListener('click', () => selectNode(id)); chain.append(b);
    });
    const copy = document.createElement('button'); copy.className = 'btn'; copy.textContent = 'Path’i kopyala';
    copy.addEventListener('click', () => navigator.clipboard?.writeText(path.join(' -> ')));
    const actions = document.createElement('div'); actions.className = 'inspector-actions'; actions.append(copy);
    inspector.append(h2, p, chain, actions);
  }

  function getDisciplineAppearance(node) {
    const bil = typeof node?.bilWeight === 'number' ? node.bilWeight : 0.5;
    const mak = typeof node?.makWeight === 'number' ? node.makWeight : (1 - bil);
    const mix = blendRgb(SOFTWARE_RGB, MECHANICAL_RGB, mak);
    return {
      bil,
      mak,
      bilPctText: `${Math.max(0, Math.min(100, Math.round(bil * 100)))}%`,
      mix,
      bg: `rgba(${mix[0]}, ${mix[1]}, ${mix[2]}, 0.18)`,
      border: `rgba(${mix[0]}, ${mix[1]}, ${mix[2]}, 0.65)`,
      chipBg: `rgba(${mix[0]}, ${mix[1]}, ${mix[2]}, 0.18)`,
      chipBorder: `rgba(${mix[0]}, ${mix[1]}, ${mix[2]}, 0.60)`,
      rowBg: `rgba(${mix[0]}, ${mix[1]}, ${mix[2]}, 0.09)`,
    };
  }

  function tintElementWithNode(el, node, subtle = false) {
    if (!node) return;
    const disc = getDisciplineAppearance(node);
    el.style.borderColor = disc.chipBorder;
    el.style.backgroundColor = subtle ? disc.rowBg : disc.chipBg;
  }

  function blendRgb(a, b, t) {
    const clampT = Math.max(0, Math.min(1, Number(t) || 0));
    return [0, 1, 2].map(i => Math.round(a[i] * (1 - clampT) + b[i] * clampT));
  }

  function formatPercent(value) {
    const n = typeof value === 'number' ? value : 0;
    return `%${Math.round(n * 100)}`;
  }

  /* ================================================================
     Collaborative progress layer
     ----------------------------------------------------------------
     Everything below is the thin online overlay:
       - static roadmap.json statuses stay the immutable baseline
       - Supabase rows (via ProgressStore) override per node
       - last write wins, no auth, two-person board
     The DAG viewer itself works fully without any of this (offline
     roadmap mode) — these functions all degrade gracefully.
     ================================================================ */

  function baselineProgress(node) {
    // Derive the initial board status from the static roadmap so we
    // never need to pre-insert 386 rows into Supabase.
    if (node?.status === '✅') return 'done';
    if (node?.status === '🟡') return 'in_progress';
    return 'todo'; // ❌ and anything unexpected
  }

  function effectiveProgress(id) {
    const row = state.progress.get(id);
    if (row && PROGRESS_STATUSES.includes(row.progress_status)) return row.progress_status;
    return baselineProgress(state.nodesById.get(id));
  }

  function markChipProgress(el, id) {
    el.dataset.nodeId = id;
    el.dataset.progress = effectiveProgress(id);
  }

  function displayName() {
    let value = '';
    try { value = localStorage.getItem(NAME_STORAGE_KEY) || ''; } catch (_) { /* storage blocked */ }
    value = value.trim().slice(0, 40);
    return value || 'Anonymous';
  }

  function showToast(message, kind = 'info') {
    const host = $('#toasts');
    if (!host) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.dataset.kind = kind;
    toast.textContent = message; // textContent only — notes/names must never be injected as HTML
    host.append(toast);
    while (host.children.length > 4) host.firstChild.remove();
    setTimeout(() => toast.remove(), 4500);
  }

  function progressCounts() {
    const counts = { todo: 0, in_progress: 0, blocked: 0, done: 0 };
    for (const n of state.graph.nodes) counts[effectiveProgress(n.id)]++;
    return counts;
  }

  function renderProgressSummary() {
    if (!state.graph) return;
    const total = state.graph.metadata.nodeCount;
    const c = progressCounts();
    $('#progressSummary').classList.remove('hidden');
    $('#psTotal').textContent = total;
    $('#psDone').textContent = c.done;
    $('#psInProgress').textContent = c.in_progress;
    $('#psBlocked').textContent = c.blocked;
    $('#psTodo').textContent = c.todo;
    const pct = total ? (c.done / total) * 100 : 0;
    $('#psPct').textContent = `%${pct.toFixed(1)}`;
    $('#psBarDone').style.width = `${(c.done / total) * 100}%`;
    $('#psBarInProgress').style.width = `${(c.in_progress / total) * 100}%`;
    $('#psBarBlocked').style.width = `${(c.blocked / total) * 100}%`;
  }

  function updateLayerProgress() {
    if (!state.graph) return;
    const totals = new Map();
    const dones = new Map();
    for (const n of state.graph.nodes) {
      totals.set(n.layer, (totals.get(n.layer) || 0) + 1);
      if (effectiveProgress(n.id) === 'done') dones.set(n.layer, (dones.get(n.layer) || 0) + 1);
    }
    $$('.layer-progress').forEach(el => {
      const layer = Number(el.dataset.layer);
      el.textContent = `${dones.get(layer) || 0} / ${totals.get(layer) || 0} DONE`;
    });
  }

  function updateNodeVisual(id) {
    const status = effectiveProgress(id);
    const label = PROGRESS_LABELS[status];
    const node = state.nodesById.get(id);
    const escaped = CSS.escape(id);
    const nodeEl = document.querySelector(`.node[data-id="${escaped}"]`);
    if (nodeEl) {
      nodeEl.dataset.progress = status;
      if (node) nodeEl.title = `${node.id} — ${node.title} · Team: ${label}`;
    }
    document.querySelectorAll(`[data-node-id="${escaped}"]`).forEach(el => {
      if (el.tagName === 'TR') {
        const cell = el.querySelector('.progress-cell');
        if (cell) { cell.dataset.progress = status; cell.textContent = label; }
      } else if (el.id !== 'teamProgressPanel') {
        el.dataset.progress = status; // inspector / path chips
      }
    });
  }

  function refreshProgressUI(id) {
    updateNodeVisual(id);
    renderProgressSummary();
    updateLayerProgress();
    updateProgressPanel(id);
    // A progress change can move the node in/out of the active filter.
    if (($('#progressFilter')?.value || 'all') !== 'all') {
      applyFilters();
      if (state.view === 'table') renderTable();
    }
  }

  function refreshAllProgressUI() {
    if (!state.graph) return;
    for (const n of state.graph.nodes) updateNodeVisual(n.id);
    renderProgressSummary();
    updateLayerProgress();
    if (state.selectedId) updateProgressPanel(state.selectedId);
    applyFilters();
    if (state.view === 'table') renderTable();
  }

  function makeProgressPanel(node) {
    const store = window.ProgressStore;
    const available = Boolean(store?.isAvailable?.());
    const row = state.progress.get(node.id);

    const wrap = document.createElement('section');
    wrap.className = 'team-progress';
    wrap.id = 'teamProgressPanel';
    wrap.dataset.nodeId = node.id;

    const h = document.createElement('h3');
    h.textContent = 'Team progress';

    const btns = document.createElement('div');
    btns.className = 'progress-btns';
    PROGRESS_STATUSES.forEach(status => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'progress-btn';
      b.dataset.status = status;
      b.textContent = PROGRESS_LABELS[status];
      b.disabled = !available;
      b.addEventListener('click', () => changeProgress(node.id, status));
      btns.append(b);
    });

    const meta = document.createElement('div');
    meta.className = 'progress-meta';
    meta.id = 'progressMeta';

    const noteLabel = document.createElement('label');
    noteLabel.className = 'field-label';
    noteLabel.setAttribute('for', 'noteInput');
    noteLabel.textContent = 'Note';
    const noteInput = document.createElement('textarea');
    noteInput.id = 'noteInput';
    noteInput.rows = 3;
    noteInput.maxLength = NOTE_MAX;
    noteInput.placeholder = available ? 'Ortak not — son yazan kazanır' : 'Offline';
    noteInput.value = row?.note || '';
    noteInput.disabled = !available;

    const actions = document.createElement('div');
    actions.className = 'note-actions';
    const byHint = document.createElement('span');
    byHint.className = 'muted';
    byHint.id = 'updatedByHint';
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'btn';
    saveBtn.id = 'saveNoteBtn';
    saveBtn.textContent = 'Save note';
    saveBtn.disabled = !available;
    saveBtn.addEventListener('click', () => {
      changeProgress(node.id, effectiveProgress(node.id), { note: noteInput.value, fromNoteSave: true });
    });
    actions.append(byHint, saveBtn);

    wrap.append(h, btns, meta, noteLabel, noteInput, actions);

    if (!available) {
      const off = document.createElement('div');
      off.className = 'muted small progress-unavailable';
      off.textContent = store?.isConfigured?.()
        ? 'Supabase client yüklenemedi — offline roadmap mode. Statik görünüm çalışmaya devam eder.'
        : 'Collaborative progress is not configured (assets/config.js) — offline roadmap mode.';
      wrap.append(off);
    }

    state.panelNoteApplied = noteInput.value;
    syncProgressPanelState(wrap, node.id);
    return wrap;
  }

  function syncProgressPanelState(panel, id) {
    const current = effectiveProgress(id);
    const row = state.progress.get(id);
    panel.querySelectorAll('.progress-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.status === current);
    });
    const meta = panel.querySelector('#progressMeta');
    if (meta) {
      if (row?.updated_at) {
        const when = new Date(row.updated_at);
        const stamp = Number.isNaN(when.getTime())
          ? ''
          : when.toLocaleString(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        meta.textContent = `Last updated: ${row.updated_by || 'Anonymous'} · ${stamp}${row._optimistic ? ' · saving…' : ''}`;
      } else {
        meta.textContent = 'Using roadmap baseline';
      }
    }
    const byHint = panel.querySelector('#updatedByHint');
    if (byHint) byHint.textContent = `Updated by: ${displayName()}`;
  }

  function updateProgressPanel(id) {
    const panel = document.getElementById('teamProgressPanel');
    if (!panel || panel.dataset.nodeId !== id) return;
    syncProgressPanelState(panel, id);
    const noteInput = panel.querySelector('#noteInput');
    if (!noteInput) return;
    const nextNote = state.progress.get(id)?.note || '';
    // Never clobber a note the user is typing (their save wins later).
    const userIsEditing = document.activeElement === noteInput || noteInput.value !== state.panelNoteApplied;
    if (!userIsEditing) {
      noteInput.value = nextNote;
      state.panelNoteApplied = nextNote;
    }
  }

  async function changeProgress(nodeId, status, opts = {}) {
    const store = window.ProgressStore;
    if (!store?.isAvailable?.()) {
      showToast('Collaborative board is offline — change not saved.', 'error');
      return;
    }
    const prev = state.progress.get(nodeId) || null;
    const before = effectiveProgress(nodeId);
    const note = opts.note !== undefined ? String(opts.note).slice(0, NOTE_MAX) : (prev?.note ?? '');

    // Dependencies stay informational: warn, but never block (spec §19).
    if (status === 'done' && before !== 'done' && !opts.fromNoteSave) {
      const openPrereqs = (state.rev.get(nodeId) || []).filter(pid => effectiveProgress(pid) !== 'done').length;
      if (openPrereqs > 0) {
        showToast(`Warning: ${openPrereqs} direct prerequisite${openPrereqs > 1 ? 's are' : ' is'} not marked Done.`, 'warn');
      }
    }

    // Optimistic UI: apply immediately, roll back if the write fails.
    const optimistic = {
      node_id: nodeId,
      progress_status: status,
      note,
      updated_by: displayName(),
      updated_at: new Date().toISOString(),
      _optimistic: true,
    };
    if (opts.fromNoteSave) state.panelNoteApplied = note;
    state.progress.set(nodeId, optimistic);
    refreshProgressUI(nodeId);

    try {
      const saved = await store.upsertProgress(nodeId, status, note, optimistic.updated_by);
      // Only apply if no newer local change happened while saving.
      if (state.progress.get(nodeId) === optimistic && saved) {
        state.progress.set(nodeId, saved);
        refreshProgressUI(nodeId);
      }
      if (opts.fromNoteSave) showToast('Note saved.', 'ok');
    } catch (err) {
      if (state.progress.get(nodeId) === optimistic) {
        if (prev) state.progress.set(nodeId, prev);
        else state.progress.delete(nodeId);
        refreshProgressUI(nodeId);
      }
      showToast(`Update failed — reverted. ${err?.message || ''}`.trim(), 'error');
    }
  }

  function onRemoteRow(row) {
    // Realtime INSERT/UPDATE from Supabase (including echoes of our own
    // writes). Last write wins — no conflict resolution by design.
    const existing = state.progress.get(row.node_id);
    if (existing && !existing._optimistic
      && existing.updated_at === row.updated_at
      && existing.progress_status === row.progress_status
      && existing.note === row.note
      && existing.updated_by === row.updated_by) {
      return; // exact echo of what we already show
    }
    state.progress.set(row.node_id, row);
    refreshProgressUI(row.node_id);
  }

  function setConnBadge(name) {
    const el = $('#connBadge');
    const previous = state.connState;
    state.connState = name;
    if (el) {
      el.dataset.state = name;
      el.textContent = CONN_LABELS[name] || name;
    }
    // Back to live after a drop → quietly re-fetch what we missed.
    if (name === 'live' && ['reconnecting', 'error', 'offline'].includes(previous)) {
      reloadProgressData();
    }
  }

  let progressLoadInFlight = false;
  async function reloadProgressData() {
    const store = window.ProgressStore;
    if (!store?.isAvailable?.() || progressLoadInFlight) return;
    progressLoadInFlight = true;
    try {
      const rows = await store.loadProgress();
      state.progress = new Map(rows.map(r => [r.node_id, r]));
      refreshAllProgressUI();
      $('#psModeNote').classList.add('hidden');
    } catch (err) {
      setConnBadge('offline');
      const note = $('#psModeNote');
      note.classList.remove('hidden');
      note.textContent = 'Offline — team progress could not be loaded from Supabase. Statik roadmap çalışmaya devam ediyor.';
    } finally {
      progressLoadInFlight = false;
    }
  }

  async function resyncProgress() {
    const store = window.ProgressStore;
    if (!store?.isAvailable?.()) return;
    await reloadProgressData();
    store.subscribeToProgressChanges(onRemoteRow);
  }

  function initProgress() {
    const store = window.ProgressStore;
    renderProgressSummary();
    updateLayerProgress();

    if (!state.progressControlsBound) {
      state.progressControlsBound = true;
      const nameInput = $('#displayNameInput');
      if (nameInput) {
        try { nameInput.value = localStorage.getItem(NAME_STORAGE_KEY) || ''; } catch (_) {}
        nameInput.addEventListener('input', () => {
          // Display name only (informational) — this is NOT authentication.
          try { localStorage.setItem(NAME_STORAGE_KEY, nameInput.value.trim()); } catch (_) {}
          if (state.selectedId) updateProgressPanel(state.selectedId);
        });
      }
      $('#connBadge')?.addEventListener('click', resyncProgress);
      store?.onConnectionChange?.(setConnBadge);
    }

    if (!store?.isAvailable?.()) {
      const note = $('#psModeNote');
      note.classList.remove('hidden');
      note.textContent = store?.isConfigured?.()
        ? 'Offline roadmap mode — Supabase client could not be loaded. Statik roadmap çalışmaya devam ediyor.'
        : 'Offline roadmap mode — collaborative progress is not configured. Statik roadmap çalışıyor; kurulum için DEPLOYMENT.md.';
      setConnBadge(store?.isConfigured?.() ? 'offline' : 'unconfigured');
      return;
    }
    resyncProgress();
  }

  // Tiny debug/test hook (harmless in production): lets a console user
  // or automated test inject a fake realtime row without Supabase.
  window.__roadmapProgressDebug = { applyRemoteRow: onRemoteRow, effectiveProgress };

  autoLoad();
})();
