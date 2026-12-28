'use strict';
// sync.js : one progress on every device. What two devices know is put together, and nothing that was done on one of them gets lost.
// The page in Claude keeps it with the account of whoever reads the page. The public page has no accounts: there, a QR code or a link takes it along.
// The functions in capital letters need no page, and sync.mjs tests them

// What the browser keeps for the page. Where it doesn't let a page keep anything, the page remembers it for as long as it's open
const KEPT = {
  here: {},
  get: k => { try { return JSON.parse(KEPT.here[k] ?? localStorage.getItem(k)) || {} } catch { return {} } },
  set: (k, o) => { const t = JSON.stringify(o); try { localStorage.setItem(k, t); delete KEPT.here[k] } catch { KEPT.here[k] = t } },
};

// What the page's store knows about the course. The rest in there (wide, cc, speed, vol) belongs to the device.
// told: question -> when it was last answered. since: chapter -> when its quiz was started over. undone: program -> when its prediction was taken back. came: when somebody came to the chapter in last
const SYNC_KEYS = ['quiz', 'told', 'late', 'tries', 'round', 'since', 'fixed', 'guess', 'undone', 'met', 'trying', 'review', 'today', 'seen', 'at', 'when', 'last', 'came'];
const SYNC_OBJ = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
// the same text for the same things, in whatever order they come
const SYNC_TEXT = x => JSON.stringify(x, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
const SYNC_PART = s => Object.fromEntries(SYNC_KEYS.filter(f => typeof s[f] === 'number' || Object.keys(SYNC_OBJ(s[f])).length).map(f => [f, s[f]]));
const SYNC_SAME = (a, b) => SYNC_TEXT(SYNC_PART(a)) === SYNC_TEXT(SYNC_PART(b));
// each version of a question -> the key of the question, its chapter, and the right option
const SYNC_MAP = chapters => new Map(chapters.flatMap(c => c.quiz.flatMap(q => [q, q.alt].filter(Boolean).map(z => [z.k, { k: q.k, n: c.n, right: z.right }]))));
// when a question came up in the review. An older page didn't write that down (the fourth), but it follows from the day when it's due again
const SYNC_ASKED = r => r[3] ?? (r[0] - (r[2] == null ? REVIEW_STEPS[0] : r[1] ? REVIEW_STEPS[Math.min(r[1], REVIEW_STEPS.length - 1)] : 1)) * 864e5;

// Two states of the store become one. It doesn't matter which one comes first, and joining the result with one of them again changes nothing.
// a: this device, b: what came from elsewhere, Q: from SYNC_MAP
const SYNC_JOIN = (a, b, Q) => {
  const out = {}, most = (x, y) => x == null ? y : y == null ? x : Math.max(x, y);
  const each = (f, how) => {
    const A = SYNC_OBJ(a[f]), B = SYNC_OBJ(b[f]), o = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const v = how(A[k] ?? null, B[k] ?? null, k); if (v != null) o[k] = v }
    if (Object.keys(o).length) out[f] = o;
  };
  // Whoever starts a quiz over does that on every device: what was answered before is gone. What was answered later counts, wherever that was
  each('round', most); each('since', most);
  const old = (k, t) => (t || 1) < (out.since?.[Q.get(k)?.n] || 0), later = (x, y, k) => most(x && old(k, x) ? null : x, y && old(k, y) ? null : y);
  each('quiz', (x, y, k) => {
    const q = Q.get(k); if (!q) return y ?? x; // a question that this version of the course doesn't have
    if (x != null && old(k, a.told?.[q.k])) x = null; if (y != null && old(k, b.told?.[q.k])) y = null;
    return x === q.right || y === q.right ? q.right : most(x, y);
  });
  each('told', later); each('late', later); each('tries', (x, y, k) => most(old(k, a.late?.[k]) ? null : x, old(k, b.late?.[k]) ? null : y));
  // the programs. The newer prediction counts, unless it was taken back later
  each('fixed', (x, y) => Math.min(x ?? y, y ?? x)); each('undone', most);
  const newer = (x, y, when) => { if (!x || !y) return x || y; const d = when(x) - when(y) || (SYNC_TEXT(x) < SYNC_TEXT(y) ? -1 : 1); return d > 0 ? x : y };
  each('guess', (x, y, k) => { const on = g => g && (g.at || 1) > (out.undone?.[k] || 0) ? g : null; return newer(on(x), on(y), g => g.at || 1) });
  const both = (x, y) => [...new Set([...x || [], ...y || []])].sort();
  each('met', both); each('trying', (x, y, k) => { const L = both(x, y).filter(id => !out.met?.[k]?.includes(id)); return L.length ? L : null });
  // the review. Two answers at the same time: the one that brings the question back sooner
  each('review', (x, y, k) => { const on = r => r && !old(k, SYNC_ASKED(r)) ? r : null; x = on(x); y = on(y); return x && y && SYNC_ASKED(x) === SYNC_ASKED(y) && x[1] !== y[1] ? x[1] < y[1] ? x : y : newer(x, y, SYNC_ASKED) });
  const T = a.today, U = b.today, many = t => Object.keys(SYNC_OBJ(t.got)).length;
  if (T?.list || U?.list) {
    const t = !U?.list ? T : !T?.list ? U : (T.day - U.day || many(T) - many(U) || (SYNC_TEXT(T.list) < SYNC_TEXT(U.list) ? 1 : -1)) > 0 ? T : U, got = {}, day = [T, U].filter(x => x?.list && x.day === t.day);
    for (const k of t.list) { const L = day.map(x => x.got?.[k]).filter(x => x != null); if (L.length) got[k] = Math.min(...L) }
    out.today = { day: t.day, list: t.list, got, ...(day.some(x => x.off) && { off: true }) };
  }
  // the videos: every part that was played on one of them, and in each chapter the place where somebody was last
  each('seen', (x, y) => x | y);
  const when = (s, n) => s.at?.[n] == null ? -1 : s.when?.[n] || 1, at = {}, whens = {};
  for (const n of new Set([...Object.keys(SYNC_OBJ(a.at)), ...Object.keys(SYNC_OBJ(b.at))])) { const x = when(a, n), y = when(b, n), s = x > y || x === y && a.at[n] >= b.at[n] ? a : b; at[n] = s.at[n]; whens[n] = Math.max(x, y) }
  if (Object.keys(at).length) { out.at = at; out.when = whens }
  const came = s => s.last == null ? -1 : s.came || s.when?.[s.last] || 1, x = came(a), y = came(b);
  if (x > 0 || y > 0) { out.last = x === y ? Math.max(a.last, b.last) : x > y ? a.last : b.last; out.came = Math.max(x, y) }
  return out;
};
// What somebody typed into the programs: program -> [when, the code, or null for a program that was started over]. The newer one counts
const SYNC_CODE = (a, b) => {
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; o[k] = !x ? y : !y ? x : (x[0] - y[0] || ((x[1] ?? '') > (y[1] ?? '') ? 1 : -1)) > 0 ? x : y } return o;
};
// what is done in a state of the store, in numbers
const SYNC_COUNT = (s, chapters) => {
  const has = o => Object.keys(SYNC_OBJ(o)).length, right = z => z && s.quiz?.[z.k] === z.right; let quiz = 0, parts = 0, time = 0;
  for (const c of chapters) { quiz += c.quiz.filter(q => right(q) || right(q.alt)).length; c.marks.forEach((m, i) => { if ((s.seen?.[c.n] || 0) >> i & 1) { parts++; time += (c.marks[i + 1]?.[0] ?? c.dur) - m[0] } }) }
  return { quiz, fixed: has(s.fixed), guess: has(s.guess), parts, time };
};

// ---------- The progress as one large number, for a QR code and a link. Everything takes only the room that it needs: a question, which can be in eight states, takes three bits
const SYNC_WRITE = () => { let n = 0n, m = 1n; return { put: (v, base) => { v = BigInt(v); base = BigInt(base); if (v < 0n || v >= base) throw RangeError(`${v} of ${base}`); n += v * m; m *= base }, end: () => n } };
const SYNC_READ = n => { const big = base => { base = BigInt(base); const v = n % base; n /= base; return v }; return { big, take: base => Number(big(base)) } };
const SYNC_HASH = (s, bits) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ h >>> 15) >>> 0) % 2 ** bits };
const SYNC_CHECK = c => SYNC_HASH(JSON.stringify([c.quiz.map(q => [q.k, q.alt?.k]), c.lab, c.marks.length]), 12); // the content of a chapter: what was packed for another one doesn't fit
// how long ago: in minutes for the first hour, then in hours, and after two and a half days in days
const SYNC_AGE = ms => { const m = Math.max(0, Math.floor(ms / 6e4)); return m < 64 ? m : m < 3904 ? 64 + Math.floor((m - 64) / 60) : 128 + Math.min(127, Math.floor((m - 3904) / 1440)) };
const SYNC_AGO = a => (a < 64 ? a : a < 128 ? 64 + (a - 64) * 60 : 3904 + (a - 128) * 1440) * 6e4;
const SYNC_SUM = text => SYNC_HASH(LAB_LOOSE(text), 10); // of what somebody says that a program prints
const SYNC_SAY = [null, 'prints', 'compile', 'panic', 'passes', 'fails'], SYNC_IDS = ['syntax', 'place', 'format', 'send', 'macro', 'lifetime', 'never', 'nomacro'];
const SYNC_DAY = t => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5), SYNC_ZERO = Date.UTC(2026, 0, 1), SYNC_ROOM = 64; // the day on the clock of the reader

// What somebody typed as a prediction is only in it as a number that follows from the text, which is enough to see if it was right. The code of the programs isn't in it
const SYNC_PACK = (s, chapters, now = Date.now()) => {
  const all = SYNC_WRITE(), min = Math.floor((now - SYNC_ZERO) / 6e4), made = SYNC_ZERO + min * 6e4, age = t => SYNC_AGE(made - (t || 1)), today = SYNC_DAY(made);
  all.put(1, 16); all.put(min, 2 ** 26); all.put(chapters.length, 64);
  for (const c of chapters) {
    const w = SYNC_WRITE(), n = c.n, A = s.quiz || {}, on = (...L) => { const y = L.some(Boolean); w.put(y ? 1 : 0, 2); return y }, L = c.lab || {};
    // the quiz. 0: not answered, 1: right on the first try, 2: right later, 3: right with its second version, 4 to 7: missed so far, once to four times
    const state = q => { const m = s.tries?.[q.k] || 1; return A[q.k] === q.right ? s.late?.[q.k] ? 2 : 1 : q.alt && A[q.alt.k] === q.alt.right ? 3 : A[q.k] == null ? 0 : 3 + (m < 5 ? m : 3 + (m + 1) % 2) }, S = c.quiz.map(state);
    if (on(s.since?.[n], s.round?.[n])) { w.put(age(s.since?.[n]), 256); w.put(Math.min(s.round?.[n] || 1, 3), 4) }
    if (on(...S)) {
      w.put(age(Math.max(...c.quiz.map(q => Math.max(s.told?.[q.k] || 1, s.late?.[q.k] || 1)))), 256); S.forEach(x => w.put(x, 8));
      c.quiz.forEach((q, i) => { if (!S[i] || S[i] > 3) return; const r = s.review?.[q.k]; if (on(r && r[2] != null)) { w.put(Math.min(r[1], 5), 6); w.put(r[2], 2); w.put(Math.min(255, Math.max(0, r[0] - today + SYNC_ROOM)), 256) } });
    }
    if (on(s.seen?.[n])) w.put(s.seen[n] % 2 ** c.marks.length, 2 ** c.marks.length);
    if (on(s.at?.[n])) { w.put(Math.min(4095, Math.round(s.at[n])), 4096); w.put(age(s.when?.[n]), 256) }
    if (on(...(L.fix || []).map(k => s.fixed?.[k]))) for (const k of L.fix) if (on(s.fixed?.[k])) {
      const ids = (s.met?.[k] || []).map(id => /^E\d{4}$/.test(id) ? +id.slice(1) : SYNC_IDS.includes(id) ? 1e4 + SYNC_IDS.indexOf(id) : -1).filter(x => x >= 0).slice(0, 15); if (on(ids.length)) { w.put(ids.length, 16); ids.forEach(x => w.put(x, 10016)) }
    }
    const G = (L.run || []).map(k => s.guess?.[k]); if (on(...G)) {
      w.put(age(Math.max(...G.map(g => g?.at || 1))), 256);
      G.forEach(g => { const say = Math.max(0, SYNC_SAY.indexOf(g?.say ?? null)); w.put(say, 6); if (say === 1) w.put(g.text == null ? g.sum || 0 : SYNC_SUM(g.text), 1024); if (say === 2 || say === 5) w.put(Math.min(255, g.line || 0), 256) });
    }
    const v = w.end(), bits = v ? v.toString(2).length : 0; all.put(v ? 1 : 0, 2); if (v) { all.put(SYNC_CHECK(c), 4096); all.put(bits, 4096); all.put(v, 1n << BigInt(bits)) }
  }
  all.put(chapters.findIndex(c => c.n === s.last) + 1, 64); all.put(age(s.came || s.when?.[s.last]), 256);
  const v = all.end(); return v << 20n | BigInt(SYNC_HASH(v.toString(36), 20)); // with a sign of its own, so that a link which lost its end is found out
};
// the way back: {state, made: when it was packed, other: chapters that were changed since then}. It throws an error for anything else than what SYNC_PACK makes
const SYNC_OPEN = (code, chapters) => {
  const v = code >> 20n, all = SYNC_READ(v); if (!v || code % (1n << 20n) !== BigInt(SYNC_HASH(v.toString(36), 20))) throw Error('damaged'); if (all.take(16) !== 1) throw Error('newer');
  const made = SYNC_ZERO + all.take(2 ** 26) * 6e4, today = SYNC_DAY(made), s = Object.fromEntries(SYNC_KEYS.map(f => [f, {}])), other = [], many = all.take(64);
  for (let j = 0; j < many; j++) {
    if (!all.take(2)) continue; const check = all.take(4096), bits = all.take(4096), sub = all.big(1n << BigInt(bits)), c = chapters[j]; if (!c || SYNC_CHECK(c) !== check) { other.push(c?.n ?? j + 1); continue }
    const r = SYNC_READ(sub), on = () => r.take(2) === 1, ago = () => made - SYNC_AGO(r.take(256)), n = c.n, L = c.lab || {}, wrong = z => z.right ? 0 : 1;
    if (on()) { s.since[n] = ago(); s.round[n] = r.take(4) }
    if (on()) {
      const t = ago(), S = c.quiz.map(() => r.take(8));
      c.quiz.forEach((q, i) => {
        const x = S[i], m = x - 3; if (!x) return; s.told[q.k] = t; if (x > 1) { s.late[q.k] = t - c.quiz.length + i; s.tries[q.k] = Math.max(1, m) }
        if (x < 3) s.quiz[q.k] = q.right; else { s.quiz[q.k] = wrong(q); if (q.alt && (x === 3 || m > 1)) s.quiz[q.alt.k] = x === 3 ? q.alt.right : wrong(q.alt) }
      });
      c.quiz.forEach((q, i) => { if (!S[i] || S[i] > 3) return; if (on()) { const step = r.take(6), which = r.take(2); s.review[q.k] = [r.take(256) - SYNC_ROOM + today, step, which] } else s.review[q.k] = [SYNC_DAY(t) + REVIEW_STEPS[0], 0, null, t] });
    }
    if (on()) s.seen[n] = r.take(2 ** c.marks.length);
    if (on()) { s.at[n] = Math.min(r.take(4096), c.dur); s.when[n] = ago() }
    if (on()) for (const k of L.fix) if (on()) { s.fixed[k] = made; if (on()) s.met[k] = Array.from({ length: r.take(16) }, () => { const x = r.take(10016); return x < 1e4 ? 'E' + String(x).padStart(4, '0') : SYNC_IDS[x - 1e4] }).filter(Boolean).sort() }
    if (on()) { const t = ago(); for (const k of L.run) { const say = r.take(6); if (say) s.guess[k] = { say: SYNC_SAY[say], ...(say === 1 && { sum: r.take(1024) }), ...((say === 2 || say === 5) && (x => x && { line: x })(r.take(256))), at: t } } }
  }
  const last = chapters[all.take(64) - 1], ago = SYNC_AGO(all.take(256)); if (last) { s.last = last.n; s.came = made - ago } else { delete s.last; delete s.came } delete s.today;
  return { state: SYNC_PART(s), made, other };
};
// The number as text. In a QR code, digits take the least room. A link is shorter with letters, and starts with an r to tell them apart
const SYNC_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const SYNC_LINK = v => { let s = ''; for (; v; v >>= 6n) s = SYNC_ABC[Number(v & 63n)] + s; return 'r' + s };
const SYNC_FIND = text => { // a whole address, or only the end of it
  const m = /(?:^|progress=)(r[\w-]{8,20000}|\d{8,20000})\s*$/.exec(text.trim()); if (!m) throw Error('none');
  return m[1][0] !== 'r' ? BigInt(m[1]) : [...m[1].slice(1)].reduce((v, x) => v << 6n | BigInt(SYNC_ABC.indexOf(x)), 0n);
};

// ---------- on the page. The page calls SYNC with its helpers
const SYNC = h => {
  const { el, btn, store } = h, pub = !!document.querySelector('meta[name=playground]'), HOME = pub ? location.origin + location.pathname : 'https://amanagr.github.io/rust-book-videos/', key = document.querySelector('#sync'), light = key.querySelector('i');
  const { get: read, set: write } = KEPT;
  const PLACE = ['at', 'when', 'last', 'came', 'seen'], now = () => SYNC_PART(store.get()), few = (n, one, more) => `${n} ${n === 1 ? one : more}`, list = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] || '';
  let Q = null, early = false; // from SYNC_MAP, as soon as the page has its chapters
  const put = (s, all) => { const was = store.get(); store.put(s); h.renew(was, { all }) };

  // ---------- the page in Claude: two documents that only this person can read, one with the progress and one with the code that they typed
  const CODE = 'rust-book-code', WROTE = 'rust-book-wrote', WHO = 'rust-book-who', ROOM = 2e5; // a document holds 256 KiB
  const codes = () => { const C = read(CODE), T = read(WROTE), o = {}; for (const k of new Set([...Object.keys(C), ...Object.keys(T)])) o[k] = [T[k] || 1, C[k] ?? null]; return o };
  const DOCS = {
    progress: { mine: now, join: (a, b) => SYNC_JOIN(a, b, Q), same: SYNC_SAME, keep: s => put(s), pack: s => s, open: b => b, fit: s => s },
    code: {
      mine: codes, join: SYNC_CODE, same: (a, b) => SYNC_TEXT(a) === SYNC_TEXT(b), pack: code => ({ code }), open: b => SYNC_OBJ(b.code),
      keep: o => { const was = read(CODE), L = Object.entries(o); write(CODE, Object.fromEntries(L.filter(([, x]) => x[1] != null).map(([k, x]) => [k, x[1]]))); write(WROTE, Object.fromEntries(L.map(([k, x]) => [k, x[0]]))); h.renew(store.get(), { codes: new Set(L.filter(([k, x]) => (was[k] ?? null) !== x[1]).map(([k]) => k)) }) },
      fit: o => { let n = JSON.stringify(o).length; if (n < ROOM) return o; o = { ...o }; for (const [k, x] of Object.entries(o).sort(([, x], [, y]) => x[0] - y[0])) { if (n < ROOM) break; n -= JSON.stringify(x).length + k.length + 4; delete o[k] } return o }, // the oldest stay on the device
    },
  };
  const ALL = Object.values(DOCS); let state = pub ? 'public' : 'look', hold = false; // hold: a link was opened, and it can still be undone
  const say = () => {
    if (!pub) state = ALL.find(d => d.stop)?.stop || ALL.find(d => d.mute)?.mute || (ALL.some(d => !d.ready) ? state === 'late' ? 'late' : 'look' : ALL.some(d => d.fails) ? 'late' : ALL.some(d => d.busy || d.timer) ? 'saving' : 'saved');
    light.dataset.is = state; if (box.open && line) tell();
  };
  const soon = (d, ms) => { const due = Date.now() + ms; if (d.timer && d.due <= due) return; clearTimeout(d.timer); d.due = due; d.timer = setTimeout(() => { d.timer = 0; send(d) }, ms) };
  // the person did something: it's written a moment later. While a video plays, its place is written once a minute, and then when it stops or when the page is left
  const wrote = fields => { const L = fields.filter(f => SYNC_KEYS.includes(f)); if (L.length) touched(DOCS.progress, L.every(f => PLACE.includes(f)) && !h.video.paused ? 6e4 : 3000) }, touched = (d, ms) => { d.echo = 0; if (d.ready && !d.stop && !d.mute) { soon(d, ms); if (ms < 6e4) say() } };
  async function send(d) {
    if (d.busy || !d.ready || d.stop || d.mute || hold) return; const next = d.fit(d.join(d.mine(), d.base)); clearTimeout(d.timer); d.timer = 0;
    if (d.same(next, d.base) || ++d.echo > 6) { d.fails = 0; return say() } // after six times without a new act of the person, two devices don't agree about something: the page doesn't go on with that forever
    d.busy = true; say();
    try { await d.ref.set({ v: 1, ...d.pack(next) }); d.base = next; d.fails = 0 } catch (e) { fail(d, e?.code) } finally { d.busy = false }
    if (!d.stop && !d.mute && !d.timer && !d.same(d.fit(d.join(d.mine(), d.base)), d.base)) soon(d, 3000); say();
  }
  const GONE = ['revoked', 'not_granted', 'capability_disabled', 'capability_removed'];
  const fail = (d, code) => {
    if (code === 'invalid_argument' || code === 'transform_error') d.mute = 'view'; // somebody who may only look at the page can't save anything, but still gets what they saved before
    else if (code === 'quota_exceeded') d.mute = 'full'; else if (GONE.includes(code)) d.stop = 'off'; else { d.fails = (d.fails || 0) + 1; soon(d, Math.min(3e5, 5000 * 2 ** d.fails) * (.8 + Math.random() * .4)) }
  };
  const listen = d => d.ref.onSnapshot(s => {
    if (s.metadata.hasPendingWrites || d.stop) return; const b = s.exists ? s.data() : {}; if (b.v > 1) { d.stop = 'new'; return say() } // a newer version of this page wrote it
    d.base = d.open(b); const a = d.mine(), next = d.join(a, d.base); if (!d.same(a, next)) d.keep(next);
    if (!s.metadata.fromCache) { d.ready = true; if (!d.mute && !d.same(d.fit(next), d.base)) soon(d, 1500) } say();
  }, e => { if (GONE.includes(e?.code) || (d.again = (d.again || 0) + 1) > 5) { d.stop = 'off'; return say() } setTimeout(() => listen(d), 2e4 * d.again) });
  async function connect() {
    const C = window.claude; if (!C?.use) { ALL[0].stop = 'off'; return say() }
    const [db, user] = await Promise.all(['db', 'user'].map(x => C.use(x).catch(() => null))), id = db && user ? await user.id() : null; if (!id) { ALL[0].stop = 'off'; return say() }
    if (await user.can?.('data.write') === false) for (const d of ALL) d.mute = 'view'; // everybody who may change something on the page may also keep something of their own. null: nobody knows, so a write has to find it out
    // Did somebody else use this browser with their account before? What they did goes aside, and what this person did here comes back
    const who = read(WHO).id; if (who && who !== id) { const was = store.get(), aside = k => { write(`${k}/${who}`, read(k)); const o = read(`${k}/${id}`); write(k, o); return o }; write(`rust-book-videos/${who}`, SYNC_PART(was)); aside(CODE); aside(WROTE); put(SYNC_PART(read(`rust-book-videos/${id}`))) } write(WHO, { id });
    for (const name in DOCS) { const d = DOCS[name]; d.base = {}; d.echo = 0; d.ref = db.doc(`data/users/${id}/${name}`); listen(d) }
    setTimeout(() => { if (state === 'look') { state = 'late'; say() } }, 1e4);
  }
  // before the page goes away
  const leave = () => { for (const d of ALL) if (d.timer) { clearTimeout(d.timer); d.timer = 0; send(d) } }; document.addEventListener('visibilitychange', () => { if (document.hidden) leave() }); addEventListener('pagehide', leave);
  h.video.addEventListener('pause', () => { if (DOCS.progress.timer) soon(DOCS.progress, 1500) });
  // another tab of this browser
  addEventListener('storage', e => { if (e.key !== 'rust-book-videos' || !Q) return; let was = {}; try { was = JSON.parse(e.oldValue) || {} } catch { } const rest = s => { s = SYNC_PART(s); for (const f of PLACE) delete s[f]; return s }; if (!SYNC_SAME(rest(was), rest(now()))) h.renew(was, {}) });

  // ---------- the link: everything that was done, packed into the end of an address. A browser doesn't send that part to any server
  const packed = () => SYNC_PACK(now(), h.chapters()), link = () => `${HOME}#progress=${SYNC_LINK(packed())}`;
  const words = (c, more = '') => list([c.quiz && `${few(c.quiz, 'question', 'questions')}${more}`, c.fixed && few(c.fixed, 'repaired program', 'repaired programs'), c.guess && few(c.guess, 'prediction', 'predictions'), c.time > 59 && `${c.time < 3600 ? '' : `${Math.floor(c.time / 3600)} h `}${Math.floor(c.time % 3600 / 60)} min of videos`].filter(Boolean));
  const count = s => SYNC_COUNT(s, h.chapters());
  const code = () => { // the QR code as a picture
    const q = QR(`${HOME}#progress=${packed()}`); if (!q) return null; let d = ''; for (let y = 0; y < q.size; y++) for (let x = 0, n; x < q.size; x += n) { const on = q.dark(x, y); for (n = 1; x + n < q.size && q.dark(x + n, y) === on; n++); if (on) d += `M${x} ${y}h${n}v1h-${n}z` }
    const f = el('figure'); f.innerHTML = `<svg viewBox="-4 -4 ${q.size + 8} ${q.size + 8}" role="img" aria-label="QR code with the link" shape-rendering="crispEdges"><path d="${d}"/></svg>`; f.dataset.big = q.version > 14 ? 2 : 1; return f;
  };
  const copy = async (b, text) => {
    let ok = true; try { await navigator.clipboard.writeText(text) } catch { const t = el('textarea', text); t.value = text; t.setAttribute('readonly', ''); box.append(t); t.select(); try { ok = document.execCommand('copy') } catch { ok = false } t.remove() }
    const was = b.dataset.text ||= b.textContent; b.textContent = ok ? 'Copied' : 'This browser didn’t let the page copy it'; clearTimeout(b.timer); b.timer = setTimeout(() => { b.textContent = was }, 2500); b.focus({ preventScroll: true });
  };

  // ---------- the window
  const box = el('dialog'), touch = matchMedia('(pointer:coarse)'); let line = null; box.id = 'sync-box'; box.tabIndex = -1; box.setAttribute('aria-labelledby', 'sync-title'); document.body.append(box);
  box.onclick = e => { if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close() } }; // beside it
  box.onclose = () => { line = null; if (hold) { hold = false; soon(DOCS.progress, 500) } };
  const show = (title, ...parts) => { const t = el('h3', title), top = el('div'), body = el('div'); t.id = 'sync-title'; top.dataset.top = ''; body.dataset.body = ''; top.append(t, btn('Close', '', () => box.close())); body.append(...parts.filter(Boolean)); box.replaceChildren(top, body); if (!box.open) { if (box.showModal) box.showModal(); else box.setAttribute('open', '') } body.scrollTop = 0; (!touch.matches && body.querySelector('button.go') || box).focus({ preventScroll: true }) }; // with a keyboard, Enter presses the yellow button. A finger doesn't need the ring around it
  const p = (text, small) => { const e = el('p', text); if (small) e.dataset.small = ''; return e }, row = (...L) => { const e = el('div'); e.dataset.row = ''; e.append(...L.filter(Boolean)); return e };
  // a link that somebody pastes here does the same as opening it
  const paste = text => {
    const f = el('label'), t = el('input'); t.type = 'url'; t.placeholder = 'Paste the link here'; t.autocomplete = 'off'; t.spellcheck = false; f.append(el('span', text), t);
    t.oninput = () => { if (/progress=|^[r\d][\w-]{20}/.test(t.value)) take(t.value) }; t.onkeydown = e => { if (e.key === 'Enter' && t.value.trim()) { e.preventDefault(); take(t.value) } }; return f;
  };
  const ways = first => { // the QR code, and the link itself
    const url = link(), two = el('section'), left = code(), right = el('div'), c = btn('Copy the link', '', () => copy(c, url)), share = pub && touch.matches && navigator.share ? btn('Send the link', 'go', () => navigator.share({ title: document.title, url }).catch(() => { })) : null;
    if (touch.matches) { right.append(p(first), row(share, c)); if (left) { const x = el('div'); x.append(p('Another phone or tablet can scan this with its camera:'), left); two.append(right, x) } else two.append(right) } else { right.append(p('For a phone or a tablet: scan this with its camera, and open the link.'), p('For another computer: copy the link, send it to yourself, and open it there.'), row(c)); two.append(...[left, right].filter(Boolean)) } two.dataset.ways = ''; return two;
  };
  const SAYS = {
    look: ['Your progress', 'The page is asking for what it has saved with your Claude account.', 'One moment'],
    saved: ['Your progress is on all your devices', 'This page saves it with your Claude account. Open it on your phone or on another computer, and go on where you stopped. It’s private: nobody else who opens this page can see it.', 'Saved'], saving: ['', '', 'Saving'],
    late: ['Your progress', 'This page saves it with your Claude account, but it has no connection at the moment. Until it’s back, everything is kept in this browser.', 'Not saved yet'],
    view: ['Your progress is only in this browser', 'You can only view this page, so it can’t save your progress with your account. Whoever shared it with you can change that, and make you a Contributor.', 'Only here'],
    full: ['Your progress is only in this browser', 'The page has no more room to save it with your account.', 'Only here'], new: ['Your progress is only in this browser', 'There’s a newer version of this page. Reload it, and everything is together again.', 'Only here'],
    off: ['Your progress is only in this browser', 'This page can’t save it with your Claude account right now. It tries again when you open it the next time.', 'Only here'],
  };
  const tell = () => { const s = state === 'saving' ? 'saved' : state, sign = p(SAYS[state][2]); sign.dataset.is = state; document.querySelector('#sync-title').textContent = SAYS[s][0]; line.replaceChildren(sign, p(SAYS[s][1])) };
  const open = () => {
    early = !Q; if (!Q || box.open) return; h.hush(); const c = count(now()), has = words(c, ' right');
    if (pub) return show('Go on with another device', p(`What you’ve done is kept in this browser${has ? `: ${has}` : ''}. Take it along with a link, and the other device adds it to what it has.`), ways('The link opens this page with everything that you’ve done:'),
      p(`The code that you typed stays here.${h.safari ? ' And a tip: Safari deletes what a page keeps when you don’t use the page for a week. With a link in your notes, you get everything back.' : ''}`, true), paste('Did you get a link from your other device? Open it, or'));
    const d = el('details'); d.open = !['saved', 'saving', 'late', 'look'].includes(state); // where the account can't be used, a link is the other way
    d.append(el('summary', 'Take it to the public page'), p('The same course is on a public page. It needs no account, and it compiles whatever you type.'), ways('This link opens the public page with everything that you’ve done:'), paste('And back again: copy the link there, and'));
    line = el('div'); line.dataset.line = ''; show('Your progress', line, d); tell();
  };
  // A link was opened, or pasted. What's in it is added to what's here, and the page goes to where somebody was last
  const take = text => {
    let got; try { got = SYNC_OPEN(SYNC_FIND(text), h.chapters()) } catch (e) { return show('This link doesn’t work', p(e.message === 'newer' ? 'It comes from a newer version of this page. Reload the page, and open the link again.' : 'A part of it is missing. Copy it once more on your other device, and make sure that it’s all there.'), row(btn('Close', 'go', () => box.close()))) }
    const was = store.get(), old = SYNC_PART(was), next = SYNC_JOIN(old, got.state, Q), a = count(old), b = count(next), more = Object.fromEntries(Object.keys(a).map(f => [f, Math.max(0, b[f] - a[f])])), news = words(more), c = h.chapters().find(c => c.n === next.last);
    hold = true; put(next, true); const lost = got.other.length ? p(`${got.other.length > 1 ? 'Chapters' : 'Chapter'} ${list(got.other.map(String))} changed since this link was made, so what you did there isn’t in it.`, true) : null;
    const undo = btn('Undo', '', () => { put(old, true); hold = false; box.close() }), on = btn('', 'go', () => { box.close(); h.look() }); on.append(c ? `Go on with chapter ${c.n}` : 'Go on');
    show(news ? 'Your progress is here' : 'You’re up to date', p(news ? `${a.quiz + a.fixed + a.guess + a.parts ? 'Added to what was here already' : 'It came along with the link'}: ${news}.` : 'Everything in this link was here already.'), lost, row(on, news ? undo : null));
  };
  const start = () => { Q = SYNC_MAP(h.chapters()); say(); if (!pub) connect(); if (early) open() }; // early: somebody pressed the key while the page was still loading
  key.onclick = open; return { start, open, take, wrote, typed: () => touched(DOCS.code, 4000), isOpen: () => box.open };
};
