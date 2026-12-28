'use strict';
// way.js : how far somebody is, shown on the key of each chapter and in the bar above the exercises, and what comes next. The page calls WAY with its helpers.
// In the store, seen holds: chapter -> the parts of its video that were played, one bit for each. The rest follows from quiz, guess and fixed
const WAY = h => {
  const { el, btn, store, calm, video } = h, $ = s => document.querySelector(s), bar = $('#here'), path = $('#path'), after = $('#after'), back = $('#back');
  const KINDS = ['video', 'quiz', 'run', 'fix'], AT = { video: '.screen', quiz: '#quiz', run: '#run', fix: '#fix' };
  let seen = {}, whole = null;
  const bits = n => { let k = 0; for (; n; n &= n - 1) k++; return k };
  // kind -> [how many are done, how many there are]. A prediction counts, right or wrong
  const far = (c, s = store.get()) => {
    const has = (o, L = []) => [L.filter(k => o?.[k]).length, L.length];
    return { video: [bits(seen[c.n] || 0), c.marks.length], quiz: [c.quiz.filter(h.solved).length, c.quiz.length], run: has(s.guess, c.lab?.run), fix: has(s.fixed, c.lab?.fix) };
  };
  const full = ([a, b]) => a >= b, done = f => KINDS.every(k => full(f[k]));
  const few = (n, one, more) => `${n} ${n > 1 ? more : one}`;
  const light = ([a, b]) => b ? a / b : 0;

  // ---------- the lights
  const paint = () => {
    const D = h.chapters(), s = store.get(), now = h.cur(), was = whole; whole = new Set();
    for (const c of D) {
      const a = $(`nav a[data-n="${c.n}"]`), f = far(c, s); if (!a) continue;
      let L = a.querySelector('.bars'); if (!L) { L = el('span', null, 'bars'); L.append(...KINDS.map(() => el('i'))); a.append(L) }
      KINDS.forEach((k, i) => L.children[i].style.setProperty('--p', light(f[k])));
      a.title = `${c.title}, ${Math.round(c.dur / 60)} minutes. ` + (KINDS.some(k => f[k][0]) ? `Done so far: ${f.video.join(' of ')} parts of the video, ${f.quiz.join(' of ')} questions, ${f.run.join(' of ')} predictions, ${f.fix.join(' of ')} repairs.` : `${few(f.quiz[1], 'question', 'questions')}, ${few(f.run[1], 'program', 'programs')} to predict, ${f.fix[1]} to fix.`);
      if (done(f)) whole.add(c.n); const v = a.querySelector('svg');
      if (done(f) && !v) { const g = h.sign('ok'); g.setAttribute('aria-label', 'Complete'); a.append(g); if (was && !calm()) g.animate([{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1.5)' }, { transform: 'none' }], 600) } else if (!done(f)) v?.remove();
    }
    if (!now) return; const f = far(now, s);
    for (const a of path.children) {
      const k = a.dataset.to, [x, n] = f[k]; a.style.setProperty('--p', light(f[k])); a.classList.toggle('full', n > 0 && full(f[k]));
      const unit = k === 'quiz' ? 'question' : 'program', fresh = [n, el('i', ` ${unit}${n > 1 ? 's' : ''}`)]; // a very small phone leaves the unit out
      a.querySelector('small').replaceChildren(...full(f[k]) ? ['Done'] : x ? [`${x} of ${n}`] : k === 'video' ? [`${Math.round(now.dur / 60)} min`] : fresh);
    }
    document.querySelectorAll('#marks button').forEach((b, i) => b.classList.toggle('seen', !!(seen[now.n] >> i & 1)));
  };
  // a part of the video was played past its middle
  const saw = (c, i) => { const n = seen[c.n] || 0; if (n >> i & 1) return; seen = { ...store.get().seen, [c.n]: n | 1 << i }; store.set({ seen }) };
  // somebody who watched before this was kept: what lies before the place where they stopped counts
  const start = () => {
    const s = store.get(); if (s.seen) seen = s.seen; else {
      for (const c of h.chapters()) { const t = s.at?.[c.n]; if (t) { let n = 0; c.marks.forEach((m, i) => { if ((c.marks[i + 1]?.[0] ?? c.dur - 15) <= t) n |= 1 << i }); if (n) seen[c.n] = n } }
      store.set({ seen });
    }
    paint();
  };

  const load = () => { seen = store.get().seen || {}; paint() }; // something came in from another device

  // ---------- the bar at the top. lid: how much of the page it covers
  const lid = () => bar.offsetHeight + parseFloat(getComputedStyle(bar).top || 0);
  const glide = e => e.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' });
  const look = () => {
    const t = parseFloat(getComputedStyle(bar).top || 0); bar.classList.toggle('stuck', scrollY > 0 && bar.getBoundingClientRect().top <= t + .5);
    const line = innerHeight * .42; let at = 'video'; for (const k of KINDS.slice(1)) { const e = $(AT[k]); if (!e.hidden && e.getBoundingClientRect().top < line) at = k }
    for (const a of path.children) if (a.dataset.to === at) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    if (trip && gone()) video.paused ? end() : offer();
  };
  let due = 0; const soon = () => { due ||= requestAnimationFrame(() => { due = 0; look() }) }; addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
  new ResizeObserver(() => { document.documentElement.style.setProperty('--lid', lid() + 'px'); soon() }).observe(bar);
  // to one of the four. The programs come a moment after the chapter. The voice doesn't go on while somebody works on something else
  const to = async (k, focus) => {
    if (k !== 'video') { h.hush(); end() }
    if (k === 'run' || k === 'fix') await h.parts(); const e = $(AT[k]); if (e.hidden) return; await h.leave(); glide(e);
    if (focus) e.querySelector('.ask,.big')?.focus({ preventScroll: true });
  };
  for (const a of path.children) a.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); to(a.dataset.to, true) };

  // ---------- what comes next: the first thing in the chapter that isn't done, or else the next chapter. from: what somebody has just finished
  const words = (k, [a, b]) => k === 'quiz' ? a ? `Go on with the quiz` : `Quiz: ${few(b, 'question', 'questions')}` : k === 'run' ? a ? 'Go on with the predictions' : `Predict what ${b > 1 ? `${b} programs do` : 'a program does'}` : a ? 'Go on with the repairs' : `Fix ${few(b, 'program', 'programs')}`;
  const on = from => {
    const c = h.cur(), f = far(c), i = KINDS.indexOf(from), k = [...KINDS.slice(i + 1), ...KINDS.slice(1, Math.max(i, 1))].find(k => f[k][1] && !full(f[k])), D = h.chapters(), next = D[D.indexOf(c) + 1];
    return k ? btn(words(k, f[k]), 'go on', () => to(k, true)) : next ? btn(`Next: ${next.short}`, 'go on', h.next) : null;
  };
  // the end of a video, or of the one part that somebody wanted to see
  const over = yes => {
    if (after.hidden === !yes) return; after.hidden = !yes; if (!yes) { after.replaceChildren(); return h.place() }
    const c = h.cur(), D = h.chapters(), next = D[D.indexOf(c) + 1], one = trip && !trip.free, go = trip ? label(btn('', 'go', home)) : on('video'), again = btn('Watch it again', '', () => h.go(one ? trip.a : 0));
    after.replaceChildren(...[again, go, one ? trip.b < c.dur - 1 && btn('Go on watching', 'on', () => video.play().catch(() => { })) : next && go && !go.textContent.startsWith('Next') && btn(`Next: ${next.short}`, 'on', h.next)].filter(Boolean)); h.place();
  };

  // ---------- "Watch this part": the video stops where the part ends, and leads back to the key that asked for it. Then the video stands where it stood before, too.
  // trip: that key, y: where it was on the screen, box, word: what it belongs to, from: [the chapter, the moment, was it ever started] before, c, a, b: the part, near: its end is close,
  // free: the video went on past the end, so from here on it's watched like any other time
  let trip = null; const BOX = { quiz: 'the quiz', run: 'the programs', fix: 'the programs', review: 'the review', errors: 'your errors' };
  const gone = () => !trip.key.isConnected; // somebody went back without the key, and there's another question now
  const label = b => { const w = gone() ? BOX[trip.box.id] : trip.word; b.replaceChildren(el('span', 'Back to '), el('b', w)); b.setAttribute('aria-label', `Back to ${w}`); b.dataset.home = ''; return b };
  const offer = () => { back.hidden = !trip; if (trip) label(back) };
  const part = (c, i, key, word) => {
    const from = trip && !trip.free ? trip.from : [h.cur(), h.time(), after.closest('[data-begun]')];
    trip = { key, box: key.closest('section'), word, from, c, y: key.getBoundingClientRect().top, a: c.marks[i][0] + .05, b: (c.marks[i + 1]?.[0] ?? c.dur) - .5 }; over(false); h.at(c, trip.a); offer();
  };
  // the clock of the video. Half a second before the next part, the voice is silent and the picture is still whole
  const pass = t => {
    if (!trip || trip.free || video.paused) return; if (t < trip.b) return trip.near = !video.seeking && t > trip.b - 3;
    if (!trip.near || t > trip.b + 2) return trip.free = true;
    trip.near = false; video.pause(); const r = after.parentNode.getBoundingClientRect(); if (gone() && (r.bottom < lid() || r.top > innerHeight)) return end();
    if (t > trip.b + .3) video.currentTime = trip.b; over(true);
    const f = document.activeElement; if (!f || f === document.body || f === trip.key || f.closest('#player')) after.querySelector('.go').focus({ preventScroll: true });
  };
  // the way there is over
  const end = () => { const T = trip; trip = null; if (!T) return; offer(); over(false); if (!T.free && video.paused && h.cur() === T.from[0]) { if (!T.from[2]) after.closest('[data-begun]')?.removeAttribute('data-begun'); h.go(Math.min(T.from[1], T.c.dur - .2), false) } };
  const home = async () => {
    const T = trip, [c, t] = T.from; h.hush(); await h.leave(); end();
    if (!T.free && h.cur() !== c) { location.hash = `chapter-${c.n}`; h.show(c.n, t); await h.parts() }
    if (!T.key.isConnected) return glide(T.box);
    scrollBy({ top: T.key.getBoundingClientRect().top - T.y, behavior: calm() ? 'auto' : 'smooth' }); (T.key.closest('.qgo')?.querySelector('.go') || T.key).focus({ preventScroll: true });
  };
  back.onclick = home;
  // the key itself. On a phone, it doesn't name the time
  const key = (c, i, word) => { const b = btn('Watch this part', '', () => part(c, i, b, word)); b.append(el('span', `, ${h.clock(c.marks[i][0])}`)); b.dataset.part = ''; return b };
  after.onclick = after.ondblclick = after.onpointerdown = e => e.stopPropagation();
  // the end of a chapter: the way to its neighbours
  const turn = c => {
    const D = h.chapters(), i = D.indexOf(c), key = (d, word, cls) => { const a = el('a', null, cls), b = el('b', d.n); a.href = `#chapter-${d.n}`; a.append(b, el('small', word), el('span', d.title)); a.onclick = () => scrollTo({ top: 0 }); return a };
    $('#turn').replaceChildren(...[D[i - 1] && key(D[i - 1], 'Previous chapter', ''), D[i + 1] && key(D[i + 1], 'Next chapter', 'to')].filter(Boolean));
  };
  const show = c => { if (trip && trip.c !== c) { trip = null; offer() } $('#here>b').textContent = c.n; over(false); turn(c); paint(); soon() };
  return { start, load, show, paint, saw, on, to, lid, soon, part, key, pass, over, away: () => !!trip && !trip.free, moved: () => { if (!trip || Math.abs(video.currentTime - trip.b) > .01) over(false) } };
};
