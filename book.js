/* Understanding Your Mind: page turns and place-keeping, shared by every page of the book.

   PAGE TURNS
   A link with data-turn="next" turns the current page over to the left, showing the next page underneath.
   A link with data-turn="prev" brings the earlier page back over from the left.
   data-num and data-title say what is printed on that page.

   PLACE-KEEPING (Continue where you left off)
   The reader's place is kept in their own browser (localStorage, always inside try/catch), never sent anywhere:
     uym.at    {f, p, s}  the chapter file, the part and the screen
     uym.done  {file: [part numbers]}  which parts are finished
   Nothing else is kept. With storage blocked (some private windows) nothing is kept, <html> gets class
   "no-store", and the book still works from the contents.

   Every chapter page (chapters/NN-name.html and closing.html) is remembered on its own when it opens,
   so Continue works for chapters without parts too: it opens them at their start. Coming soon pages
   (<body data-soon>) and Sources are not remembered.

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
   ticks the finished ones, and shows "Continue: Chapter n, part p" when a place is saved. */
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;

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
    busy = false;
    document.querySelectorAll('.sheet').forEach((n) => n.remove());
    const leaf = document.querySelector('.leaf');
    if (leaf) leaf.classList.remove('out');
    document.body.style.perspective = '';
    showPlace();
  });

  window.bookTurn = turn;

  /* ---------- Place-keeping ---------- */
  const AT = 'uym.at', DONE = 'uym.done';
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

  /* Which page is this? A chapter page is chapters/NN-name.html or chapters/closing.html. */
  const last = decodeURIComponent(location.pathname.split('/').pop() || '');
  const m = /^(\d\d-[a-z0-9-]+|closing)(\.html)?$/i.exec(last);
  const file = m ? m[1].toLowerCase() + '.html' : '';
  const isChapter = !!file && !document.body.hasAttribute('data-soon');
  const cur = { p: 0, s: null };

  if (isChapter) {
    const at = get(AT);
    if (!at || at.f !== file) set(AT, { f: file });
    else { cur.p = at.p || 0; cur.s = at.s ?? null; }
  }

  function save() {
    if (!isChapter) return;
    const v = { f: file };
    if (cur.p) v.p = cur.p;
    if (cur.s !== null && cur.s !== undefined) v.s = cur.s;
    set(AT, v);
  }

  const place = {
    ok,
    part(n, total) { cur.p = n | 0; save(); },
    screen(i) { cur.s = i; save(); },
    finish(n, next) {
      if (!isChapter) return;
      const all = get(DONE) || {};
      const list = Array.isArray(all[file]) ? all[file] : [];
      if (!list.includes(n)) list.push(n);
      all[file] = list.sort((a, b) => a - b);
      set(DONE, all);
      if (next !== undefined && next !== null) { cur.p = n + 1; cur.s = next; }
      save();
    },
    resume() {
      const chose = location.hash === '#continue';
      if (chose) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {} }
      const at = get(AT);
      if (!isChapter || !at || at.f !== file || !at.p) return null;
      return { part: at.p, screen: at.s ?? null, chose };
    },
    done() { const all = get(DONE) || {}; return Array.isArray(all[file]) ? all[file].slice() : []; },
  };
  window.Book = Object.assign(window.Book || {}, { place });

  /* ---------- The contents page: parts, ticks and Continue ---------- */
  const TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function showPlace() {
    const lines = [...document.querySelectorAll('.chs li[data-file]')];
    if (!lines.length) return;
    const done = get(DONE) || {};

    /* Each chapter's parts and minutes, with a tick on the finished ones. */
    for (const li of lines) {
      li.querySelector('.pts')?.remove();
      const mins = (li.dataset.parts || '').split(',').map((x) => parseInt(x, 10)).filter((x) => x > 0);
      if (!mins.length) continue;
      const fin = Array.isArray(done[li.dataset.file]) ? done[li.dataset.file] : [];
      const ul = document.createElement('ul');
      ul.className = 'pts';
      ul.setAttribute('aria-label', mins.length + ' parts, ' + mins.reduce((a, b) => a + b, 0) + ' minutes in all');
      ul.innerHTML = mins.map((t, i) => {
        const d = fin.includes(i + 1);
        return `<li${d ? ' class="done"' : ''}>${d ? TICK : ''}Part ${i + 1}, ${t} min${d ? '<span class="sr"> (finished)</span>' : ''}</li>`;
      }).join('');
      const st = li.querySelector('.st');
      if (st) li.insertBefore(ul, st); else li.append(ul);
    }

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
      li = lines.slice(lines.indexOf(li) + 1).find((x) => !x.classList.contains('later') && x.dataset.file !== 'sources.html');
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
    box.hidden = false;
  }
  showPlace();
  addEventListener('hashchange', showPlace);
}
