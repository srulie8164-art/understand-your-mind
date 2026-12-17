/* Understanding Your Mind: page turns and place-keeping, shared by every page of the book.

   PAGE TURNS
   A link with data-turn="next" turns the current page over to the left, showing the next page underneath.
   A link with data-turn="prev" brings the earlier page back over from the left.
   data-num and data-title say what is printed on that page.
   Where the browser can carry a page across a page load (a cross-document view transition with types: Safari 18.2
   and later, Chrome), the turn uses the real pages, like a book's page (Yisroel's iPhone, review Fix 3, 2026-12-15: the
   old turn ended on a sheet with the number and title, then jumped to the new page). The link opens at once; the page
   you were on folds over from its right edge toward the spine, showing the back of the paper, over the real next page
   (type "turn-on"); going back, the earlier page unfolds over it ("turn-back"). pageswap adds the back of the sheet
   (.pgflap) just for the snapshot and leaves the direction in sessionStorage "uym.turn"; a one-line script at the top
   of every page hands it to the transition when the page opens (pagereveal); style.css folds it. Other browsers keep the turn below.

   PLACE-KEEPING (Continue where you left off)
   The reader's place is kept in their own browser (localStorage, always inside try/catch), never sent anywhere:
     uym.at    {f, p, s}  the chapter file, the part and the screen
     uym.done  {file: [part numbers]}  which parts are finished
   Nothing else is kept. With storage blocked (some private windows) nothing is kept, <html> gets class
   "no-store", and the book still works from the contents.

   Every chapter page (chapters/NN-name.html and closing.html) is remembered on its own when it opens,
   so Continue works for chapters without parts too: it opens them at their start. Coming soon pages
   (<body data-soon>) and the back pages (the CAT tool, the Pattern-Finder, the map, the glossary, Resources and Sources) are not remembered.

   A chapter with parts tells book.js what happens (see the stop screen and part tag in style.css):
     Book.place.part(n, m)       part n of m starts
     Book.place.screen(i)        the screen changed (the chapter's own screen number)
     Book.place.finish(n, next)  part n is finished (its stop screen is showing); next = the screen that
                                 Keep going opens, saved as the place to continue (leave it out after the last part)
     Book.place.resume()         call once on load: the saved place in this chapter, or null (then start at the
                                 beginning, or at the first part not in Book.place.done()). It returns
                                 {part, screen, chose}: chose is true when the reader pressed Continue (open the
                                 saved screen) and false when they opened the chapter another way (open the start
                                 of the saved part)
     Book.place.done()           the finished parts of this chapter, e.g. [1, 2]
     Book.place.ok               false when storage is blocked
   The contents page shows each chapter's parts from its line's data-parts="12,14,9" (minutes per part),
   ticks the finished ones, and shows "Continue: Chapter n, part p" when a place is saved.

   A LINK TO YOUR PLACE (review Fix 3, 2026-12-15)
   Yisroel's iPhone test: inside claude.ai (Safari or the Claude app) the phone forgets what the book saves once the
   app is closed, so Continue came back empty. Every stop screen (any .stop) and the Continue box now offer
   "Copy a link to your place": the book's address plus #at-<chapter>-<part>-<screen>, for example
   https://claude.ai/artifact/JDZWc1LBbQwf8zN3s7vqmg#at-14-attachment-2-5. index.html's first script reads it,
   keeps it where storage works (the parts before it count as finished) and opens chapters/14-attachment.html#at-2-5;
   resume() below reads #at-<part>-<screen>, so the link works even with storage blocked. Book.place.link() gives
   the link for the current place. Inside claude.ai, html gets class "no-keep", which hides "Your place is saved on
   this device" (true only for this visit there); the GitHub Home Screen copy keeps it. */
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;
  const real = (() => { try { return 'PageSwapEvent' in window && CSS.supports('selector(:active-view-transition-type(turn-on))'); } catch (err) { return false; } })();
  let going = '';
  addEventListener('pageswap', (e) => {
    if (going && e.viewTransition) {
      try {
        const t = going === 'prev' ? 'turn-back' : 'turn-on';
        e.viewTransition.types.add(t);
        try { sessionStorage.setItem('uym.turn', t); } catch (err) {} /* the page that opens reads it (a line at the top of each page) */
        /* the back of the turning sheet: drawn only for the snapshot, then folded by style.css */
        const f = document.createElement('div'); f.className = 'pgflap'; f.setAttribute('aria-hidden', 'true'); document.body.append(f);
      } catch (err) {}
    }
    going = '';
  });

  function sheet(kind, num, title) {
    const d = document.createElement('div');
    d.className = 'sheet ' + kind;
    d.setAttribute('aria-hidden', 'true');
    d.style.top = scrollY + 'px';
    d.style.height = innerHeight + 'px';
    const inner = document.createElement('div');
    if (num) { const b = document.createElement('b'); b.textContent = num; inner.append(b); }
    const s = document.createElement('span'); s.textContent = title || ''; inner.append(s);
    d.append(inner);
    return d;
  }

  function turn(a, e) {
    const dir = a.dataset.turn;
    const leaf = document.querySelector('.leaf');
    if (!leaf || still.matches || busy) return;
    e.preventDefault();
    busy = true;
    const href = a.href;
    if (real) { going = dir; location.href = href; return; }   /* the real pages turn (style.css) */
    document.body.style.perspective = '1800px';
    document.body.style.perspectiveOrigin = '50% ' + (scrollY + innerHeight / 2) + 'px';
    leaf.style.transformOrigin = '0 ' + (scrollY + innerHeight / 2) + 'px';
    if (dir === 'next') {
      document.body.append(sheet('under', a.dataset.num, a.dataset.title));
      leaf.classList.add('out');
    } else {
      document.body.append(sheet('over', a.dataset.num, a.dataset.title));
    }
    setTimeout(() => { location.href = href; }, 540);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-turn]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    turn(a, e);
  });

  /* Coming back with the browser's Back button: put the page flat again. */
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    busy = false; going = '';
    document.querySelectorAll('.pgflap').forEach((n) => n.remove());
    document.querySelectorAll('.sheet').forEach((n) => n.remove());
    const leaf = document.querySelector('.leaf');
    if (leaf) leaf.classList.remove('out');
    document.body.style.perspective = '';
    showPlace();
  });

  window.bookTurn = turn;

  /* ---------- Place-keeping ---------- */
  const AT = 'uym.at', DONE = 'uym.done', SC = 'uym.score';
  const SHARE = 'https://claude.ai/artifact/JDZWc1LBbQwf8zN3s7vqmg';
  /* the book's own copy (GitHub Pages, a file, a local server) keeps the place; claude.ai's viewer doesn't, after closing */
  const own = location.protocol === 'file:' || /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname);
  if (!own) document.documentElement.classList.add('no-keep');
  let ok = false;
  try { localStorage.setItem('uym.test', '1'); localStorage.removeItem('uym.test'); ok = true; } catch (err) { ok = false; }
  if (!ok) document.documentElement.classList.add('no-store');

  function get(key) {
    if (!ok) return null;
    try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === 'object' ? v : null; } catch (err) { return null; }
  }
  function set(key, value) {
    if (!ok) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* full or blocked: carry on without it */ }
  }

  /* ---------- Saved to the reader's Claude account (Yisroel, 2026-12-15) ----------
     Inside claude.ai, a reader signed in to Claude also keeps their place, finished parts and scores in their own
     account (the book's db, under data/users/<their id>/, which only they can read: not even the book's owner).
     So Continue works after Safari forgets this browser's storage, and on another device. Docs: "place" {f, p, s, t},
     "done" {m: {file: [parts]}}, "score-<chapter>" {q: {...}} (see Scores), "hello" {at} (a test write, once a visit:
     a reader who can read but not write here, like someone with view-only access, gets none of this). Resources keeps
     "res-<card>" there too.
     On load the account's copy and this browser's are merged (place: the newer; parts and scores: both), then every
     change is written back a moment later. Anywhere else (the GitHub copy, signed out, or if the account can't be
     reached) nothing changes: the place stays in this browser as before. Book.acct.ready gives {db, base, data} or null. */
  var acct = { on: false, db: null, base: '', data: {}, timers: {}, chain: {}, ready: null };
  function push(name) {
    if (!acct.on) return;
    clearTimeout(acct.timers[name]);
    acct.timers[name] = setTimeout(() => write(name), 1200);
  }
  function valueFor(name) {
    if (name === 'place') { const at = get(AT); return at && at.f ? at : null; }
    if (name === 'done') return { m: get(DONE) || {} };
    if (name.indexOf('score-') === 0) { const f = name.slice(6) + '.html', all = get(SC) || {}; return all[f] ? { q: all[f].q || {} } : null; }
    return null;
  }
  function write(name) {
    const v = valueFor(name);
    if (!v || !acct.on) return Promise.resolve();
    const run = () => acct.db.doc(acct.base + '/' + name).set(v).catch(() => {});
    acct.chain[name] = (acct.chain[name] || Promise.resolve()).then(run, run);   /* one write at a time per doc */
    return acct.chain[name];
  }
  function flushAll() { Object.keys(acct.timers).forEach((n) => { clearTimeout(acct.timers[n]); write(n); }); acct.timers = {}; }
  addEventListener('pagehide', () => { if (acct.on) flushAll(); });
  function acctNote(txt) { const p = document.createElement('p'); p.className = 'acctnote'; p.textContent = txt; return p; }
  function merge(data) {
    let changed = { place: false, done: false, scores: [] };
    /* place: the newer one */
    const r = data.place, l = get(AT);
    if (r && r.f && (!l || !l.f || (r.t || 0) > (l.t || 0))) { if (!isChapter) set(AT, r); }
    else if (l && l.f && (!r || (l.t || 0) > (r.t || 0))) changed.place = true;
    /* finished parts: both */
    const rd = (data.done && data.done.m) || {}, ld = get(DONE) || {};
    const md = Object.assign({}, ld);
    Object.keys(rd).forEach((f) => { const a = Array.isArray(md[f]) ? md[f] : [], b = Array.isArray(rd[f]) ? rd[f] : []; md[f] = [...new Set(a.concat(b))].sort((x, y) => x - y); });
    if (JSON.stringify(md) !== JSON.stringify(ld)) set(DONE, md);
    if (Object.keys(ld).some((f) => (md[f] || []).length !== ((rd[f] || []).length))) changed.done = true;
    /* scores: both (the first try kept wherever it was first recorded) */
    const ls = get(SC) || {}, ms = Object.assign({}, ls);
    Object.keys(data).forEach((k) => {
      if (k.indexOf('score-') !== 0) return;
      const f = k.slice(6) + '.html', rq = (data[k] && data[k].q) || {};
      const lq = (ms[f] && ms[f].q) || {};
      ms[f] = { q: Object.assign({}, lq, rq) };
      if (Object.keys(lq).some((x) => !rq[x])) changed.scores.push(k);
    });
    Object.keys(ls).forEach((f) => { if (!data['score-' + f.replace(/\.html$/, '')] && ls[f] && ls[f].q && Object.keys(ls[f].q).length) changed.scores.push('score-' + f.replace(/\.html$/, '')); });
    if (JSON.stringify(ms) !== JSON.stringify(ls)) set(SC, ms);
    return changed;
  }
  function acctStart() {
    const C = window.claude;
    if (own || !C || typeof C.use !== 'function') return Promise.resolve(null);
    return (async () => {
      let db = null, user = null, id = null;
      try { [db, user] = await Promise.all([C.use('db'), C.use('user')]); } catch (err) { return null; }
      if (!db || !user) return null;
      try { id = await user.id(); } catch (err) { id = null; }
      if (!id) return null;
      const base = 'data/users/' + id;
      /* wait for the account's own copy, not a cached one (10 s at most) */
      const snap = await new Promise((res) => {
        let off = null, done = false;
        const end = (v) => { if (done) return; done = true; clearTimeout(t); try { off && off(); } catch (err) {} res(v); };
        const t = setTimeout(() => end(null), 10000);
        try { off = db.collection(base).onSnapshot((sn) => { if (!sn.metadata || !sn.metadata.fromCache) end(sn); }, () => end(null)); } catch (err) { end(null); }
      });
      if (!snap) return null;
      /* can this reader write to their own space here? (someone with view-only access can read but not save):
         try once per visit, and stay quiet if not */
      let okd = false; try { okd = sessionStorage.getItem('uym.acctok') === base; } catch (err) {}
      if (!okd) {
        try { await db.doc(base + '/hello').set({ at: Date.now() }); } catch (err) { return null; }
        try { sessionStorage.setItem('uym.acctok', base); } catch (err) {}
      }
      const data = {};
      (snap.docs || []).forEach((d) => { try { data[d.id || String(d.ref && d.ref.id || '').split('/').pop()] = d.data(); } catch (err) {} });
      acct.db = db; acct.base = base; acct.data = data; acct.on = true;
      document.documentElement.classList.add('acct');
      const ch = merge(data);
      if (ch.place || (isChapter)) write('place');
      if (ch.done) write('done');
      ch.scores.forEach((n) => write(n));
      afterAcct();
      return { db, base, data };
    })().catch(() => null);
  }


  /* Which page is this? A chapter page is chapters/NN-name.html or chapters/closing.html. */
  const last = decodeURIComponent(location.pathname.split('/').pop() || '');
  const m = /^(\d\d-[a-z0-9-]+|closing)(\.html)?$/i.exec(last);
  const file = m ? m[1].toLowerCase() + '.html' : '';
  const isChapter = !!file && !document.body.hasAttribute('data-soon');
  const cur = { p: 0, s: null };

  if (isChapter) {
    const at = get(AT);
    if (!at || at.f !== file) { set(AT, { f: file, t: Date.now() }); push('place'); }
    else { cur.p = at.p || 0; cur.s = at.s ?? null; }
  }

  function save() {
    if (!isChapter) return;
    const v = { f: file, t: Date.now() };
    if (cur.p) v.p = cur.p;
    if (cur.s !== null && cur.s !== undefined) v.s = cur.s;
    set(AT, v);
    push('place');
  }

  const place = {
    ok,
    part(n, total) { cur.p = n | 0; save(); },
    screen(i) { cur.s = i; save(); },
    finish(n, next) {
      if (!isChapter) return;
      lastPart = next === undefined || next === null;
      const all = get(DONE) || {};
      const list = Array.isArray(all[file]) ? all[file] : [];
      if (!list.includes(n)) list.push(n);
      all[file] = list.sort((a, b) => a - b);
      set(DONE, all);
      push('done');
      if (next !== undefined && next !== null) { cur.p = n + 1; cur.s = next; }
      save();
    },
    resume() {
      const h = /^#at-(\d+)-(\d+)$/.exec(location.hash);
      const chose = location.hash === '#continue' || !!h;
      if (chose) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {} }
      if (h && isChapter && +h[1]) { cur.p = +h[1]; cur.s = +h[2]; save(); return { part: cur.p, screen: cur.s, chose: true }; }
      const at = get(AT);
      if (!isChapter || !at || at.f !== file || !at.p) return null;
      return { part: at.p, screen: at.s ?? null, chose };
    },
    done() { const all = get(DONE) || {}; return Array.isArray(all[file]) ? all[file].slice() : []; },
    link() { return hereLink(); },
  };
  window.Book = Object.assign(window.Book || {}, { place });

  /* ---------- Scores (Yisroel, 2026-12-15) ----------
     Every question with a right answer counts once: the reader's FIRST try (quick check, checkpoints, try-its, the
     challenge). They can still try again until it's right, as before; only the first try is scored. A tap on a button
     in the lesson (#screen) is a try when the chapter then marks that button "right" or "wrong" (every chapter's own
     quiz, sort and order helpers do), or marks another button of the same group "right" (a reveal after a wrong pick).
     A question is its group of buttons, keyed by its screen id (Jump.here(), from jump.js) and a short hash of the
     question's own words, so it stays the same question on the next visit. Kept in uym.score:
     {file: {q: {key: [right 1/0, part, screen id, screen heading, time]}}}, and in the reader's account (above).
     Shown on every stop screen (that part, the screens worth another look, and on the last part the chapter and the
     whole book so far) and on the contents page (each chapter's line and the book's total). "One from earlier"
     (review.js) is another chapter's question and doesn't count. */
  function hash(t) { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function sig(g) {
    const host = g.parentElement && g.parentElement.id !== 'screen' ? g.parentElement : g;
    const c = host.cloneNode(true);
    c.querySelectorAll('.fb, [role=status], [aria-live], .rv, .mstep, .scbox, .placelink, .acctnote, script, style, svg').forEach((n) => n.remove());
    const labels = [...c.querySelectorAll('button')].map((x) => { const t = x.textContent.replace(/\s+/g, ' ').trim(); x.remove(); return t; }).sort();
    return (c.textContent + ' ' + labels.join('|')).replace(/\b\d+\.\s/g, '').replace(/\s+/g, ' ').trim().slice(0, 300);   /* the same question in any button order */
  }
  const gkeys = new WeakMap(), waiting = new Set();
  function tally(f) {
    const q = ((get(SC) || {})[f] || {}).q || {};
    let r = 0, n = 0; for (const k in q) { n++; if (q[k][0]) r++; }
    return { r, n, q };
  }
  function bookTally() {
    const all = get(SC) || {};
    let r = 0, n = 0, c = 0;
    Object.keys(all).forEach((f) => { const t = tally(f); if (t.n) { r += t.r; n += t.n; c++; } });
    return { r, n, c };
  }
  function record(key, right, here, title) {
    const all = get(SC) || {};
    const ch = all[file] || (all[file] = { q: {} });
    if (!ch.q) ch.q = {};
    if (ch.q[key]) return;
    ch.q[key] = [right ? 1 : 0, here.part | 0, here.id, title.replace(/\s+/g, ' ').trim().slice(0, 90), Date.now()];
    set(SC, all);
    push('score-' + file.replace(/\.html$/, ''));
  }
  function verdict(b, opts, before) {
    if (b.classList.contains('right')) return 1;
    if (b.classList.contains('wrong')) return 0;
    if (opts.some((x) => x !== b && x.classList.contains('right') && !before.has(x))) return 0;
    return null;
  }
  function onTry(e) {
    const b = e.target.closest && e.target.closest('button');
    if (!b || b.disabled || b.classList.contains('right')) return;
    const scr = document.getElementById('screen');
    if (!scr || !scr.contains(b) || b.closest('.rv, .jsteps, .placelink, .copypic, .scbox, .stop')) return;
    const g = b.parentElement;
    if (!g) return;
    const opts = [...g.children].filter((x) => x.tagName === 'BUTTON');
    if (opts.length < 2 || !opts.includes(b)) return;
    const here = window.Jump && typeof Jump.here === 'function' ? Jump.here() : null;
    if (!here || here.stop) return;
    let key = gkeys.get(g);
    if (!key) { key = String(here.id).replace(/[^A-Za-z0-9_-]/g, '_') + '~' + hash(sig(g)); gkeys.set(g, key); }
    if (waiting.has(key) || tally(file).q[key]) return;
    const before = new Set(opts.filter((x) => x.classList.contains('right')));
    const title = ((scr.querySelector('h2') || {}).textContent) || '';
    waiting.add(key);
    setTimeout(() => {
      const v = verdict(b, opts, before);
      if (v !== null) { waiting.delete(key); record(key, v, here, title); return; }
      let t = 0;
      const mo = new MutationObserver(() => { const v2 = verdict(b, opts, before); if (v2 !== null) { mo.disconnect(); clearTimeout(t); waiting.delete(key); record(key, v2, here, title); } });
      mo.observe(g, { attributes: true, subtree: true, attributeFilter: ['class'] });
      t = setTimeout(() => { mo.disconnect(); waiting.delete(key); }, 1500);   /* no right or wrong: not a question with an answer */
    }, 0);
  }
  if (isChapter) document.addEventListener('click', onTry, true);

  /* ---------- Answers in a mixed order (Yisroel, 2026-12-16) ----------
     The books' answer lists were written with the right answer in a set place, so a reader could guess it by position.
     Any option list marked data-mix (every chapter's quiz() helper, and the challenge lists that have a right answer)
     is shown in a steady mixed order: the same every visit (seeded by its own words), different from one question to
     the next. Choices that point at the others ("Both", "Neither", "All of these", "Not sure") stay last. The chapters
     find answers by data-i / data-k, never by position, so moving the buttons changes nothing else. Scene choices
     with no right answer, number-ordered steps and fixed category sets (Above, Inside, Below) aren't marked. */
  const mixedB = new WeakSet();
  const LAST = /^(both|neither|none of|all of|all three|not sure|something else|i don.?t know)\b/i;
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  function mix(box) {
    const bs = [...box.children].filter((x) => x.tagName === 'BUTTON');
    if (bs.length < 2 || bs.every((b) => mixedB.has(b))) return;
    const label = (b) => b.textContent.replace(/\s+/g, ' ').trim();
    const last = bs.filter((b) => LAST.test(label(b))), free = bs.filter((b) => !last.includes(b));
    const rnd = seeded(free.map(label).sort().join('|'));
    const before = free.slice();
    for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
    if (free.length > 2 && free.every((x, i) => x === before[i])) free.push(free.shift());   /* never left as written */
    free.concat(last).forEach((b) => { box.append(b); mixedB.add(b); });
  }
  function mixAll() { document.querySelectorAll('[data-mix]').forEach(mix); }
  if (isChapter) {
    mixAll();
    new MutationObserver(mixAll).observe(document.body || document.documentElement, { childList: true, subtree: true });
  }
  function line(r, n) { return r + ' of ' + n + ' right on the first try'; }
  function scoreBox() {
    const here = window.Jump && typeof Jump.here === 'function' ? Jump.here() : null;
    if (!here) return null;
    const t = tally(file), list = Object.keys(t.q).map((k) => t.q[k]).filter((v) => v[1] === here.part);
    const last = here.part >= here.parts;
    if (!list.length && !(last && t.n)) return null;
    const d = document.createElement('div');
    d.className = 'scbox';
    const add = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; n.textContent = txt; d.append(n); return n; };
    if (list.length) {
      const r = list.filter((v) => v[0]).length;
      add('p', 'sc-h', 'Part ' + here.part + ': ' + line(r, list.length) + '.');
      const miss = [], seenS = new Set();
      list.filter((v) => !v[0]).forEach((v) => { if (!seenS.has(v[2])) { seenS.add(v[2]); miss.push(v); } });
      if (miss.length) {
        add('p', '', 'Worth another look:');
        const ul = document.createElement('ul'); ul.className = 'sc-miss';
        miss.forEach((v) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = '#s=' + encodeURIComponent(v[2]); a.textContent = v[3] || 'A try-it in this part'; li.append(a); ul.append(li); });
        d.append(ul);
      }
    }
    if (last && t.n) {
      add('p', 'sc-h', 'This chapter: ' + line(t.r, t.n) + '.');
      const b = bookTally();
      if (b.c > 1) add('p', '', 'The whole book so far: ' + b.r + ' of ' + b.n + ', across ' + b.c + ' chapters.');
    }
    return d;
  }
  function showScores(lines) {
    lines.forEach((li) => {
      const t = tally(li.dataset.file);
      let p = li.querySelector('.sc');
      if (!t.n) { if (p) p.remove(); return; }
      if (!p) { p = document.createElement('p'); p.className = 'sc'; li.append(p); }
      p.textContent = 'Your score: ' + line(t.r, t.n);
    });
    const box = document.getElementById('cont');
    if (!box) return;
    const b = bookTally();
    let p = document.getElementById('booksc');
    if (!b.n) { if (p) p.remove(); return; }
    if (!p) { p = document.createElement('p'); p.id = 'booksc'; p.className = 'booksc'; box.after(p); }
    p.textContent = 'Your answers so far: ' + b.r + ' of ' + b.n + ' right on the first try, across ' + b.c + (b.c === 1 ? ' chapter.' : ' chapters.');
  }
  function afterAcct() {
    if (document.getElementById('cont')) showPlace();
    document.querySelectorAll('.stop').forEach((st) => {
      if (st.querySelector('.acctnote')) return;
      const pl = st.querySelector('.placelink');
      const n = acctNote('Your place and your score are saved to your Claude account. Only you can see them.');
      if (pl) pl.before(n); else st.append(n);
    });
  }

  /* ---------- A link to your place ---------- */
  let lastPart = false;
  function home() {
    if (!own) return SHARE;
    return new URL(/\/chapters\/[^/]*$/.test(location.pathname) ? '../index.html' : 'index.html', location.href).href.split('#')[0];
  }
  function linkFor(f, p, s) {
    const stem = String(f || '').replace(/\.html$/, '');
    if (!/^(\d\d-[a-z0-9-]+|closing)$/.test(stem)) return home() + '#contents';
    return home() + '#at-' + stem + '-' + (p | 0) + '-' + (p ? (s | 0) : 0);
  }
  function hereLink() {
    if (isChapter && lastPart) {   /* the chapter's last part is done: the link opens the next chapter */
      const nx = document.querySelector('.bar a[data-turn="next"]');
      const f = nx ? (nx.getAttribute('href') || '').split('#')[0].split('/').pop() : '';
      return linkFor(f, 0, 0);
    }
    if (isChapter) return linkFor(file, cur.p, cur.p ? cur.s : 0);
    const at = get(AT);
    return at && at.f ? linkFor(at.f, at.p, at.s) : home() + '#contents';
  }
  async function copy(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (err) { return false; } }
  function placeBox(lead, getUrl) {
    const d = document.createElement('div');
    d.className = 'placelink';
    d.innerHTML = '<p></p><button class="btn ghost" type="button">Copy a link to your place</button><p class="fb" role="status"></p><input type="url" readonly hidden aria-label="A link to your place">';
    d.querySelector('p').textContent = lead;
    const fb = d.querySelector('.fb'), inp = d.querySelector('input');
    d.querySelector('button').addEventListener('click', async () => {
      const url = getUrl ? getUrl() : hereLink();
      if (await copy(url)) { inp.hidden = true; fb.textContent = 'Copied. Paste it into your notes or a message to yourself. Open it any time to pick up right here.'; }
      else { inp.value = url; inp.hidden = false; fb.textContent = 'Press and hold the link below, then copy it. Open it any time to pick up right here.'; inp.focus(); inp.select(); }
    });
    return d;
  }
  /* "Make it a picture": in the Claude app, pressing and holding the picture can't save or share it (Yisroel's
     real-phone test, review Fix 3). So every picture a page makes (an img whose src is a data: or blob: address)
     gets a "Copy the picture" button under it, to paste into a message or a note. */
  function addCopyPic(img) {
    if (!img || img.dataset.cp || !/^(data:image|blob:)/.test(img.getAttribute('src') || '')) return;
    img.dataset.cp = '1';
    const d = document.createElement('div');
    d.className = 'copypic';
    d.innerHTML = '<button class="btn ghost" type="button">Copy the picture</button><p class="fb" role="status"></p>';
    const fb = d.querySelector('.fb');
    d.querySelector('button').addEventListener('click', () => {
      const blob = new Promise((res, rej) => {
        const c = document.createElement('canvas'), w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) { rej(new Error('not ready')); return; }
        c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob((bl) => (bl ? res(bl) : rej(new Error('no picture'))), 'image/png');
      });
      let p;
      try { p = navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); } catch (err) { p = Promise.reject(err); }
      p.then(() => { fb.textContent = 'Copied. Paste it into a message or a note, and save it from there.'; })
        .catch(() => { fb.textContent = 'This screen won’t let the picture out. Copy the text instead, or open the book in Safari and press and hold the picture.'; });
    });
    img.after(d);
  }
  const pics = new MutationObserver((list) => list.forEach((m) => {
    if (m.type === 'attributes') addCopyPic(m.target);
    else m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG') addCopyPic(n); else if (n.querySelectorAll) n.querySelectorAll('img').forEach(addCopyPic); });
  }));
  const watchPics = () => pics.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  if (document.body) watchPics(); else addEventListener('DOMContentLoaded', watchPics);

  /* every stop screen gets the box, wherever and whenever a chapter draws it */
  function addToStops(root) {
    (root.querySelectorAll ? root.querySelectorAll('.stop') : []).forEach((st) => {
      if (st.querySelector('.placelink')) return;
      const sc = scoreBox();
      if (sc) st.append(sc);
      if (acct.on) st.append(acctNote('Your place and your score are saved to your Claude account. Only you can see them.'));
      st.append(placeBox('Want to come back to this spot another day? Keep a link to it.'));
    });
  }
  if (isChapter) {
    const mo = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches && n.matches('.stop')) addToStops(n.parentNode); else addToStops(n); })));
    const go = () => { addToStops(document); mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else addEventListener('DOMContentLoaded', go);
  }

  /* ---------- The contents page: parts, ticks and Continue ---------- */
  const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function showPlace() {
    const lines = [...document.querySelectorAll('.chs li[data-file]')];
    if (!lines.length) return;
    const done = get(DONE) || {};

    /* Yisroel (2026-12-13): the contents page shows just the chapter, with no parts or minutes under it.
       data-parts stays on each line: the Continue box below still uses it to count a chapter's parts. */
    for (const li of lines) li.querySelector('.pts')?.remove();
    showScores(lines);

    /* Continue where you left off. */
    const box = document.getElementById('cont');
    if (!box) return;
    box.hidden = true;
    const at = get(AT);
    if (!at || !at.f) return;
    let li = lines.find((x) => x.dataset.file === at.f);
    if (!li || li.classList.contains('later')) return;
    let part = at.p || 0;
    const parts = (li.dataset.parts || '').split(',').filter(Boolean).length;
    const fin = Array.isArray(done[at.f]) ? done[at.f] : [];
    if (parts && fin.length >= parts && [...Array(parts)].every((_, i) => fin.includes(i + 1))) {
      /* That chapter is finished: offer the next chapter that's ready. */
      li = lines.slice(lines.indexOf(li) + 1).find((x) => !x.classList.contains('later') && !['sources.html', 'map.html', 'glossary.html', 'resources.html'].includes(x.dataset.file));
      if (!li) return;
      part = 0;
    }
    if (parts && part > parts) part = 0;
    const n = li.querySelector('.n')?.textContent.trim() || '';
    const title = li.querySelector('h4, h3')?.textContent.trim() || '';
    const name = n ? 'Chapter ' + n : title;
    const resume = part && li.dataset.file === at.f;
    const a = box.querySelector('a');
    a.href = 'chapters/' + li.dataset.file + (resume ? '#continue' : '');
    a.dataset.turn = 'next';
    if (n) a.dataset.num = n; else delete a.dataset.num;
    a.dataset.title = title;
    a.querySelector('span').textContent = 'Continue: ' + name + (resume ? ', part ' + part : '');
    const sub = box.querySelector('.ct');
    if (sub) sub.textContent = n ? title : '';
    box.dataset.link = resume ? linkFor(at.f, part, at.s) : linkFor(li.dataset.file, 0, 0);
    if (acct.on && !box.querySelector('.acctnote')) box.append(acctNote('Your place and your scores are saved to your Claude account. Only you can see them.'));
    if (!box.querySelector('.placelink')) box.append(placeBox('Reading on a phone? Keep a link to your place, to pick up here another day.', () => box.dataset.link));
    box.hidden = false;
  }
  showPlace();
  addEventListener('hashchange', showPlace);
  acct.ready = acctStart();
  window.Book.acct = { get on() { return acct.on; }, ready: acct.ready, push, write };
}
