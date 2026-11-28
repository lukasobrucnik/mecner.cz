// MECNER s.r.o. – sdílené skripty
(function () {
  var nav = document.getElementById('nav');
  var hb = document.getElementById('hb');
  var mob = document.getElementById('mob');
  var top = document.getElementById('scrolltop');

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (top) top.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Mobilní menu
  function setMenu(open) {
    hb.classList.toggle('open', open);
    mob.classList.toggle('open', open);
    hb.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (hb && mob) {
    hb.addEventListener('click', function () { setMenu(!mob.classList.contains('open')); });
    mob.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) setMenu(false); });
  }

  // Animace při scrollu
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Počítadla
  var stats = document.querySelector('[data-counters]');
  if (stats && 'IntersectionObserver' in window) {
    var done = false;
    new IntersectionObserver(function (entries, obs) {
      if (!entries[0].isIntersecting || done) return;
      done = true; obs.disconnect();
      stats.querySelectorAll('[data-n]').forEach(function (el) {
        var to = parseInt(el.dataset.n, 10), suf = el.dataset.s || '';
        var from = to > 1000 ? to - 10 : 0, start = performance.now(), dur = 1500;
        (function tick(now) {
          var p = Math.min((now - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(from + (to - from) * e) + suf;
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
    }, { threshold: 0.4 }).observe(stats);
  }

  // Cookie lišta
  var ck = document.getElementById('cookie');
  var ckBtn = document.getElementById('cookie-btn');
  function ckAccepted() { try { return !!localStorage.getItem('mecner-cookie-ok'); } catch (e) { return false; } }
  if (ck && !ckAccepted()) setTimeout(function () { if (!ckAccepted()) ck.classList.add('show'); }, 900);
  if (ckBtn) ckBtn.addEventListener('click', function () {
    try { localStorage.setItem('mecner-cookie-ok', '1'); } catch (e) {}
    ck.classList.remove('show');
  });

  // Rok v patičce
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Galerie – lightbox
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if (items.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Galerie');
    lb.innerHTML = '<img alt=""/><button class="lb-x" aria-label="Zavřít">✕</button><button class="lb-p" aria-label="Předchozí">←</button><button class="lb-n" aria-label="Další">→</button><div class="lb-c"></div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('img'), cap = lb.querySelector('.lb-c'), idx = 0, last = null;
    function show(i) {
      idx = (i + items.length) % items.length;
      var src = items[idx].getAttribute('href');
      img.src = src;
      img.alt = items[idx].querySelector('img').alt;
      cap.textContent = (idx + 1) + ' / ' + items.length;
    }
    function open(i) { last = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); }
    items.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-n').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }
})();
