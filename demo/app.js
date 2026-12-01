(function () {
  'use strict';
  var D = window.DEMO;
  var KEY = 'agent-ops-demo-v1';
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  };
  var hex = function () { return Math.random().toString(16).slice(2, 9).padEnd(7, '0'); };
  var now = function () { return new Date().toTimeString().slice(0, 8); };

  // ---------- Tabs ----------
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.tabs button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      document.querySelectorAll('.tab').forEach(function (s) { s.hidden = s.id !== 'tab-' + b.dataset.tab; });
      history.replaceState(null, '', '#' + b.dataset.tab);
    });
  });
  function openFromHash() {
    var b = document.querySelector('.tabs button[data-tab="' + location.hash.slice(1) + '"]');
    if (b && b.getAttribute('aria-selected') !== 'true') b.click();
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // ---------- Request board ----------
  function fresh() {
    var reqs = D.requests.map(function (r) {
      var c = Object.assign({}, r);
      var t = target(c.module);
      if (c.status === 'progress') { c.base = D.live[t]; c.qa = false; c.sec = false; }
      if (c.status === 'ready') c.base = D.live[t];
      return c;
    });
    return { requests: reqs, live: Object.assign({}, D.live), points: { app: [], hub: [] }, log: [], seq: reqs.length, last: null };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.requests) return s; } catch (e) { /* ignore broken storage */ }
    return fresh();
  }
  var S = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function mod(name) { return D.modules[name]; }
  function target(name) { return mod(name).lane === 'hub' ? 'hub' : 'app'; }
  function log(text) { S.log.unshift({ t: now(), text: text }); }
  function say(text, kind) { var m = $('msg'); m.textContent = text; m.className = 'msg ' + (kind || ''); }

  function start(r) {
    var m = mod(r.module);
    if (m.owner && !r.ownerYes) return say(r.id + ': ' + (m.owner === 'money' ? 'spends money' : 'changes the server') + '. It waits for the owner\'s own yes.', 'warn');
    var clash = S.requests.find(function (x) { return x !== r && x.status === 'progress' && mod(x.module).core === m.core; });
    if (clash) return say(r.id + ' waits: ' + clash.id + ' is already working on ' + m.core + '. Two tasks never touch the same core file.', 'warn');
    r.status = 'progress'; r.base = S.live[target(r.module)]; r.qa = false; r.sec = false;
    log(r.id + ' started in lane "' + D.lanes[m.lane] + '", branch cut from live ' + r.base);
    say(r.id + ' is in progress.', 'ok');
  }
  function sendHash(r) {
    var m = mod(r.module), live = S.live[target(r.module)];
    if (!r.qa) return say(r.id + ': QA has not passed yet.', 'bad');
    if (m.security && !r.sec) return say(r.id + ': touches ' + r.module + ', so the security reviewer must sign off first.', 'bad');
    if (r.base !== live) { r.stale = true; return say(r.id + ': stale-branch check REFUSED. Branch is from ' + r.base + ' but live is ' + live + '. Rebase on live.', 'bad'); }
    r.status = 'ready'; r.hash = hex(); r.stale = false;
    log(r.id + ' hash ' + r.hash + ' sent to the lead (QA PASS' + (m.security ? ', security OK' : '') + ', stale-branch check clean)');
    say(r.id + ' is ready for the next release window.', 'ok');
  }
  function releaseWindow() {
    var ready = S.requests.filter(function (r) { return r.status === 'ready'; });
    if (!ready.length) return say('Nothing is ready. The window closes with no deploy.', 'warn');
    if ($('busy').checked) { log('Release window: quiet-time check BUSY, deploy postponed'); return say('Quiet-time check: users are active. Wait, or warn them of the deploy minute first.', 'warn'); }
    var shipped = [];
    ['app', 'hub'].forEach(function (t) {
      var group = ready.filter(function (r) { return target(r.module) === t; });
      if (!group.length) return;
      var ok = group.filter(function (r) {
        if (r.base === S.live[t]) return true;
        r.status = 'progress'; r.stale = true; r.hash = null;
        log(r.id + ' sent back: its branch no longer contains live ' + S.live[t]);
        return false;
      });
      if (!ok.length) return;
      var cand = hex();
      log('Window ' + t + ': merged ' + ok.map(function (r) { return r.id; }).join(', ') + ' into candidate ' + cand);
      log('Release script: stale-branch OK, unit tests 0 failed, deploy check READY, quiet-time QUIET');
      if (ok.length > 1 || ok.some(function (r) { return mod(r.module).security; })) log('Release checker: READY (merge order checked, no database change, rollback to ' + S.live[t] + ' is safe)');
      S.points[t].push(S.live[t]);
      S.live[t] = cand; S.last = t;
      ok.forEach(function (r) { r.status = 'live'; r.hash = cand; });
      log('Deployed ' + t + ' ' + cand + ', health ok, live tag moved; after-deploy check: page parses, 0 5xx');
      shipped = shipped.concat(ok.map(function (r) { return r.id; }));
    });
    if (shipped.length) say('Shipped ' + shipped.join(', ') + '. Branches still in progress are now stale until they rebase.', 'ok');
    else say('Every ready branch was stale and went back to its lane.', 'bad');
  }
  function rollback() {
    var t = S.last;
    if (!t || !S.points[t].length) return say('No rollback point yet. Ship something first.', 'warn');
    var from = S.live[t], to = S.points[t].pop();
    S.live[t] = to;
    S.requests.forEach(function (r) { if (r.status === 'live' && r.hash === from) { r.status = 'ready'; r.base = to; } });
    log('Rolled back ' + t + ' from ' + from + ' to ' + to + ' (one command, database-safe point)');
    S.last = S.points[t].length ? t : (t === 'app' ? 'hub' : 'app');
    say('Rolled back to ' + to + '. Its requests are ready again.', 'ok');
  }

  function btn(label, fn, disabled) {
    var b = el('button', { type: 'button' }, label);
    if (disabled) b.disabled = true;
    b.addEventListener('click', function () { fn(); save(); render(); });
    return b;
  }
  function card(r) {
    var m = mod(r.module), c = el('div', { class: 'card' });
    var head = el('div', { class: 'meta' });
    head.appendChild(el('strong', null, r.id));
    head.appendChild(el('span', { class: 'tag' }, D.lanes[m.lane]));
    head.appendChild(el('span', { class: 'tag' }, r.module));
    if (m.owner) head.appendChild(el('span', { class: 'tag owner' }, r.ownerYes ? 'owner said yes' : 'needs owner yes'));
    c.appendChild(head);
    c.appendChild(el('p', { class: 'q' }, '"' + r.quote + '"'));
    var acts = el('div', { class: 'actions' });
    if (r.status === 'received') {
      if (m.owner && !r.ownerYes) acts.appendChild(btn('Owner says yes', function () { r.ownerYes = true; log(r.id + ': owner\'s own yes recorded in the decision log'); say(r.id + ' can start now.', 'ok'); }));
      acts.appendChild(btn('Start in lane', function () { start(r); }));
      acts.appendChild(btn('Cancel', function () { r.status = 'cancelled'; log(r.id + ' cancelled by the owner'); }));
    }
    if (r.status === 'progress') {
      var g = el('div', { class: 'gates' });
      g.appendChild(el('span', { class: 'gate ' + (r.qa ? 'pass' : '') }, 'QA ' + (r.qa ? 'PASS' : 'not run')));
      if (m.security) g.appendChild(el('span', { class: 'gate ' + (r.sec ? 'pass' : '') }, 'Security ' + (r.sec ? 'OK' : 'not run')));
      g.appendChild(el('span', { class: 'gate ' + (r.stale ? 'fail' : '') }, 'from ' + r.base + (r.stale ? ' (stale)' : '')));
      c.appendChild(g);
      acts.appendChild(btn('Run QA', function () { r.qa = true; log(r.id + ': QA PASS on localhost (unit, parse, one manual pass at 1440 px)'); say(r.id + ': QA passed.', 'ok'); }, r.qa));
      if (m.security) acts.appendChild(btn('Security review', function () { r.sec = true; log(r.id + ': security reviewer OK'); say(r.id + ': security OK.', 'ok'); }, r.sec));
      if (r.stale) acts.appendChild(btn('Rebase on live', function () { r.base = S.live[target(r.module)]; r.stale = false; r.qa = false; log(r.id + ' rebased on ' + r.base + '; QA must run again'); say(r.id + ' rebased. Run QA again.', 'ok'); }));
      acts.appendChild(btn('Send hash to lead', function () { sendHash(r); }));
    }
    if (r.status === 'ready' || r.status === 'live') c.appendChild(el('div', { class: 'meta' }, (r.status === 'live' ? 'live in ' : 'hash ') + r.hash));
    if (acts.childNodes.length) c.appendChild(acts);
    return c;
  }
  function render() {
    $('live').textContent = 'app ' + S.live.app + ' · hub ' + S.live.hub;
    var cols = $('cols'); cols.textContent = '';
    [['received', 'Received'], ['progress', 'In progress'], ['ready', 'Ready'], ['live', 'Live']].forEach(function (p) {
      var list = S.requests.filter(function (r) { return r.status === p[0]; });
      var col = el('div', { class: 'col' });
      var h = el('h3'); h.appendChild(el('span', null, p[1])); h.appendChild(el('span', null, String(list.length)));
      col.appendChild(h);
      list.forEach(function (r) { col.appendChild(card(r)); });
      cols.appendChild(col);
    });
    var cl = $('cancelled'); cl.textContent = '';
    S.requests.filter(function (r) { return r.status === 'cancelled'; }).forEach(function (r) { cl.appendChild(el('li', null, r.id + ' "' + r.quote + '"')); });
    $('rollback').disabled = !(S.last && S.points[S.last].length);
    var lg = $('log'); lg.textContent = '';
    if (!S.log.length) lg.appendChild(el('li', null, 'Nothing yet. Start R5, or add a request.'));
    S.log.forEach(function (e) { var li = el('li'); li.appendChild(el('time', null, e.t)); li.appendChild(document.createTextNode(e.text)); lg.appendChild(li); });
  }

  Object.keys(D.modules).forEach(function (k) { $('module').appendChild(el('option', { value: k }, k)); });
  $('add').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = $('quote').value.trim(); if (!q) return;
    S.seq += 1;
    var r = { id: 'R' + S.seq, quote: q, module: $('module').value, status: 'received' };
    S.requests.push(r);
    log(r.id + ' logged on the board, words kept verbatim, lane "' + D.lanes[mod(r.module).lane] + '"');
    say(r.id + ' added.', 'ok');
    $('quote').value = ''; save(); render();
  });
  $('window').addEventListener('click', function () { releaseWindow(); save(); render(); });
  $('rollback').addEventListener('click', function () { rollback(); save(); render(); });
  $('reset').addEventListener('click', function () { S = fresh(); save(); say('Demo reset to the sample data.', 'ok'); render(); });
  render();

  // ---------- MCP tool catalog ----------
  var tools = D.tools.map(function (t) { return { group: t[0], name: t[1], what: t[2], role: t[3], cost: t[4], ro: t[5] }; });
  Array.from(new Set(tools.map(function (t) { return t.group; }))).forEach(function (g) { $('fgroup').appendChild(el('option', null, g)); });
  function renderTools() {
    var q = $('q').value.trim().toLowerCase(), g = $('fgroup').value, role = $('frole').value, cost = $('fcost').value, ro = $('fro').checked;
    var rows = tools.filter(function (t) {
      return (!q || (t.name + ' ' + t.what + ' ' + t.group).toLowerCase().indexOf(q) >= 0) &&
        (!g || t.group === g) && (!role || t.role === role) && (!cost || t.cost === cost) && (!ro || t.ro);
    });
    var tb = $('tbody'); tb.textContent = '';
    rows.forEach(function (t) {
      var tr = el('tr');
      tr.appendChild(el('td', null, t.name));
      tr.appendChild(el('td', null, t.group));
      tr.appendChild(el('td', null, t.what));
      tr.appendChild(el('td', null, t.role));
      tr.appendChild(el('td', { class: 'cost-' + (t.cost === '$0' ? 'free' : t.cost) }, t.cost === 'sometimes' ? 'sometimes paid' : t.cost));
      tr.appendChild(el('td', null, t.ro ? 'yes' : 'no'));
      tb.appendChild(tr);
    });
    if (!rows.length) { var tr = el('tr'); tr.appendChild(el('td', { colspan: '6' }, 'No tool matches.')); tb.appendChild(tr); }
    $('count').textContent = rows.length + ' of ' + tools.length + ' tools';
  }
  ['q', 'fgroup', 'frole', 'fcost', 'fro'].forEach(function (id) { $(id).addEventListener('input', renderTools); });
  renderTools();

  // ---------- Research budget ----------
  var R = D.research;
  function num(id) { var v = Number($(id).value); return isFinite(v) && v > 0 ? v : 0; }
  function money(v) { return '$' + v.toFixed(2); }
  function meter(used, cap) {
    var m = el('div', { class: 'meter' }), s = el('span');
    s.style.width = Math.min(100, cap ? used / cap * 100 : 0) + '%';
    if (used > cap) s.className = 'over';
    m.appendChild(s); return m;
  }
  function renderBudget() {
    var credits = 2 * (num('b-hashtags') + num('b-queries')) + 2 * num('b-cands') + num('b-active') + 3 * num('b-new') + 2 * num('b-cards');
    var scrape = credits * R.usdPerCredit;
    var llm = num('b-cands') * R.perCall.score + num('b-cards') * R.perCall.card + R.perCall.brain + (num('b-ideas') ? R.perCall.idea : 0);
    var month = num('b-month') + scrape + llm;
    var out = $('bout'); out.textContent = '';
    var over = [];
    if (scrape > R.caps.scrapeDay) over.push('scraping');
    if (llm > R.caps.llmDay) over.push('LLM');
    if (month > R.caps.month) over.push('monthly');
    out.appendChild(el('p', { class: 'verdict ' + (over.length ? 'bad' : 'ok') },
      over.length ? 'Run would be capped: ' + over.join(', ') + ' cap reached. The step that hits it stops; the rest waits for tomorrow.' : 'Fits inside every cap. The run would start.'));
    var t = el('table');
    var head = el('tr'); ['', 'Estimate', 'Cap', ''].forEach(function (h) { head.appendChild(el('th', null, h)); }); t.appendChild(head);
    [['Scraping (' + credits + ' credits)', scrape, R.caps.scrapeDay], ['LLM calls', llm, R.caps.llmDay], ['Month incl. this run', month, R.caps.month]].forEach(function (row) {
      var tr = el('tr');
      tr.appendChild(el('td', null, row[0]));
      tr.appendChild(el('td', { class: 'n' }, money(row[1])));
      tr.appendChild(el('td', { class: 'n' }, money(row[2])));
      var td = el('td'); td.style.width = '35%'; td.appendChild(meter(row[1], row[2])); tr.appendChild(td);
      t.appendChild(tr);
    });
    out.appendChild(t);
    var b = el('table');
    var bh = el('tr'); ['LLM step', 'Calls', 'Per call', 'Total'].forEach(function (h) { bh.appendChild(el('th', null, h)); }); b.appendChild(bh);
    [['Judge an account (Radar)', num('b-cands'), R.perCall.score], ['Knowledge card (Batch API)', num('b-cards'), R.perCall.card], ['Brain merge', 1, R.perCall.brain], ['Daily ideas', num('b-ideas') ? 1 : 0, R.perCall.idea]].forEach(function (row) {
      var tr = el('tr');
      tr.appendChild(el('td', null, row[0]));
      tr.appendChild(el('td', { class: 'n' }, String(row[1])));
      tr.appendChild(el('td', { class: 'n' }, money(row[2])));
      tr.appendChild(el('td', { class: 'n' }, money(row[1] * row[2])));
      b.appendChild(tr);
    });
    out.appendChild(b);
    out.appendChild(el('p', { class: 'sub' }, 'Credit formula: 2 × (hashtags + queries) + 2 × accounts judged + active accounts + 3 × new accounts + 2 × cards. One credit = $' + R.usdPerCredit + '. LLM figures are the design\'s expected cost per call; with the default settings a full run does not fit the $3.50 LLM cap, so the pipeline sends fewer cards and leaves the rest for the next night. Real spend, last 7 days: $1.79 for 26 cards and 15 ideas.'));
  }
  $('bform').addEventListener('input', renderBudget);
  renderBudget();
})();
