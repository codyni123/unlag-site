(function () {
  // Every plan here came out of the app's own engine (parts/plans.json), so the chart, the dial and the words are what Unlag shows.
  var T = /*PLANS*/, G = /*GLYPHS*/, root = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function wall(min) { return new Date(Math.round(min) * 6e4); } // minutes already shifted into the local zone, read as UTC
  function clock(min) { var d = wall(min), h = d.getUTCHours(), m = d.getUTCMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function hour(min) { return clock(min).replace(':00', ''); }
  function day(min, long) { var d = wall(min), w = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()]; return long ? w + ', Jan ' + d.getUTCDate() : w + ' ' + d.getUTCDate(); }
  function span(min) { min = Math.round(min); var h = Math.floor(min / 60), m = min % 60; return (h ? h + 'h' : '') + (h && m ? ' ' : '') + (m || !h ? m + (h ? 'm' : ' min') : ''); }
  function text(el, v) { if (el.textContent !== v) el.textContent = v; }

  // A mouse moves at once, and so does a finger that starts on the handle. Anywhere else a finger has to go sideways first,
  // so scrolling past never changes anything.
  function drag(el, to) {
    var from = null, live = false;
    function hold(e) { live = true; try { el.setPointerCapture(e.pointerId); } catch (x) {} }
    el.addEventListener('pointerdown', function (e) { if (e.button) return; from = e; live = false; if (e.pointerType === 'mouse' || e.target.closest('.bulb')) { hold(e); to(e, from); } });
    el.addEventListener('pointermove', function (e) { if (!from) return; if (!live && Math.abs(e.clientX - from.clientX) > 8) hold(e); if (live) to(e, from); });
    el.addEventListener('pointerup', function (e) { if (from && !live) to(e, from); from = null; });
    el.addEventListener('pointercancel', function () { from = null; });
  }

  function chart(box, t, extra) {
    var n = t.rows.length + (extra || 0), html = '<div class="axis"><span class="nights">Night of</span>';
    [0, 6, 12, 18].forEach(function (h) { html += '<span style="left:' + h / 24 * 100 + '%">' + hour(t.z + t.bo + h * 60) + '</span>'; });
    html += '</div><div class="rows"><div class="targets"><div class="target" style="left:' + t.tg[0] * 100 + '%;width:' + t.tg[1] * 100 + '%"></div></div>';
    for (var r = 0; r < n; r++) html += '<div class="row" data-r="' + r + '"><span>' + day(t.z + t.bo + r * 1440) + '</span><div class="track"></div></div>';
    box.innerHTML = html + '</div>'; draw(box, t);
  }
  // Bars are matched by kind and row, so a new plan slides the old bars instead of replacing them.
  function draw(box, t) {
    var rows = box.querySelector('.rows'), all = box.querySelectorAll('.row').length; rows.style.setProperty('--n', all); rows.style.setProperty('--spare', all - t.rows.length);
    [].forEach.call(box.querySelectorAll('.row'), function (row) {
      var r = +row.dataset.r, a = r * 1440, track = row.querySelector('.track'), want = [], seen = {}, live = [];
      function add(kind, from, to) { var s = Math.max(from, a), e = Math.min(to, a + 1440); if (e - s > 3) want.push([kind, (s - a) / 14.4, (e - s) / 14.4]); }
      row.classList.toggle('gone', r >= t.rows.length);
      t.marks.forEach(function (m) { add(m[0], m[1], m[2]); });
      add('air', t.dep, t.arr);
      want.forEach(function (w) {
        var key = w[0] + (seen[w[0]] = (seen[w[0]] || 0) + 1), el = track.querySelector('[data-k="' + key + '"]');
        if (!el) { el = document.createElement('i'); el.className = w[0]; el.dataset.k = key; track.appendChild(el); }
        el.style.left = w[1] + '%'; el.style.width = 'calc(' + w[2] + '% - 2px)'; el.style.opacity = ''; live.push(el);
      });
      [].forEach.call(track.querySelectorAll('i'), function (el) { if (live.indexOf(el) < 0) el.style.opacity = 0; });
    });
  }
  function relabel(box, t) {
    [].forEach.call(box.querySelectorAll('.axis span:not(.nights)'), function (s, i) { s.textContent = hour(t.z + t.bo + i * 360); });
    [].forEach.call(box.querySelectorAll('.row > span'), function (s, r) { s.textContent = day(t.z + t.bo + r * 1440); });
    var g = box.querySelector('.target'); g.style.left = t.tg[0] * 100 + '%'; g.style.width = t.tg[1] * 100 + '%';
  }

  // The dial from the app: two ticks an hour, night in indigo, the hand on local time and the dot on your body.
  var dial = $('dial');
  function pt(p, r) { var a = p * 2 * Math.PI - Math.PI / 2; return (106 + Math.cos(a) * r).toFixed(2) + ' ' + (106 + Math.sin(a) * r).toFixed(2); }
  (function () {
    var s = '';
    for (var i = 0; i < 48; i++) { var h = i / 2, night = h >= 23 || h <= 7, on = i % 2 === 0; s += '<path d="M' + pt(i / 48, 105 - (i % 12 ? on ? 10 : 6 : 14)) + 'L' + pt(i / 48, 105) + '" style="stroke:' + (night ? 'var(--night-text)' : 'var(--ink)') + '" stroke-opacity="' + (night ? 1 : on ? .55 : .25) + '" stroke-width="' + (on ? 2 : 1.4) + '" stroke-linecap="round"/>'; }
    dial.innerHTML = s + '<g style="fill:var(--muted);opacity:.75"><path fill-rule="evenodd" transform="translate(97 40) scale(.75)" d="' + G.night + '"/><path fill-rule="evenodd" transform="translate(97 154) scale(.75)" d="' + G.sun + '"/></g><path id="d-arc" fill="none" style="stroke:var(--body)" stroke-width="4"/><path id="d-gap" style="stroke:var(--ground)" stroke-width="11"/><path id="d-hand" style="stroke:var(--ink)" stroke-width="4.5" stroke-linecap="round"/><circle id="d-dot" r="7.5" style="fill:var(--body);stroke:var(--ground)" stroke-width="3.5"/><text id="d-num" x="106" y="116" text-anchor="middle" font-size="42" font-weight="700" letter-spacing="-1.2"></text><text id="d-word" class="soft" x="106" y="137" text-anchor="middle" font-size="17">to go</text>';
  })();
  function face(local, rem) {
    var p = (local % 1440) / 1440, b = p + rem / 1440, done = Math.abs(rem) < 1, d = $('d-dot'), at = pt(b, 80).split(' '), t = span(Math.abs(rem)), num = $('d-num');
    $('d-hand').setAttribute('d', 'M' + pt(p, 73) + 'L' + pt(p, 104)); $('d-gap').setAttribute('d', 'M' + pt(p, 73) + 'L' + pt(p, 107));
    $('d-arc').setAttribute('d', done ? '' : 'M' + pt(b, 80) + 'A80 80 0 0 ' + (rem < 0 ? 1 : 0) + ' ' + pt(p, 80));
    d.setAttribute('cx', at[0]); d.setAttribute('cy', at[1]); d.style.display = done ? 'none' : '';
    num.textContent = done ? '✓' : t; num.setAttribute('class', done ? 'you' : ''); num.setAttribute('font-size', t.length > 4 && !done ? 29 : 42); $('d-word').textContent = done ? 'in sync' : 'to go';
    dial.setAttribute('aria-label', done ? 'Body clock in sync' : 'Body clock has ' + t + ' to go');
  }

  var cur = T[0], box = $('chart'), range = $('time'), pane = $('pane'), mark = document.createElement('b'), said = '', run = 0, at = 0, tints = document.querySelectorAll('meta[name="theme-color"]'); mark.className = 'hand';
  function tint() { var c = getComputedStyle(root).getPropertyValue(root.classList.contains('past') ? '--ground' : '--now').trim(); [].forEach.call(tints, function (m) { m.content = c; }); }
  function place(t, m) {
    if (m < t.dep) { var d = Math.floor((t.dep - m) / 1440); return 'leaves in ' + (d ? d + ' day' + (d > 1 ? 's' : '') : span(t.dep - m)); }
    if (m < t.arr) return 'lands in ' + span(t.arr - m);
    // The date is printed right before this, so count by date. (The app counts by night.)
    var z = t.z + t.bo, n = Math.floor((z + m) / 1440) - Math.floor((z + t.arr) / 1440);
    return n ? 'day ' + (n + 1) + ' there' : 'arrival day';
  }

  // What to do at this minute: the words, and the color of the page.
  function show(m) {
    var t = cur, on = null, next = null, s = m;
    t.marks.forEach(function (k) { if (k[1] <= m && m < k[2] && (!on || on[0] === 'night')) on = k; else if (k[1] > m && !next) next = k; if (k[2] <= m) s = k[2]; });
    var kind = on ? on[0] : 'free', air = m >= t.dep && m < t.arr, home = m < t.dep, zone = t.z + (home ? t.ao : t.bo), e = on ? on[2] : next ? next[1] : m;
    if (on) s = on[1];
    if (root.dataset.now !== kind) { root.dataset.now = kind; if (kind !== 'shade') root.dataset.under = kind; tint(); }
    pane.className = 'pane' + (kind === 'sun' ? ' lit' : kind === 'free' ? '' : ' dim');
    if (said !== kind + s) {
      said = kind + s; $('n-glyph').setAttribute('d', G[on ? on[0] : air ? 'flight' : 'coffee']);
      text($('n-name'), on ? on[3] : air ? 'In the air' : next ? 'Nothing to do' : 'In sync');
      text($('n-why'), on ? on[4] : next ? 'The time is yours until ' + clock(zone + next[1]) + '. Then ' + (next[3] === 'Morning daylight' ? 'get some daylight.' : { sun: 'get bright light.', shade: 'keep it dark.', night: 'it’s lights out.' }[next[0]]) : 'Your body is on local time. The plan is done.');
    }
    text($('n-city'), home ? t.A : t.B); text($('n-when'), day(zone + m, true) + ', ' + place(t, m));
    text($('n-left'), e > m ? span(e - m) : 'Done'); text($('n-word'), e > m ? on ? 'left' : 'free' : '');
    $('n-bar').style.transform = 'scaleX(' + (e > s ? (m - s) / (e - s) : 1) + ')';
    text($('n-from'), clock(zone + s)); text($('n-to'), clock(zone + e));
    text($('next'), next ? 'Next step' : 'Start again');
  }
  // Where you are in the trip: the chart's hand, the dial and both clocks.
  function move(m) {
    var t = cur, r = Math.min(t.rows.length - 1, Math.floor(m / 1440)), rem = t.rem[Math.min(t.rem.length - 1, Math.floor(m / 60))], local = t.z + t.bo + Math.round(m);
    range.value = m; face(local, rem); text($('c-local'), clock(local)); text($('c-body'), clock(local + rem));
    [].forEach.call(box.querySelectorAll('.row'), function (el, i) { el.classList.toggle('on', i === r); if (i === r) { mark.style.left = (m - r * 1440) / 14.4 + '%'; el.querySelector('.track').appendChild(mark); } });
    range.setAttribute('aria-valuetext', $('n-when').textContent + ', ' + clock(local) + ' in ' + t.B + '. ' + $('n-name').textContent);
  }
  function set(m) { cancelAnimationFrame(run); at = m = Math.max(+range.min, Math.min(+range.max, m)); show(m); move(m); }
  // The words and the color change at once, and the clocks travel there. `at` is already the destination, so quick taps keep moving on.
  function go(m) {
    var from = +range.value, t0 = 0; at = m; cancelAnimationFrame(run); show(m); if (still) return move(m);
    run = requestAnimationFrame(function step(ts) { t0 = t0 || ts; var p = Math.min(1, (ts - t0) / 600); move(from + (m - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) run = requestAnimationFrame(step); });
  }
  function into(k) { return Math.round((k[1] + Math.min(45, (k[2] - k[1]) / 4)) / 15) * 15; }
  function pick(i, m) {
    cur = T[i]; range.max = cur.rows.length * 1440 - 240; range.min = cur.marks[0][1]; said = '';
    if (box.querySelectorAll('.row').length === cur.rows.length && !still) { relabel(box, cur); draw(box, cur); } else chart(box, cur);
    text($('c-city'), cur.B); text($('k-city'), 'Night in ' + cur.B); set(m);
  }

  // A page that opens in dark mode opens on a dark hour.
  pick(0, root.dataset.now === 'shade' ? 5940 : 6705);
  range.addEventListener('input', function () { set(+range.value); });
  drag(box, function (e, from) {
    var rows = box.querySelector('.rows').getBoundingClientRect(), b = box.querySelector('.track').getBoundingClientRect(), n = cur.rows.length;
    var r = Math.max(0, Math.min(n - 1, Math.floor((from.clientY - rows.top) / rows.height * n))); set(Math.round((r + (e.clientX - b.left) / b.width) * 96) * 15);
  });
  $('next').addEventListener('click', function () {
    var k = cur.marks.filter(function (x) { return x[1] > at; })[0]; go(into(k || cur.marks[0]));
  });
  document.querySelector('.routes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); });
    // Open each trip after landing, on a step of the same kind, so the page keeps its color.
    var t = T[+b.dataset.i], after = t.marks.filter(function (m) { return m[1] >= t.arr + 600; });
    pick(+b.dataset.i, into(after.filter(function (m) { return m[0] === root.dataset.now; })[0] || after.filter(function (m) { return m[0] === 'sun'; })[0]));
  });

  // The header wears the hero's color until the hero has gone by.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { root.classList.toggle('past', !es[0].isIntersecting); tint(); }, { rootMargin: '-60px 0px 0px 0px' }).observe(document.querySelector('.hero'));
  function wake() { root.classList.add('woke'); }
  setTimeout(wake, 1400); ['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, wake, { once: true }); });
  tint();
  window.Unlag = { T: T, G: G, $: $, text: text, hour: hour, chart: chart, draw: draw, drag: drag, still: still };
})();
