(function () {
  var U = window.Unlag, $ = U.$, root = document.documentElement;

  // The first day after landing with nothing shifted: the low point is still at 5 AM at home.
  // Light before it delays the clock and light after it advances it. The curve is a simplified
  // drawing of the human response, smooth and close to zero in the middle of the day.
  var ways = { east: { city: 'London', low: 600 }, west: { city: 'Los Angeles', low: 1260 } }, plot = $('plot'), light = $('light'), bulb = $('bulb'), mid = 150, tall = 118;
  function pull(x) { return Math.exp(-Math.pow((x - 3) / 2.7, 2)) - Math.exp(-Math.pow((x + 3) / 2.7, 2)); }
  function area(a, b) { var d = 'M' + (a + 10) * 50 + ' ' + mid; for (var x = a; x <= b + 1e-6; x += .1) d += 'L' + ((x + 10) * 50).toFixed(1) + ' ' + (mid - pull(x) * tall).toFixed(1); return d + 'L' + (b + 10) * 50 + ' ' + mid + 'Z'; }
  $('c-before').setAttribute('d', area(-10, 0)); $('c-after').setAttribute('d', area(0, 10));
  function shine() {
    var x = +light.value, east = plot.dataset.way === 'east', way = ways[plot.dataset.way], n = Math.abs(x), flat = n > 7.5, flip = n < .5, good = x > 0 === east;
    var is = flat || flip ? 'none' : good ? 'sun' : 'shade', title = U.hour(way.low + x * 60 + 1440) + ' in ' + way.city + ' is ' + U.hour(300 + x * 60 + 1440) + ' for your body.';
    bulb.style.left = (x + 10) * 5 + '%'; bulb.style.top = (mid - pull(x) * tall) / 3 + '%'; bulb.dataset.is = is;
    U.text($('s-title'), title);
    U.text($('s-text'), flip ? 'This is the low point, where the effect flips. An hour either way changes the answer.' : flat ? 'Light changes little now, so the plan leaves you free.' :
      'Light now ' + (x < 0 ? 'pushes your clock later' : 'pulls your clock earlier') + (good ? ', the way you need to go. Unlag asks for bright light.' : ', the wrong way for this trip. Unlag says keep it dark.'));
    light.setAttribute('aria-valuetext', title);
  }
  light.addEventListener('input', shine);
  var held, grip; // grabbed off center, the sun stays where it is under the finger
  U.drag(plot, function (e, from) {
    var b = plot.getBoundingClientRect();
    if (from !== held) { held = from; grip = from.target === plot || !bulb.contains(from.target) ? 0 : b.left + (+light.value + 10) / 20 * b.width - from.clientX; }
    light.value = (e.clientX + grip - b.left) / b.width * 20 - 10; shine();
  });
  document.querySelector('.ways').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); plot.dataset.way = b.dataset.way;
    [].forEach.call($('h-local').children, function (s, i) { s.textContent = U.hour(ways[b.dataset.way].low - 600 + i * 240 + 1440); }); shine();
  });
  shine();

  // Say no to a step, and see what it costs.
  U.chart($('chart2'), U.T[0], 1);
  $('cant').addEventListener('click', function () {
    var off = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', off); this.textContent = off ? 'Put it back' : 'I can’t do this'; $('step').dataset.off = off ? 1 : 0;
    U.draw($('chart2'), U.T[off ? 1 : 0]); U.text($('v-title'), off ? 'Re-planned. It costs you 1 day.' : 'Adjusted 2 days after landing');
    U.text($('v-text'), off ? 'You’ll be adjusted 3 days after landing, and the other steps are already re-timed.' : 'Without a plan, about 5 days.');
  });

  var late = document.querySelectorAll('.stairs, .head, .curve, .scale, .duo, .around, .tile, .sides, .plans');
  if (U.still || !('IntersectionObserver' in window)) { root.classList.remove('js'); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -3% 0px' });
  [].forEach.call(late, function (el) { if (!el.classList.contains('stairs')) el.classList.add('rv'); io.observe(el); });
})();
