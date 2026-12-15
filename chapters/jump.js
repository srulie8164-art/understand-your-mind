/* jump.js: the Steps list and links to one screen, shared by every chapter with parts (whole-book review, Fix 2, 2026-12-14).

   What the reader gets
   - A "Steps" button beside Words (on the picture), and the Part tag at the top of every screen, open one list
     over the lesson: each part, marked "Finished" or "You're here", and every screen of the chapter as a row.
     Tap a row to go there. Stop screens aren't listed. Close it with the cross, Esc, or the button again.
   - Screens in a finished part (uym.done, kept by book.js) open freely, and their try-its no longer hold Next,
     also after a reload.
   - A screen ahead of where the reader has got to, in a part they haven't finished, asks first (Yisroel,
     2026-12-14): "You haven't finished Part 3 yet. Skip ahead?" Open it / Not now. Going back is always free,
     and so is the first screen of the next part to read.
   - chapter.html#s=<screen id> opens that screen (the id from the chapter's own S list), so a glossary or map
     link can land on one step. If that screen would ask, the chapter opens as usual and the list opens over it
     with the question.

   What it never does
   - A jump never marks a part finished. A part is ticked only once the reader has seen every screen of it
     before its stop screen (after Continue, the screens before the saved one count as seen). Otherwise the stop
     screen says so, offers the first screen they skipped, and that screen becomes the saved place.
   - While the reader is in a part they've already finished (looking back), their saved place stays in the first
     part they haven't finished, so Continue still brings them back to their reading.
   - Nothing new is stored: which screens were seen is kept only while the page is open.

   In a chapter, two things (copy them from any chapter that has them):
     <script src="jump.js"></script>                       before the chapter's module, beside sheet.js
     go(Jump({ S, go, done, now: () => cur, BK }).first(startAt));   in the start block, in place of go(startAt);
   S: the screens ({id, part, name, gate, stop, html}); go: the chapter's go(i); done: its map of passed try-its;
   now: the screen showing; BK: Book.place from book.js (or null). It finds #scene, #panel, #screen, .tools and
   #wbtn by themselves. The sizes live in style.css. */
(function () {
  'use strict';
  var SIDE = '(max-width:860px) and (orientation:landscape) and (max-height:520px)';
  function still() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function isStop(s) { return !!(s && (s.stop || /^stop\d*$/.test(s.id))); }
  var LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 6h10M10 12h10M10 18h10"/><circle cx="5" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5" cy="18" r="1.3" fill="currentColor" stroke="none"/></svg>';
  var CHEV = '<svg class="jcv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var CROSS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function Jump(o) {
    var S = o.S, go = o.go, done = o.done, now = o.now, BK = o.BK || null;
    var N = S.length, parts = 0, START = {};
    S.forEach(function (s, i) { if (s.part > parts) parts = s.part; if (START[s.part] === undefined) START[s.part] = i; });
    var last = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/i, '').toLowerCase() + '.html';

    /* ---------- where the reader has been (this page view only) ---------- */
    var seen = {}, maxSeen = -1;
    function see(i) { if (i === null || i === undefined || i < 0) return; seen[i] = true; if (i > maxSeen) maxSeen = i; }
    function fin() { try { return BK ? BK.done() : []; } catch (e) { return []; } }
    function finished(p) { return fin().indexOf(p) >= 0; }
    function lowestOpen() { var f = fin(); for (var p = 1; p <= parts; p++) if (f.indexOf(p) < 0) return p; return 0; }
    function free(i) { var L = lowestOpen(); return finished(S[i].part) || i <= Math.max(maxSeen, L ? START[L] : N - 1); }
    function openGates(p) { S.forEach(function (s) { if (s.part === p && s.gate) done[s.id] = true; }); }
    fin().forEach(openGates);   /* a finished part's try-its no longer hold Next, also after a reload */

    /* ---------- place-keeping: a jump never ticks a part; looking back keeps your place ---------- */
    var orig = BK ? { part: BK.part, screen: BK.screen, finish: BK.finish } : null;
    function savedAt() { try { var v = JSON.parse(localStorage.getItem('uym.at')); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
    function keepPlace() {
      var L = lowestOpen(), at = savedAt();
      if (!L) return;                                                   /* all finished: book.js offers the next chapter */
      if (at && at.f === last && at.p && !finished(at.p)) return;       /* the saved place is still in an unfinished part */
      orig.part.call(BK, L, parts); orig.screen.call(BK, START[L]);
    }
    if (BK) {
      BK.part = function (n, m) { if (!finished(n)) orig.part.call(BK, n, m); };
      BK.screen = function (i) { see(i); if (S[i] && finished(S[i].part)) keepPlace(); else orig.screen.call(BK, i); };
      BK.finish = function (n, next) {
        if (finished(n)) { keepPlace(); return; }                       /* looking back at a finished part's stop screen */
        var i = now(), gap = -1;
        for (var k = START[n]; k < i; k++) if (!seen[k] && !isStop(S[k])) { gap = k; break; }
        if (gap < 0) { orig.finish.call(BK, n, next); openGates(n); return; }
        orig.part.call(BK, n, parts); orig.screen.call(BK, gap);        /* skipped some: no tick, and the place is the first gap */
        skipped(gap);
      };
    }

    /* ---------- the page pieces ---------- */
    var scene = document.getElementById('scene'), panel = document.getElementById('panel'), screenEl = document.getElementById('screen');
    var tools = scene && scene.querySelector('.tools'), wbtn = document.getElementById('wbtn'), gloss = document.getElementById('gloss');
    var api = { first: first, open: function () { open(); }, close: function () { close(); } };
    if (!scene || !screenEl) return api;

    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'wbtn jbtn'; btn.id = 'jbtn';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'jsteps'); btn.setAttribute('aria-label', 'Steps in this chapter');
    btn.innerHTML = LIST + '<span>Steps</span>';
    if (tools) tools.insertBefore(btn, wbtn && wbtn.parentNode === tools ? wbtn : tools.firstChild);

    var box = document.createElement('div');
    box.className = 'jsteps'; box.id = 'jsteps'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'jumpH');
    box.innerHTML = '<div class="jhead"><h3 id="jumpH">Steps in this chapter</h3><button type="button" class="jx" aria-label="Close the steps">' + CROSS + '</button></div><div class="jlist"></div>';
    scene.appendChild(box);
    var list = box.querySelector('.jlist'), xbtn = box.querySelector('.jx');

    /* the Steps button fits beside Words: as a word, as an icon on a crowded phone, or not at all (the Part tag still opens the list) */
    function rowTops() {
      var k = [].filter.call(tools.children, function (c) { return c.offsetParent !== null; });
      return k.map(function (c) { return Math.round(c.getBoundingClientRect().top); });
    }
    function wraps() { var t = rowTops(); return t.some(function (x) { return Math.abs(x - t[0]) > 2; }); }
    function fit() {
      if (!tools) return;
      btn.classList.remove('jcompact', 'jhide');
      if (!wraps()) return;
      btn.classList.add('jcompact');
      if (wraps()) { btn.classList.remove('jcompact'); btn.classList.add('jhide'); }
    }

    /* ---------- titles: each screen's own heading, and a small label from its Layer tag ---------- */
    var rows = null;
    function rowsOnce() {
      if (rows) return rows;
      var t = document.createElement('template'), seenK = {}, h2s = {};
      rows = S.map(function (s) {
        var h = '', lay = '';
        try {
          t.innerHTML = s.html();
          var e = [].filter.call(t.content.querySelectorAll('h2'), function (x) { return !x.classList.contains('sr'); })[0];
          h = e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
          var l = t.content.querySelector('.layer'); lay = l ? l.textContent.replace(/\s+/g, ' ').trim() : '';
        } catch (err) { h = ''; }
        if (h) h2s[h] = (h2s[h] || 0) + 1;
        return { h: h, lay: lay };
      });
      return (rows = rows.map(function (r, i) {
        var s = S[i], title = r.h && h2s[r.h] === 1 ? r.h : (s.name || r.h || 'Screen ' + (i + 1)), k = '';
        if (r.lay) {
          var m = /:\s*([^:]+)$/.exec(r.lay);
          k = m ? m[1] : r.lay.replace(/^Layer \d of \d[,·]\s*/, '');
          k = k.charAt(0).toUpperCase() + k.slice(1);
          if (/^The (gist|shape)$/.test(k)) { if (seenK[k]) k = ''; else seenK[k] = 1; }
          var tl = title.toLowerCase(), kl = k.toLowerCase();       /* no label that the heading already says ("Step 1: …", "Extra: …") */
          if (k && (tl.indexOf(kl) === 0 || (/^(step|extra|challenge|checkpoint|check|case)\b/.test(kl) && tl.split(/[\s:]/)[0] === kl.split(/\s/)[0]))) k = '';
        }
        return { title: title, kicker: k };
      }));
    }

    /* ---------- the list ---------- */
    var opener = null, asking = -1;
    function render() {
      var R = rowsOnce(), f = fin(), c = now(), cp = S[c] ? S[c].part : 0, html = '';
      for (var p = 1; p <= parts; p++) {
        var st = f.indexOf(p) >= 0 ? '<span class="jst">' + TICK + 'Finished</span>' : '';
        if (p === cp) st += '<span class="jst now">You’re here</span>';
        html += '<section class="jpart"><h4>Part ' + p + ' ' + st + '</h4><ol>';
        S.forEach(function (s, i) {
          if (s.part !== p || isStop(s)) return;
          html += '<li><button type="button" class="jrow" data-i="' + i + '"' + (i === c ? ' aria-current="step"' : '') + '>' +
            (R[i].kicker ? '<small>' + esc(R[i].kicker) + '</small>' : '') + '<span>' + esc(R[i].title) + '</span></button></li>';
        });
        html += '</ol></section>';
      }
      list.innerHTML = html;
    }
    function rowEl(i) { return list.querySelector('.jrow[data-i="' + i + '"]'); }
    function centre(el) { if (el) list.scrollTop = Math.max(0, el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2); }
    function isOpen() { return !box.hidden; }
    function open(from, target) {
      if (gloss && !gloss.hidden && wbtn) wbtn.click();               /* one panel at a time: Words closes */
      opener = from || btn;
      render(); asking = -1;
      box.hidden = false; box.classList.remove('in'); void box.offsetWidth; if (!still()) box.classList.add('in');
      btn.setAttribute('aria-expanded', 'true');
      if (panel) panel.inert = true;
      var cur = rowEl(target !== undefined ? target : now()) || list.querySelector('.jrow');
      centre(cur);
      if (target !== undefined && !free(target)) ask(target);
      else if (cur) cur.focus({ preventScroll: true });
    }
    function close(back) {
      if (!isOpen()) return;
      box.hidden = true; asking = -1;
      btn.setAttribute('aria-expanded', 'false');
      if (panel) panel.inert = false;
      if (back && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    }
    function ask(i) {
      var old = list.querySelector('.jask'); if (old) old.remove();
      var r = rowEl(i); if (!r) return;
      asking = i;
      var c = now(), same = S[c] && S[c].part === S[i].part;
      var d = document.createElement('div');
      d.className = 'jask';
      d.innerHTML = '<p>' + (same ? 'You haven’t reached this step yet.' : 'You haven’t finished Part ' + S[i].part + ' yet.') + ' <b>Skip ahead?</b></p>' +
        '<div class="row"><button type="button" class="btn jyes">Open it</button><button type="button" class="btn ghost jno">Not now</button></div>';
      r.parentNode.appendChild(d);
      d.querySelector('.jyes').onclick = function () { to(i); };
      d.querySelector('.jno').onclick = function () { d.remove(); asking = -1; r.focus({ preventScroll: true }); };
      var top = d.offsetTop + d.offsetHeight - list.clientHeight + 12;
      if (list.scrollTop < top) list.scrollTop = top;
      d.querySelector('.jyes').focus({ preventScroll: true });
    }
    function to(i) {
      close(false);
      if (finished(S[i].part)) openGates(S[i].part);
      go(i);
    }

    list.addEventListener('click', function (e) {
      var r = e.target.closest && e.target.closest('.jrow'); if (!r) return;
      var i = +r.dataset.i;
      if (i === now()) { close(true); return; }
      if (free(i)) to(i); else if (asking === i) { var a = list.querySelector('.jask .jyes'); if (a) a.focus(); } else ask(i);
    });
    btn.addEventListener('click', function () { if (isOpen()) close(true); else open(btn); });
    xbtn.addEventListener('click', function () { close(true); });
    if (wbtn) wbtn.addEventListener('click', function () { if (isOpen()) close(false); });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(box.querySelectorAll('button'), function (b) { return b.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });

    /* ---------- the Part tag opens the list too ---------- */
    function decorate() {
      [].forEach.call(screenEl.querySelectorAll('.ptag:not(.jp)'), function (t) {
        t.classList.add('jp');
        t.setAttribute('role', 'button'); t.tabIndex = 0;
        t.setAttribute('aria-haspopup', 'dialog'); t.setAttribute('aria-controls', 'jsteps');
        t.setAttribute('aria-label', t.textContent.replace(/\s+/g, ' ').trim() + '. Show the steps in this chapter');
        t.insertAdjacentHTML('beforeend', CHEV);
      });
    }
    screenEl.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.ptag.jp'); if (!t) return;
      if (isOpen()) close(true); else open(t);
    });
    screenEl.addEventListener('keydown', function (e) {
      var t = e.target.closest && e.target.closest('.ptag.jp'); if (!t || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); open(t);
    });
    new MutationObserver(function () { decorate(); see(now()); fit(); }).observe(screenEl, { childList: true });
    if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(scene);
    [matchMedia('(max-width:860px)'), matchMedia(SIDE)].forEach(function (m) { var on = function () { fit(); }; if (m.addEventListener) m.addEventListener('change', on); else if (m.addListener) m.addListener(on); });

    /* ---------- a part not ticked because screens were skipped: say so on its stop screen ---------- */
    function skipped(gap) {
      var stop = screenEl.querySelector('.stop'); if (!stop) return;
      var tag = stop.querySelector('.ptag');
      if (tag) [].forEach.call(tag.childNodes, function (n) { if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/,\s*finished/, ''); });
      var p = document.createElement('p');
      p.className = 'jnote';
      p.innerHTML = 'You skipped some of this part, so it isn’t ticked as finished yet. <button type="button" class="link">Go to what you skipped</button>';
      stop.classList.add('jskip');                                       /* no tick mark: the part isn't finished */
      if (tag && tag.parentNode === stop) tag.after(p); else stop.insertBefore(p, stop.firstChild);
      p.querySelector('button').onclick = function () { to(gap); };
    }

    /* ---------- #s=<screen id>: open one screen ---------- */
    function target() {
      var m = /^#s=(.+)$/.exec(location.hash); if (!m) return -1;
      var id = ''; try { id = decodeURIComponent(m[1]); } catch (e) { id = m[1]; }
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      for (var i = 0; i < N; i++) if (S[i].id === id && !isStop(S[i])) return i;
      return -1;
    }
    function first(startAt) {
      startAt = startAt >= 0 && startAt < N ? startAt : 0;
      /* the chapter's own start counts as reached; after Continue, the screens before the saved one were read before */
      for (var k = START[S[startAt].part]; k <= startAt; k++) see(k);
      var t = target();
      if (t < 0) return startAt;
      if (free(t)) { if (finished(S[t].part)) openGates(S[t].part); return t; }
      setTimeout(function () { open(btn, t); }, 0);                     /* ask over the chapter's usual start */
      return startAt;
    }
    addEventListener('hashchange', function () {
      var t = target(); if (t < 0) return;
      if (free(t)) to(t); else open(btn, t);
    });

    /* where the reader is now, for the scores in book.js (2026-12-15) */
    Jump.here = function () { var i = now(); var s = S[i]; return s ? { id: String(s.id), part: s.part, parts: parts, stop: isStop(s) } : null; };

    return api;
  }
  window.Jump = Jump;
})();
