'use strict';
// find.js : the search over everything that the voice says, in all videos. The page calls FIND with its helpers.

// The words of a question, as a test for a sentence. A word also finds longer ones that begin with it, but nothing inside a word: "rc" finds Rc and RcBox, not "search"
const FIND_WORDS = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').split(/\s+/).filter(Boolean).map(w => (/^[\p{L}\p{N}]/u.test(w) ? '(^|[^\\p{L}\\p{N}])(' : '()(') + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + ')');
// chapters -> [{c, parts: [{i, line, more}], n}], the best ones first. line: the first sentence that has the words. more: how many others are in that part
const FIND_IN = (chapters, words) => {
  const R = words.map(w => new RegExp(w, 'iu')), flat = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'), has = s => { const t = flat(s); return R.map(r => r.test(t)) }, out = [];
  if (!R.length) return out;
  for (const c of chapters) {
    const P = c.marks.map(([, name], i) => ({ i, name: has(i ? name : c.title), all: R.map(() => false), hits: [], some: null }));
    for (const l of c.lines) { const p = P[l[3]], x = has(l[2]); x.forEach((y, k) => { if (y) p.all[k] = true }); if (x.some(Boolean)) { p.some ||= l; if (x.every((y, k) => y || p.name[k])) p.hits.push(l) } }
    const parts = P.filter(p => p.hits.length || p.name.every(Boolean) || p.all.every((y, k) => y || p.name[k])).map(p => { const named = p.name.filter(Boolean).length / R.length; return { i: p.i, line: p.hits[0] || p.some, more: Math.max(0, p.hits.length - 1), score: named * 6 + Math.min(p.hits.length, 6) + (p.hits.length ? 2 : 0) } });
    if (!parts.length) continue; parts.sort((a, b) => b.score - a.score || a.i - b.i);
    out.push({ c, parts, n: parts.reduce((n, p) => n + 1 + p.more, 0), score: parts.reduce((n, p) => n + p.score, 0) + (has(c.title).every(Boolean) ? 30 : 0) });
  }
  return out.sort((a, b) => b.score - a.score || a.c.n - b.c.n);
};

const FIND = h => {
  const { el, btn, clock } = h, box = el('dialog'), form = el('form'), input = el('input'), list = el('div'), sum = el('p', null, 'said-in'), TRY = ['ownership', 'borrow', 'lifetime', 'match', 'trait object', 'closure', 'Rc', 'unwrap', 'Mutex', 'await', 'cargo test', 'macro'];
  box.id = 'hits'; box.setAttribute('aria-label', 'Search all videos'); input.type = 'search'; input.placeholder = 'A word that the voice says'; input.setAttribute('aria-label', 'Search all videos'); input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.enterKeyHint = 'search'; sum.setAttribute('role', 'status');
  form.append(document.querySelector('#look svg').cloneNode(true), input, btn('Close', '', () => box.close())); box.append(form, list); document.body.append(box);
  // the sentence, with the words marked
  const marked = (e, s, words) => {
    const t = s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'), M = []; for (const w of words) for (const m of t.matchAll(new RegExp(w, 'giu'))) M.push([m.index + m[1].length, m.index + m[0].length]);
    M.sort((a, b) => a[0] - b[0] || b[1] - a[1]); let at = 0; for (const [a, b] of M) { if (a < at) continue; e.append(s.slice(at, a), el('mark', s.slice(a, b))); at = b } e.append(s.slice(at)); return e;
  };
  const go = (c, t) => { box.close(); h.at(c, t) };
  const draw = () => {
    const words = FIND_WORDS(input.value), long = input.value.trim().length > 1; list.scrollTop = 0;
    if (!long) { const t = el('div', null, 'try'); t.append(...TRY.map(w => btn(w, '', () => { input.value = w; draw(); input.focus() }))); sum.textContent = 'Everything that’s said in the videos, sentence by sentence. For example:'; return list.replaceChildren(sum, t) }
    const L = FIND_IN(h.chapters(), words), n = L.reduce((n, x) => n + x.n, 0);
    sum.textContent = n ? `${n} place${n > 1 ? 's' : ''} in ${L.length > 1 ? `${L.length} videos` : 'one video'}` : words.length > 1 ? 'No part of any video has all of these words.' : 'The voice never says this word.';
    list.replaceChildren(sum, ...L.map(({ c, parts }) => {
      const s = el('section'), t = el('h4'), o = el('ol'), row = p => {
        const li = el('li'), b = btn(null, '', () => go(c, p.line && p.line !== c.lines.find(l => l[3] === p.i) ? p.line[0] : c.marks[p.i][0] + .05)), name = el('strong'); marked(name, p.i ? c.marks[p.i][1] : 'Start', words);
        b.append(el('time', clock(p.line ? p.line[0] : c.marks[p.i][0])), name); if (p.line) { const q = marked(el('span'), p.line[2], words); if (p.more) q.append(' ', el('small', `+ ${p.more} more`)); b.append(q) } li.append(b); return li };
      t.append(el('b', c.n), c.title); o.append(...parts.slice(0, 3).map(row)); s.append(t, o); const rest = parts.slice(3);
      if (rest.length) s.append(btn(`${rest.length} more part${rest.length > 1 ? 's' : ''} of this video`, 'rest-of', e => { const li = rest.map(row); o.append(...li); e.currentTarget.remove(); li[0].firstChild.focus() })); return s;
    }));
  };
  form.onsubmit = e => { e.preventDefault(); if (matchMedia('(pointer:coarse)').matches) input.blur(); else list.querySelector('li button')?.click() }; // Enter opens the first one. On a phone, this key only puts the keyboard away, which covers what was found
  input.oninput = draw;
  box.onkeydown = e => { // Escape closes it at once, where a browser would only empty the field. The arrow keys go through what was found
    if (e.key === 'Escape') { e.preventDefault(); return box.close() } const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const B = [input, ...list.querySelectorAll('button')], i = B.indexOf(document.activeElement); B[Math.max(0, Math.min(B.length - 1, i + d))].focus();
  };
  box.onclick = e => { if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close() } }; // beside it
  const open = () => { if (box.open || !h.chapters().length) return; draw(); if (box.showModal) box.showModal(); else box.setAttribute('open', ''); input.focus(); input.select() };
  document.querySelector('#look').onclick = open;
  return { open, isOpen: () => box.open };
};
