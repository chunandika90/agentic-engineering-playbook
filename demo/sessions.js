(function () {
  'use strict';
  var S = window.SESSIONS;
  if (!S) return;
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var KIND = {
    side: ['Started by another session', '#ff7a3d'],
    owner: ['Typed by me', '#e9ecf2'],
    handoff: ['From a hand-over note', '#7f8aa0'],
    scheduled: ['Scheduled task', '#7fc8a0']
  };
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var label = function (d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }
  function svg(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text != null) n.textContent = text;
    return n;
  }

  // Tiles: whole period
  var t = S.totals, team = S.days.filter(function (d) { return d.date >= '2026-11-21'; });
  var avg = team.reduce(function (a, d) { return a + d.sessions_active; }, 0) / team.length;
  [[fmt(t.sessions), 'sessions, ' + label(S.period[0]) + ' – ' + label(S.period[1])],
   [fmt(t.kinds.side || 0), 'started by another session'],
   [String(S.peak_10min.n), 'most working at once (' + label(S.peak_10min.at.slice(0, 10)) + ', ' + S.peak_10min.at.slice(11, 16) + ')'],
   [avg.toFixed(1), 'sessions active per day since 21 Nov'],
   [fmt(t.subagents), 'subagent runs']].forEach(function (x) {
    var d = el('div', { class: 'tile' }); d.appendChild(el('b', null, x[0])); d.appendChild(el('span', null, x[1])); $('tiles').appendChild(d);
  });

  Object.keys(KIND).forEach(function (k) {
    var s = el('span'); var i = el('i'); i.style.background = KIND[k][1]; s.appendChild(i); s.appendChild(document.createTextNode(KIND[k][0])); $('legend').appendChild(s);
  });

  var days = S.days.map(function (d) { return d.date; });
  days.forEach(function (d) {
    var b = el('button', { type: 'button', 'aria-pressed': 'false', 'data-day': d }, label(d));
    b.addEventListener('click', function () { draw(d); });
    $('days').appendChild(b);
  });

  function draw(day) {
    document.querySelectorAll('#days button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.day === day)); });
    var lanes = S.swimlanes[day] || [];
    var info = S.days.find(function (d) { return d.date === day; });
    $('daysum').textContent = label(day) + ': ' + info.sessions_active + ' sessions active, ' + info.side + ' started by another session, ' +
      info.subagents + ' subagent runs, at most ' + info.peak_10min + ' working in the same 10 minutes, ' + fmt(info.tokens_output) + ' output tokens.';
    var cell = 8, rowH = 12, left = 200, top = 70, cols = 144;
    var count = new Array(cols).fill(0);
    lanes.forEach(function (s) { s.active.forEach(function (hm) { count[(+hm.slice(0, 2)) * 6 + (+hm.slice(3, 5)) / 10] += 1; }); });
    var max = Math.max(1, Math.max.apply(null, count));
    var W = left + cols * cell + 10, H = top + lanes.length * rowH + 10;
    var g = $('lanes'); g.textContent = '';
    g.setAttribute('width', W); g.setAttribute('height', H); g.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (var h = 0; h <= 24; h += 3) {
      var x = left + h * 6 * cell;
      g.appendChild(svg('line', { x1: x, x2: x, y1: 12, y2: H - 6, stroke: '#2a3142' }));
      g.appendChild(svg('text', { x: x + 2, y: 10 }, String(h).padStart(2, '0') + ':00'));
    }
    g.appendChild(svg('text', { x: 0, y: 40 }, 'Working at once (max ' + max + ')'));
    count.forEach(function (n, i) {
      if (!n) return;
      var bh = Math.round(n / max * 40);
      var r = svg('rect', { x: left + i * cell, y: 56 - bh, width: cell - 1, height: bh, fill: '#ff9d6b' });
      r.appendChild(svg('title', null, String(Math.floor(i / 6)).padStart(2, '0') + ':' + String(i % 6 * 10).padStart(2, '0') + ' – ' + n + ' sessions'));
      g.appendChild(r);
    });
    lanes.forEach(function (s, idx) {
      var y = top + idx * rowH;
      g.appendChild(svg('text', { x: 0, y: y + 9 }, 'S' + (idx + 1) + ' · ' + s.area + (s.subagents ? ' · ' + s.subagents + ' sub' : '')));
      s.active.forEach(function (hm) {
        var i = (+hm.slice(0, 2)) * 6 + (+hm.slice(3, 5)) / 10;
        var r = svg('rect', { x: left + i * cell, y: y + 1, width: cell - 1, height: rowH - 3, rx: 1, fill: KIND[s.kind][1] });
        r.appendChild(svg('title', null, 'S' + (idx + 1) + ' (' + KIND[s.kind][0].toLowerCase() + ', ' + s.area + ') ' + hm));
        g.appendChild(r);
      });
    });
  }

  $('sessmethod').textContent = 'Counted ' + S.generated.slice(0, 16).replace('T', ' ') + ' WIB by count_sessions.py: one top-level transcript = one session; active = at least one message in the 10-minute window; times in WIB; the last day is partial. ' +
    'Work areas are neutral labels for the project folders.';
  draw('2026-11-21');
})();
