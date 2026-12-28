'use strict';
// errors.js : the collection of the compiler's errors that somebody has met. A program that works brings its errors into it.
// errors.json has the words, an example for each, and the programs that have them. errors.mjs makes it, and uses the first two functions, too

// Which errors are in a message of the compiler? Their codes. For those that have no code, the first entry of the list whose msg fits
const ERRORS_IN = (text, list) => [...new Set([...text.matchAll(/^error(?:\[(E\d+)\])?: (.*)$/gm)].filter(m => m[1] || !/^(aborting due|could not compile|test failed|\d+ target)/.test(m[2])).map(m => m[1] || list.find(x => x.msg && x.id !== 'syntax' && new RegExp(x.msg).test(m[2]))?.id || 'syntax'))];
// An example as a whole program
const ERRORS_WHOLE = (x, code) => /\bfn main\b/.test(code) ? code : x.top ? code + '\n\nfn main() {}\n' : 'fn main() {\n' + code.replace(/^(?=.)/gm, '    ') + '\n}\n';

const ERRORS = h => {
  const { el, btn, rich, store, clock } = h, BOX = document.querySelector('#errors'), opened = new Set(), by = new Map(); let data = null;
  const ready = fetch('errors.json').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => { data = d; for (const x of d.list) by.set(x.id, x); draw() }).catch(e => { if (e) console.error(e) });
  const entry = id => by.get(id) || { id, fam: 'more', extra: 1, name: 'A rare one', text: 'This page has no words of its own for it.' }, coded = x => /^E\d/.test(x.id);
  const cap = x => el('b', x.label || x.id, 'e-cap'), low = s => /^(`|Rust\b|[A-Z]{2})/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
  // A place: ['fix' or 'run', chapter, number, errors at the start, part of the video]
  const word = kind => kind === 'fix' ? 'program' : 'prediction', place = ([kind, n, i]) => `${word(kind)} ${i} of chapter ${n}`, order = (a, b) => a[1] - b[1] || a[0].localeCompare(b[0]) || a[2] - b[2];
  const link = (text, [kind, n, i]) => { const a = el('a', text); a.href = `#chapter-${n}/${kind}-${i}`; return a };

  // What's in the collection: error -> the places where it was met. It follows from the store: fixed (programs that work), guess (predictions)
  // and met (program -> errors that somebody caused in it before it worked). trying has these errors as long as the program doesn't work yet
  const got = s => {
    const M = new Map(), add = (kind, k, ids) => { for (const id of new Set(ids)) M.set(id, [...(M.get(id) || []), [kind, ...data[kind][k]]]) };
    for (const k in data.fix) if (s.fixed?.[k]) add('fix', k, [...data.fix[k][2], ...(s.met?.[k] || [])]);
    for (const k in data.run) if (s.guess?.[k]?.say === 'compile') add('run', k, data.run[k][2]);
    for (const L of M.values()) L.sort(order); return M;
  };
  // The programs of the course that have this error at the start, each with its key at the end. The first one belongs to the part of the video that is about it
  const has = id => ['fix', 'run'].flatMap(kind => Object.entries(data[kind]).filter(([, v]) => v[2].includes(id)).map(([k, v]) => [kind, ...v, k])).sort(order);
  // The compiler said this about something that somebody typed
  const seen = (k, text) => ready.then(() => {
    if (!data) return; const s = store.get(), T = s.trying || {}, old = [...(data.fix[k]?.[2] || []), ...(s.met?.[k] || []), ...(T[k] || [])], L = ERRORS_IN(text, data.list).filter(id => !old.includes(id));
    if (L.length) store.set({ trying: { ...T, [k]: [...(T[k] || []), ...L] } });
  });

  // ---------- one error: what it means, what helps, and an example. L: where it was met
  const body = (x, L) => {
    const b = el('div', null, 'e-body'), t = el('div', null, 'e-text'), acts = el('div', null, 'qgo');
    t.append(rich(el('p'), x.means || x.text)); if (x.helps) t.append(el('p', 'What helps', 'tag'), rich(el('p'), x.helps));
    if (L) {
      const p = el('p', null, 'e-in');
      if (L.length === 1) p.append('You’ve met it in ', link(place(L[0]), L[0]), '.');
      else { p.append(`You’ve met it in ${L.length} programs.`); for (const n of new Set(L.map(a => a[1]))) L.filter(a => a[1] === n).forEach((a, i) => p.append(i ? ', ' : ` Chapter ${n}: `, link(`${word(a[0])} ${a[2]}`, a))), p.append('.') }
      t.append(p);
    }
    const at = has(x.id)[0], c = at && h.chapters().find(c => c.n === at[1]); if (c) acts.append(btn(`Watch chapter ${c.n}, ${clock(c.marks[at[4]][0])}`, '', e => h.part(c, at[4], e.currentTarget, 'your errors')));
    acts.append(h.explain.link(() => h.explain.error(x, x.bad && ERRORS_WHOLE(x, x.bad))));
    if (coded(x)) { const a = el('a', 'Rust’s page about it', 'e-more'); a.href = `https://doc.rust-lang.org/error_codes/${x.id}.html`; a.target = '_blank'; a.rel = 'noopener'; acts.append(a) }
    t.append(acts); b.append(t);
    if (x.bad) { const c = el('div', null, 'e-code'), { listing, changed, said } = h.lab(); c.append(said(`error${coded(x) ? `[${x.id}]` : ''}: ${x.says}`), listing(x.bad, new Set(x.lines)), el('p', 'This works:', 'tag'), listing(x.good, changed(x.bad, x.good), 'new')); b.append(c) }
    return b;
  };

  // ---------- the collection, below the chapter
  const core = () => data.list.filter(x => !x.extra);
  const draw = () => {
    if (!data) return; const M = got(store.get()), C = core(), have = C.filter(x => M.has(x.id)).length, own = [...M.keys()].filter(id => entry(id).extra).length, box = el('div', null, 'e-all');
    BOX.querySelector('.sum').textContent = `${have} of ${C.length}${own ? `, and ${own} more from your own tries` : ''}`;
    BOX.querySelector('.lead').textContent = have === C.length ? 'All of the errors that the programs of this course have are in here now.' : `${have + own ? '' : 'It’s still empty. '}When you fix a program, its error comes in here, with what it means in plain words and a small example. ${have + own ? 'An empty key is an error that you haven’t met yet, and its number is the chapter where it waits.' : ''}`.trim();
    for (const [fam, name] of data.fams) {
      const mine = [...M.keys()].map(entry).filter(x => x.fam === fam).sort((a, b) => !!a.extra - !!b.extra || data.list.indexOf(a) - data.list.indexOf(b)), wait = C.filter(x => x.fam === fam && !M.has(x.id)); if (!mine.length && !wait.length) continue;
      const f = el('section', null, 'e-fam' + (mine.length ? ' e-full' : '')), list = el('div', null, 'e-list'), keys = el('div', null, 'e-wait'); f.append(el('h4', name));
      for (const x of mine) {
        const d = el('details', null, 'e-card'), s = el('summary'), L = M.get(x.id), fill = () => { if (d.children.length < 2) d.append(body(x, L)) }; d.dataset.id = x.id; s.append(cap(x), rich(el('span'), x.name)); if (L.length > 1) { const i = el('i', `${L.length}×`); i.title = `You’ve met it in ${L.length} programs`; s.append(i) } d.append(s);
        if (opened.has(x.id)) { d.open = true; fill() } d.addEventListener('toggle', () => { if (d.open) { opened.add(x.id); fill() } else opened.delete(x.id) }); list.append(d);
      }
      for (const x of wait) { // the first program that has it. A prediction that was wrong already comes last
        const P = has(x.id), at = P.find(a => a[0] === 'fix' || !store.get().guess?.[a[5]]) || P[0], a = link(at[1], at);
        a.title = `It waits in ${place(at)}`; a.setAttribute('aria-label', `An error that you haven’t met yet, in ${place(at)}`); keys.append(a);
      }
      if (mine.length) f.append(list); if (wait.length) f.append(keys); box.append(f);
    }
    // while there's nothing in it, the empty keys stay folded up
    if (have + own) BOX.querySelector('.box').replaceChildren(box); else { const d = el('details', null, 'e-none'); d.open = !!BOX.querySelector('.e-none')?.open; d.append(el('summary', `The ${C.length} errors that wait for you`), el('p', 'Each key is an error, and its number is the chapter where it waits.'), box); BOX.querySelector('.box').replaceChildren(d) }
    const key = document.querySelector('nav .er b'), bar = el('i'); if (key) { bar.style.setProperty('--p', have / C.length); key.replaceChildren(String(have), el('small', ` of ${C.length}`)); let L = key.parentNode.querySelector('.bars'); if (!L) key.parentNode.append(L = el('span', null, 'bars')); L.replaceChildren(bar) }
    BOX.hidden = false;
  };
  // the collection comes into view, with one error open. The way back leads to where somebody was before
  const show = id => {
    if (id) { opened.add(id); draw(); if (location.hash !== '#errors') try { history.pushState(null, '', '#errors') } catch { } }
    const e = id && BOX.querySelector(`[data-id="${id}"]`) || BOX; e.scrollIntoView({ block: 'start', behavior: h.calm() ? 'auto' : 'smooth' }); if (id) e.querySelector('summary')?.focus({ preventScroll: true });
  };

  // ---------- what the exercises show
  // A program works, or a prediction was right. act writes that into the store. What does it bring into the collection? full: does it complete the collection?
  const gain = (kind, k, act) => {
    const was = store.get(), box = el('div', null, 'e-new'), T = { ...was.trying }, mine = kind === 'fix' && T[k]; box.hidden = true; act();
    if (mine) { delete T[k]; store.set({ trying: T, met: { ...was.met, [k]: [...new Set([...(was.met?.[k] || []), ...mine])] } }) } const now = store.get();
    box.full = ready.then(() => {
      if (!data) return false; const a = got(was), b = got(now), fresh = [...b.keys()].filter(id => !a.has(id)).map(entry), again = [...b.keys()].filter(id => a.has(id) && b.get(id).length > a.get(id).length).map(entry); if (!fresh.length && !again.length) return false; draw();
      if (fresh.length) box.append(el('p', 'New in your collection', 'tag'));
      for (const x of fresh) { const r = el('p'); r.append(cap(x), rich(el('span'), x.name), btn('Look at it', '', () => show(x.id))); box.append(r) }
      for (const x of again) { const r = el('p', null, 'e-again'); r.append(cap(x), rich(el('span'), `${x.name}. You’ve met it in ${b.get(x.id).length} programs now.`)); box.append(r) }
      box.hidden = false; const C = core(); if (!fresh.some(x => !x.extra) || !C.every(x => b.has(x.id))) return false;
      setTimeout(() => { const r = box.getBoundingClientRect(); h.win(r.left + r.width / 2, Math.min(r.top + r.height / 2, innerHeight), `All ${C.length} errors!`, 'Your collection is complete.') }, 900); return true;
    });
    return box;
  };
  // An error comes up that somebody has met before, in another program
  const known = (text, k) => {
    const box = el('div', null, 'e-new e-old'); box.hidden = true;
    ready.then(() => {
      if (!data) return; const M = got(store.get()), n = data.fix[k];
      for (const id of ERRORS_IN(text, data.list).slice(0, 3)) {
        const L = (M.get(id) || []).filter(p => !n || p[0] !== 'fix' || p[1] !== n[0] || p[2] !== n[1]); if (!L.length) continue;
        const x = entry(id), r = el('p'), more = body(x), b = btn('Remind me', '', () => { more.hidden = !more.hidden; b.setAttribute('aria-expanded', String(!more.hidden)) }); more.hidden = true; b.setAttribute('aria-expanded', 'false');
        r.append(cap(x), rich(el('span'), `You know this one from ${place(L.at(-1))}: ${low(x.name)}.`), b); box.append(r, more); box.hidden = false;
      }
    });
    return box;
  };
  return { seen, gain, known, show, ready, paint: draw };
};
