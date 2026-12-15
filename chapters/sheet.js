/* sheet.js: the phone sheet, shared by every full-screen chapter (whole-book review, Fix 1, 2026-12-14).

   On an upright phone the lesson sits in a sheet at the bottom of the screen, with three stops:
     strip  (.panel.min)   pulled down: the whole model shows, and the strip names the screen;
     half   (.panel)       every new screen opens here, so the reader sees what the model is doing;
     tall   (.panel.tall)  the reading position: once the reader scrolls the text, the sheet rises,
                           and a thin strip of the model stays in view (a tenth of the screen, at least 72px;
                           Yisroel's real-phone test, review Fix 3, 2026-12-15).
   Scrolling back to the top of a long screen, pulling the grip down, or tapping the model lowers it to half.
   Only the reader's own scrolling raises it: a screen scrolling itself to show a new line doesn't.
   The pin at the right of the grip (Fix 3) keeps the sheet where it is while you scroll, so you can watch the
   model as you tap answers; tap it again to let the sheet rise. The pin holds for the visit (sessionStorage).
   The grip drags to any height and settles on the nearest stop; a tap on it moves between strip and half
   (and from tall down to half); ArrowUp and ArrowDown on it move one stop. The sizes live in style.css.
   On a laptop, and on a phone turned sideways (the side panel in style.css), none of this applies.
   On every screen size, a tap on the greyed "Try it to go on" scrolls to the try-it that's still open
   and outlines it for a moment (a screen whose task is on the model lowers the sheet instead).

   In a chapter, one line after panel, inner, sceneEl and nextBtn exist (the chapter's own relayout goes in layout):
     const sheet = Sheet({ panel, inner, scene: sceneEl, next: nextBtn, layout: () => X.layout() }), setMin = sheet.setMin;
   in go(i), where the screen is drawn:   sheet.screen();
   and phone() means an upright phone:    const phone = () => Sheet.phone();
   setMin(true) pulls the sheet down to the strip; setMin(false) brings a pulled-down sheet back to half.
   Load it before the chapter's module: <script src="sheet.js"></script>. Nothing is stored. */
(function () {
  'use strict';
  var SIDE = '(max-width:860px) and (orientation:landscape) and (max-height:520px)';
  function sideways() { return matchMedia(SIDE).matches; }
  function phone() { return matchMedia('(max-width:860px)').matches && !sideways(); }
  function still() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  var MIN = 92;                                                     /* .full .panel.min in style.css */
  function heights(H) { return { min: MIN, half: H * 0.52, tall: H - Math.max(H * 0.1, 72) }; }   /* .full .panel.tall in style.css */
  var PIN = 'uym.pin';
  function pinned() { try { return sessionStorage.getItem(PIN) === '1'; } catch (err) { return !!Sheet.pinMem; } }
  function setPinned(v) { Sheet.pinMem = v; try { if (v) sessionStorage.setItem(PIN, '1'); else sessionStorage.removeItem(PIN); } catch (err) {} }
  var PIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/></svg>';
  var ORDER = ['min', 'half', 'tall'];

  function Sheet(o) {
    var panel = o.panel, inner = o.inner, scene = o.scene, next = o.next, layout = o.layout || function () {};
    var grip = panel.querySelector('.grip'), strip = panel.querySelector('.strip');
    var state = panel.classList.contains('min') ? 'min' : 'half';
    var lock = 0, raf = 0, timer = 0, dragging = false, lastTop = 0, userAt = 0;

    /* the pin: keeps the sheet where it is while the reader scrolls (shown on an upright phone only, by style.css) */
    var pin = document.createElement('button'), tip = document.createElement('span');
    pin.type = 'button'; pin.className = 'shpin'; pin.innerHTML = PIN_SVG;
    tip.className = 'shpintip'; tip.setAttribute('role', 'status');
    function paintPin() {
      var on = pinned();
      pin.setAttribute('aria-pressed', String(on));
      pin.setAttribute('aria-label', on ? 'Sheet pinned: it stays where it is. Tap to let it rise as you read' : 'Pin the sheet, so it stays where it is while you scroll');
    }
    var tipT = 0;
    pin.addEventListener('click', function () {
      var on = !pinned(); setPinned(on); paintPin();
      tip.textContent = on ? 'Pinned: the sheet stays put' : 'Unpinned: it rises as you read';
      tip.classList.add('show'); clearTimeout(tipT); tipT = setTimeout(function () { tip.classList.remove('show'); }, 1800);
      if (on && state === 'tall') set('half');
    });
    paintPin();
    panel.insertBefore(tip, inner); panel.insertBefore(pin, tip); panel.classList.add('has-pin');

    /* the model follows the sheet while it moves, then settles once more when it's still */
    function follow(ms) {
      cancelAnimationFrame(raf); clearTimeout(timer);
      var end = performance.now() + ms;
      (function f() { layout(); if (performance.now() < end) raf = requestAnimationFrame(f); })();
      timer = setTimeout(layout, ms + 30);
    }
    function set(s) {
      if (s === state) return;
      state = s;
      panel.classList.toggle('min', s === 'min');
      panel.classList.toggle('tall', s === 'tall');
      if (grip) grip.setAttribute('aria-expanded', String(s !== 'min'));
      var ms = still() ? 0 : 320;
      lock = performance.now() + ms + 60;
      follow(ms);
    }

    /* grows as you read: scroll the text and the sheet rises; scroll back to the top of a long screen and it lowers.
       Only the reader's own scrolling counts (a finger, a wheel, a key), not a screen scrolling itself to a new line. */
    var mark = function (e) { if (e.type !== 'keydown' || /^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) userAt = performance.now(); };
    ['touchmove', 'wheel', 'keydown'].forEach(function (type) { inner.addEventListener(type, mark, { passive: true }); });
    inner.addEventListener('scroll', function () {
      var t = inner.scrollTop, up = t < lastTop; lastTop = t;
      if (!phone() || dragging || performance.now() < lock || pinned() || performance.now() - userAt > 1500) return;
      if (state === 'half' && t > 12) set('tall');
      else if (state === 'tall' && t <= 0 && up && inner.scrollHeight > inner.clientHeight + 2) set('half');
    }, { passive: true });

    /* tapping the model while the sheet is tall lowers it (that tap doesn't also turn or pick the model);
       buttons drawn over the scene, like Words, keep working */
    function control(el) { return !!(el && el.closest && el.closest('button,a,input,select,textarea,label,summary,[role=button],[role=slider],[contenteditable],.panel,.gloss,.jsteps')); }
    var eat = null, eatClick = 0;
    scene.addEventListener('pointerdown', function (e) {
      if (state !== 'tall' || !phone() || control(e.target)) return;
      eat = e.pointerId; e.stopPropagation(); e.preventDefault(); set('half');
    }, true);
    ['pointermove', 'pointerup', 'pointercancel'].forEach(function (type) {
      scene.addEventListener(type, function (e) {
        if (eat === null || e.pointerId !== eat) return;
        e.stopPropagation();
        if (type !== 'pointermove') { eat = null; eatClick = performance.now() + 600; }
      }, true);
    });
    scene.addEventListener('click', function (e) {
      if (performance.now() < eatClick && !control(e.target)) { e.stopPropagation(); e.preventDefault(); eatClick = 0; }
    }, true);

    /* the grip: drag to any height and let go at the nearest stop; tap; arrow keys */
    if (grip) {
      var y0 = null, h0 = 0, moved = false, pend = 0;
      grip.addEventListener('pointerdown', function (e) {
        if (!phone()) return;
        y0 = e.clientY; h0 = panel.getBoundingClientRect().height; moved = false;
        try { grip.setPointerCapture(e.pointerId); } catch (err) {}
      });
      grip.addEventListener('pointermove', function (e) {
        if (y0 === null) return;
        var dy = e.clientY - y0;
        if (!moved && Math.abs(dy) <= 6) return;
        moved = true; dragging = true; panel.classList.add('drag');
        var H = scene.clientHeight;
        panel.style.height = Math.max(MIN, Math.min(H - 100, h0 - dy)) + 'px';
        if (!pend) pend = requestAnimationFrame(function () { pend = 0; layout(); });
      });
      var end = function () {
        if (y0 === null) return;
        y0 = null;
        if (!moved) return;
        dragging = false; panel.classList.remove('drag');
        var h = panel.getBoundingClientRect().height, st = heights(scene.clientHeight), best = 'half';
        ORDER.forEach(function (k) { if (Math.abs(st[k] - h) < Math.abs(st[best] - h)) best = k; });
        panel.style.height = '';
        if (best === state) follow(still() ? 0 : 320); else set(best);
        lastTop = inner.scrollTop;
      };
      grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
      grip.addEventListener('click', function () {
        if (moved) { moved = false; return; }
        set(state === 'half' ? 'min' : 'half');
      });
      grip.addEventListener('keydown', function (e) {
        if (!phone() || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
        e.preventDefault();
        var i = ORDER.indexOf(state) + (e.key === 'ArrowUp' ? 1 : -1);
        if (i >= 0 && i < ORDER.length) set(ORDER[i]);
      });
    }
    if (strip) strip.onclick = function () { set('half'); };

    /* turning the phone sideways, or widening the window: the side panel needs no stops */
    var mq = [matchMedia('(max-width:860px)'), matchMedia(SIDE)];
    mq.forEach(function (m) {
      var on = function () { if (!phone() && state !== 'half') { state = 'half'; panel.classList.remove('min', 'tall'); if (grip) grip.setAttribute('aria-expanded', 'true'); } follow(0); };
      if (m.addEventListener) m.addEventListener('change', on); else if (m.addListener) m.addListener(on);
    });

    /* a tap on the greyed Next ("Try it to go on") goes to the try-it that's still open */
    function nudge() {
      var scr = inner.querySelector('#screen') || inner;
      var tries = [].slice.call(scr.querySelectorAll('.try')).filter(function (t) { return t.offsetParent !== null; });
      var open = tries.filter(function (t) { var fb = t.querySelector('.fb'); return !t.classList.contains('done') && (!fb || !fb.textContent.trim()); });
      var target = open[0] || tries[tries.length - 1];
      if (!target) {   /* no try-it box: the first thing on the screen to press (not Go deeper, a link or the review box) */
        var ctl = [].slice.call(scr.querySelectorAll('button,textarea,input,select,[role=button]')).filter(function (el) {
          return el.offsetParent !== null && !el.disabled && !el.matches('.link,[aria-expanded]') && !el.closest('.rv,.newhere,.gloss');
        })[0];
        if (ctl) { var up = ctl.parentElement; target = up && up !== scr && up.getBoundingClientRect().height < inner.clientHeight * 0.6 ? up : ctl; }
      }
      if (!target) { if (phone() && state !== 'half') set('half'); return; }   /* the task is on the model */
      if (phone() && state === 'half' && !pinned() && inner.scrollHeight > inner.clientHeight + 2) set('tall');
      var top = target.getBoundingClientRect().top - inner.getBoundingClientRect().top + inner.scrollTop - 12;
      try { inner.scrollTo({ top: Math.max(0, top), behavior: still() ? 'auto' : 'smooth' }); } catch (err) { inner.scrollTop = Math.max(0, top); }
      target.classList.remove('nudge'); void target.offsetWidth; target.classList.add('nudge');
      setTimeout(function () { target.classList.remove('nudge'); }, 1800);
    }
    if (next) {
      var foot = next.closest ? (next.closest('.foot') || next.parentElement) : next.parentElement;
      foot.addEventListener('click', function (e) {
        if (!next.disabled || next.hidden) return;
        var r = next.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        nudge();
      });
    }

    return {
      setMin: function (m) { if (m) set('min'); else if (state === 'min') set('half'); },
      screen: function () { lastTop = 0; if (phone()) set('half'); },
      state: function () { return state; },
      pinned: pinned
    };
  }
  Sheet.phone = phone;
  Sheet.sideways = sideways;
  window.Sheet = Sheet;
})();
