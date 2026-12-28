'use strict';
// Questions that you've got right in a quiz come back after some days, a few at a time, above the video. The page calls REVIEW with its helpers.
// In the store, review holds: question -> [the day when it's due, how often it was right in a row, the version that was asked last (0: the first one, 1: the second one, null: it didn't come up yet), when that was].
// today holds what this day brings: {day, list: the questions, got: question -> 1 or 0, off: not today}. A miss in here never changes the quiz
const REVIEW_STEPS = [2, 7, 21, 60, 180]; // days until it comes back
const REVIEW = h => {
  const { el, btn, rich, paint, sign, store, calm } = h, box = document.querySelector('#review');
  const STEPS = REVIEW_STEPS, MANY = 5; // how many questions a day
  const day = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); // the day on the clock of the reader
  const all = () => h.chapters().flatMap(c => c.quiz.map(q => [c, q])), find = k => all().find(([, q]) => q.k === k);
  let R = {}, T = {}, open = false;
  const keep = () => store.set({ review: R, today: T });
  // each question that's solved gets a day. Starting a quiz over takes its questions out again
  const plan = () => {
    const was = JSON.stringify(R), next = {};
    for (const [, q] of all()) if (h.solved(q)) next[q.k] = R[q.k] || [day() + STEPS[0], 0, null, Date.now()];
    R = next; if (JSON.stringify(R) !== was) keep();
  };
  // what's due, at most two from the same chapter if there's enough. The ones that were missed before come first. early: whatever comes next, due or not
  const pick = early => {
    const t = day(), mix = k => parseInt(k, 16) * (t % 89 + 7) % 9973, L = all().filter(([, q]) => R[q.k] && (early || R[q.k][0] <= t)), out = [], per = {};
    L.sort(([, a], [, b]) => (early ? R[a.k][0] - R[b.k][0] : 0) || !!h.missed(b) - !!h.missed(a) || (early ? 0 : R[a.k][0] - R[b.k][0]) || mix(a.k) - mix(b.k));
    for (const most of [2, MANY]) for (const [c, q] of L) if (out.length < MANY && !out.includes(q.k) && (per[c.n] || 0) < most) { out.push(q.k); per[c.n] = (per[c.n] || 0) + 1 }
    return out;
  };
  const left = () => (T.list || []).filter(k => T.got[k] == null && find(k) && R[k]);
  const names = L => { const n = [...new Set(L.map(k => find(k)[0].n))].sort((a, b) => a - b).map(String), z = n.pop(); return n.length ? `chapters ${n.join(', ')} and ${z}` : `chapter ${z}` };
  const when = d => d === 1 ? 'tomorrow' : `in ${d} days`;

  const show = () => {
    if (T.day !== day()) { T = { day: day(), list: pick(), got: {} }; keep() }
    const L = left(); if (open) return; box.className = 'strip'; box.hidden = !L.length || !!T.off; if (box.hidden) return box.replaceChildren();
    const p = el('p'); p.append(el('b', 'Review'), ` ${L.length} question${L.length > 1 ? 's' : ''} from ${names(L)}, so that you don’t forget them`);
    const g = el('div', null, 'qgo'); g.append(btn('Start', 'go', () => ask(true)), btn('Not today', '', () => { T.off = true; keep(); show() }));
    box.replaceChildren(p, g);
  };
  const head = (now, right) => {
    const top = el('div', null, 'qtop'), K = el('ol', null, 'keys');
    T.list.forEach((k, i) => { const li = el('li'), e = el('span', i + 1, T.got[k] == null ? '' : T.got[k] ? 'ok' : 'no'); if (k === now) e.setAttribute('aria-current', 'true'); if (T.got[k] != null) e.append(sign(T.got[k] ? 'ok' : 'no')); li.append(e); K.append(li) });
    const t = el('h3', 'Review'); t.prepend(h.icon('again')); top.append(t, K, el('p', right, 'sum')); return top;
  };
  const close = () => { open = false; show() };
  function ask(focus) {
    open = true; T.off = false; const k = left()[0]; if (!k) return done(focus);
    const [c, q] = find(k), r = R[k], second = q.alt && (r[2] == null ? h.first(q) : r[2] === 0), z = second ? q.alt : q; // the version that wasn't asked last time
    const O = z.opts.map((_, j) => j).sort(() => Math.random() - .5), box1 = el('div', null, 'qbody'), a = el('div'), b = el('div'), opts = el('div', null, 'opts'), say = el('div'), p = rich(el('p', null, 'ask'), z.ask), from = el('p', null, 'from');
    p.tabIndex = -1; say.setAttribute('role', 'status'); from.append(el('span', `Chapter ${c.n}, ${c.title}`)); if (q.hard) from.append(el('b', 'Very advanced', 'hard'));
    a.append(from, p); if (z.code) a.append(paint(z.code));
    let shut = false; const B = O.map((j, at) => {
      const e = btn(null, '', () => {
        if (shut) return; shut = true; const ok = j === z.right, step = ok ? r[1] + 1 : 0, days = ok ? STEPS[Math.min(step, STEPS.length - 1)] : 1;
        R[k] = [day() + days, step, second ? 1 : 0, Date.now()]; T.got[k] = ok ? 1 : 0; keep(); box.firstChild.replaceWith(head(k, count()));
        B.forEach((x, n) => { const v = O[n], s = v === z.right ? 'ok' : v === j ? 'no' : ''; x.className = s || 'rest'; x.tabIndex = -1; x.setAttribute('aria-disabled', 'true'); if (s) x.firstChild.replaceChildren(sign(s)) });
        const w = el('div', null, 'why'), g = el('div', null, 'qgo'), more = left().length;
        w.append(el('b', ok ? 'That’s right.' : 'Not quite.'), rich(el('p'), z.why), el('p', `It comes back ${when(days)}.`, 'back')); say.append(w);
        g.append(h.watch(c, q.at, 'the review'), h.explain.link(() => h.explain.quiz(z, O, j)), btn(more ? 'Next question' : 'Finish', 'go', () => ask(true))); b.append(g); setTimeout(() => { if (b.isConnected) h.follow(b, B.find(x => x.className !== 'rest')) }, 60);
      });
      e.append(el('i', 'ABCD'[at]), rich(el('span'), z.opts[j])); return e;
    });
    opts.append(...B); b.append(opts, say); box1.append(a, b); box.className = 'open'; box.hidden = false; box.replaceChildren(head(k, count()), box1); if (focus) see(p);
  }
  const count = () => { const n = T.list.filter(k => T.got[k] != null).length, r = T.list.filter(k => T.got[k]).length; return n ? `${r} of ${n} right so far` : 'This doesn’t change your quizzes' };
  const see = e => setTimeout(() => { e.focus({ preventScroll: true }); if (box.getBoundingClientRect().top < h.lid()) box.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }) });
  function done(focus) {
    const n = T.list.length, r = T.list.filter(k => T.got[k]).length, e = el('div', null, 'end'), g = el('div', null, 'qgo'), p = el('p', !n ? 'There’s nothing to review yet.' : r === n ? n > 1 ? `All ${n} right.` : 'That’s right.' : `${r} of ${n} right.`, 'ask');
    p.tabIndex = -1; g.append(btn('Close', 'go', close));
    e.append(p, el('p', !n ? 'Answer a few questions in a quiz first. They come back here some days later.' : r === n ? n > 1 ? 'You’ll see them again, but later each time.' : 'You’ll see it again, but later each time.' : !r ? n > 1 ? 'They all come back tomorrow.' : 'It comes back tomorrow.' : `${n - r > 1 ? 'The ones that you missed come' : 'The one that you missed comes'} back tomorrow, and the others later.`), g);
    box.className = 'open'; box.hidden = false; box.replaceChildren(...(n ? [head(null, '')] : []), e); if (focus) see(p);
  }
  // a review right now, whatever the calendar says
  const early = () => { if (open) return; if (!left().length) { T = { day: day(), list: pick(true), got: {} }; keep() } ask(true) };
  const start = () => { const s = store.get(); R = s.review || {}; T = s.today || {}; plan(); show() };
  // something came in from another device. As long as nothing was answered today, the day starts with the questions that are due now
  const load = () => {
    const s = store.get(); R = s.review || {}; T = s.today || {}; plan();
    if (!open && T.day === day() && !Object.keys(T.got || {}).length) { const L = pick(); if (L.join() !== T.list.join()) { T = { ...T, list: L }; keep() } }
    if (open && !T.list) T = { day: day(), list: [], got: {} }; show();
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !open && h.chapters().length) show() });
  return { start, plan, early, load };
};
