// lab.js : the parts of the page where people work with code. LAB(h) gets the page's helpers and returns {show(chapter), open(kind, number, code)}.
// The exercises of a chapter lie in lab/chNN.json, made by lab.mjs. Typed code and results stay in this browser.

// The same key for two versions of a program that differ only in spaces, line breaks and comments. Comments with /// or //! count, because they're documentation. lab.mjs uses this function, too
const LAB_KEY = code => {
  const t = code.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, s) => s || (/^\/\/(\/(?!\/)|!)/.test(m) ? m : ' ')).match(/"(?:[^"\\]|\\.)*"|\w+|[^\s\w]/g) || [];
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of t.join(' ')) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677) }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909);
  b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
};

// What cargo test prints, without the empty parts, and how many tests passed and failed
const LAB_TESTS = out => {
  const parts = out.split(/^(?=running \d+ tests?$)/m).map(s => s.trim()).filter(Boolean), some = parts.filter(s => !/^running 0 /.test(s)), n = [...out.matchAll(/^test result: \w+\. (\d+) passed; (\d+) failed/gm)];
  const text = (some.length ? some : parts.slice(0, 1)).join('\n\n').replace(/^note: run with `RUST_BACKTRACE.*\n?/gm, '').replace(/^all doctests ran in .*\n?/gm, '').replace(/finished in [\d.]+s/g, 'finished in 0.00s').replace(/ \(\d+\) panicked/g, ' panicked').replace(/\S*rustdoctest\w*\/\S+?\.rs:\d+:\d+/g, 'the example').replace(/\n{3,}/g, '\n\n').trim();
  return { out: text, passed: n.reduce((a, m) => a + +m[1], 0), failed: n.reduce((a, m) => a + +m[2], 0) };
};

const LAB = h => {
  const { el, btn, rich, sign, RUST, store, clock } = h;
  // The public page may send code to the Rust Playground, which compiles it. A page inside Claude may not: there, the answers come from lab/chNN.known.json
  const PLAY = document.querySelector('meta[name=playground]')?.content;
  const PUBLIC = 'https://amanagr.github.io/rust-book-videos/', GROUND = 'https://play.rust-lang.org/';
  const later = (f, ms) => setTimeout(f, ms), touch = matchMedia('(pointer:coarse)');
  const link = (text, href) => { const a = el('a', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a };
  const typed = { // what people typed, by exercise
    all: () => { try { return JSON.parse(localStorage.getItem('rust-book-code')) || {} } catch { return {} } },
    get: k => typed.all()[k],
    set: (k, s) => { const o = typed.all(); if (s == null) delete o[k]; else o[k] = s; try { localStorage.setItem('rust-book-code', JSON.stringify(o)) } catch { } },
  };

  // ---------- code in colours, as rows with numbers. Long lines wrap
  const rows = (code, mark = new Set(), cls = 'bad') => {
    const L = [[]]; let at = 0;
    const put = (s, c) => s.split('\n').forEach((t, i) => { if (i) L.push([]); if (t) L.at(-1).push(c ? el('span', t, c) : t) });
    for (const m of code.matchAll(RUST)) { put(code.slice(at, m.index)); put(m[0], 'cslmkn'[m.slice(1).findIndex(x => x != null)]); at = m.index + m[0].length }
    put(code.slice(at));
    return L.map((r, i) => { const e = el('span', null, 'row' + (mark.has(i + 1) ? ' ' + cls : '')); e.dataset.n = i + 1; e.append(...r, '\n'); return e });
  };
  const listing = (code, mark, cls) => { const p = el('pre', null, 'code'); p.append(...rows(code, mark, cls)); return p };
  // the lines of b that aren't in a, for showing what a solution changed
  const changed = (a, b) => {
    const A = a.split('\n'), B = b.split('\n'), T = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1));
    for (let i = A.length; i--;) for (let j = B.length; j--;) T[i][j] = A[i].trim() === B[j].trim() ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const out = new Set(); let i = 0, j = 0;
    while (j < B.length) if (i < A.length && A[i].trim() === B[j].trim()) i++, j++; else if (i < A.length && T[i + 1][j] >= T[i][j + 1]) i++; else out.add(++j);
    return out;
  };

  // ---------- the editor: a text box without colours of its own, over the same text in colours
  // iPhones add some space inside a text box, which would shift one text against the other
  let extra = null;
  const inside = () => {
    if (extra != null) return extra;
    const css = 'position:absolute;visibility:hidden;left:0;top:0;width:4px;height:20px;padding:0;border:0;margin:0;overflow:hidden;white-space:pre;font:16px monospace', t = el('textarea'), p = el('pre', 'x'.repeat(40));
    t.value = p.textContent; t.style.cssText = p.style.cssText = css; document.body.append(t, p); extra = Math.min(8, Math.max(0, (t.scrollWidth - p.scrollWidth) / 2)); if (extra < 1) extra = 0; t.remove(); p.remove(); return extra;
  };
  const STEP = '    ';
  function editor(code, label, { input, run }) {
    const box = el('div', null, 'ed'), pre = el('pre', null, 'code'), t = el('textarea'); let was = code, bad = new Set();
    pre.setAttribute('aria-hidden', 'true'); t.value = code; t.spellcheck = false; t.setAttribute('aria-label', label);
    for (const [k, v] of [['autocomplete', 'off'], ['autocorrect', 'off'], ['autocapitalize', 'off'], ['data-gramm', 'false'], ['wrap', 'soft']]) t.setAttribute(k, v);
    pre.style.setProperty('--in', inside() + 'px'); box.append(pre, t);
    const draw = () => pre.replaceChildren(...rows(t.value, bad));
    const put = s => { t.focus(); if (!document.execCommand('insertText', false, s)) { t.setRangeText(s, t.selectionStart, t.selectionEnd, 'end'); changedBy() } };
    const changedBy = () => {
      // marks stay with their lines, except where something was typed
      if (bad.size) { const a = was.split('\n'), b = t.value.split('\n'); let p = 0, s = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; while (s < a.length - p && s < b.length - p && a.at(-1 - s) === b.at(-1 - s)) s++; bad = new Set([...bad].flatMap(n => n <= p ? [n] : n > a.length - s ? [n + b.length - a.length] : [])) }
      was = t.value; draw(); input(t.value);
    };
    t.oninput = changedBy;
    const lineStart = i => t.value.lastIndexOf('\n', i - 1) + 1;
    t.addEventListener('beforeinput', e => {
      const a = t.selectionStart, b = t.selectionEnd, s = t.value;
      if (e.inputType === 'insertLineBreak' || e.inputType === 'insertText' && e.data === '\n') { // a new line starts below the last one, and one step further in after a bracket
        const row = s.slice(lineStart(a), a), pad = /^ */.exec(row)[0], open = /[{([]\s*$/.test(row), shut = open && /^\s*[})\]]/.test(s.slice(b));
        if (!pad && !open) return; e.preventDefault();
        put('\n' + pad + (open ? STEP : '') + (shut ? '\n' + pad : '')); if (shut) t.setSelectionRange(a + 1 + pad.length + 4, a + 1 + pad.length + 4);
      } else if (e.inputType === 'insertText' && /[“”‘’]/.test(e.data || '')) { e.preventDefault(); put(e.data.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")) } // phones like curly quotes, and Rust doesn't
      else if (e.inputType === 'insertText' && e.data === '}' && a === b) { const from = lineStart(a), row = s.slice(from, a); if (/^ {4,}$/.test(row)) { e.preventDefault(); t.setSelectionRange(a - 4, a); put('}') } }
    });
    let out = false; // after Escape, Tab leaves the editor
    t.onkeydown = e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return run() }
      if (e.key === 'Escape') { out = true; return }
      if (e.key !== 'Tab') { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) out = false; return }
      if (out || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault(); const a = t.selectionStart, b = t.selectionEnd, from = lineStart(a);
      if (!e.shiftKey && !t.value.slice(a, b).includes('\n')) return put(STEP.slice((a - from) % 4));
      const old = t.value.slice(from, b), now = old.split('\n').map(r => e.shiftKey ? r.replace(/^ {1,4}/, '') : r && STEP + r).join('\n'); if (now === old) return;
      const first = old.split('\n')[0].length - now.split('\n')[0].length; t.setSelectionRange(from, b); put(now); t.setSelectionRange(Math.max(from, a - first), Math.max(from, b + now.length - old.length));
    };
    t.onblur = () => { out = false };
    draw();
    return {
      box, t, put, get code() { return t.value }, mark: L => { bad = new Set(L); draw() },
      set: s => { t.focus({ preventScroll: true }); t.select(); if (!document.execCommand('insertText', false, s)) { t.value = s; changedBy() } t.setSelectionRange(0, 0) },
      jump: (line, col) => { const L = t.value.split('\n'), at = L.slice(0, line - 1).reduce((n, r) => n + r.length + 1, 0) + Math.min(col - 1, (L[line - 1] || '').length); t.focus(); t.setSelectionRange(at, at) },
    };
  }

  // ---------- what the compiler says, in the colours of a terminal. A long line goes on below its own text, not at the edge
  const LINE = /^( *\d+ [-+~|] ?| *\d+ [-+~|]$| +[|] ?| +[|]$|\.\.\.\s*)(.*)$/;
  const said = (text, jump) => {
    const box = el('div', null, 'said');
    const row = (hang, ...x) => { const r = el('div', null, 'ln'); r.style.setProperty('--i', hang + 'ch'); r.append(...x); if (!r.textContent) r.append('\u00a0'); box.append(r); return r };
    for (const s of text.replace(/\/\S*?\/registry\/src\/[^/\s]+\//g, '').replace(/\/rustc\/[0-9a-f]+\//g, '').split('\n')) { // the long folders in front of a library's files say nothing
      let m;
      if (m = /^(error|warning)(?:\[(E\d+)\])?: (.*)$/.exec(s)) { // the main line of a message
        const k = el('b', m[1], m[1] === 'error' ? 'e' : 'w'), r = row(4, k); if (m[2]) { const a = link(m[2], `https://doc.rust-lang.org/error_codes/${m[2]}.html`); a.title = 'What this error means'; k.append('[', a, ']') } r.append(el('b', ': ' + m[3]));
      } else if (m = /^( *)(-->|:::) (\S+?):(\d+):(\d+)$/.exec(s)) { // the place, which is a way to get there
        const r = row(m[1].length + 4, m[1], el('span', m[2] + ' ', 'g')); if (jump && /^src\//.test(m[3])) { const b = btn(`${m[3]}:${m[4]}:${m[5]}`, 'to', () => jump(+m[4], +m[5])); b.title = 'Go to this place'; r.append(b) } else r.append(`${m[3]}:${m[4]}:${m[5]}`);
      } else if (m = /^( *= )(note|help)(: )(.*)$/.exec(s)) row(m[1].length + 6, el('span', m[1], 'g'), el('b', m[2] + m[3]), m[4]);
      else if (m = /^(note|help)(: ?)(.*)$/.exec(s)) row(6, el('b', m[1] + m[2], m[1] === 'help' ? 'h' : ''), m[3]);
      else if (m = LINE.exec(s)) {
        const g = m[1], rest = m[2];
        if (/\d/.test(g)) row(g.length + /^ */.exec(rest)[0].length + 2, el('span', g, / [-+~] ?$/.test(g) ? (g.includes('-') ? 'e' : 'h') : 'g'), / [+~] ?$/.test(g) ? el('span', rest, 'h') : / - ?$/.test(g) ? el('span', rest, 'e') : rest); // a line of the program
        else { // marks below a line, and what they say
          const at = rest.search(/[^\s^~\-+|_]/), r = row(g.length + (at < 0 ? rest.length : at), el('span', g, 'g')); let c = 'g';
          for (const p of rest.split(/(\^+|~+|\++|-{2,}|(?<=^|\s)-(?=\s|$))/)) { if (/^\^/.test(p)) c = 'e'; else if (/^[~+]/.test(p)) c = 'h'; else if (/^-/.test(p)) c = 'g'; if (p) r.append(el('span', p, c)) }
        }
      } else row(4, s);
    }
    return box;
  };
  const errorLines = text => [...new Set(text.split('\n\n').filter(s => /^error/.test(s)).flatMap(s => { const m = /--> src\/\w+\.rs:(\d+):/.exec(s); return m ? [+m[1]] : [] }))];

  // ---------- run the code: with the Playground, or with the answers that were recorded beforehand
  const books = {}, book = c => books[c.n] ||= fetch(`lab/${c.id}.known.json`).then(r => { if (!r.ok) throw 0; return r.json() }).catch(e => { delete books[c.n]; throw e });
  const recorded = async (c, x, code) => { const B = (await book(c))[x.k], i = B?.h[LAB_KEY(code)]; return i == null ? { kind: 'unknown', n: B ? Object.keys(B.h).length : 0 } : i ? { ...B.say[i - 1], recorded: 1 } : { kind: 'right', out: x.want, recorded: 1 } };
  const same = (a, b) => { const f = s => s.split('\n').map(r => r.trimEnd()).join('\n').trim(); return f(a) === f(b) };
  async function real(x, code) {
    const stop = new AbortController(), T = later(() => stop.abort(), 30000);
    try {
      const r = await fetch(PLAY, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, body: JSON.stringify({ channel: 'stable', mode: 'debug', edition: '2024', crateType: x.tests ? 'lib' : 'bin', tests: !!x.tests, code, backtrace: false }) });
      const a = await r.json(); if (!r.ok || a.stderr == null) throw Error(a.error || r.status);
      return meaning(x, a);
    } finally { clearTimeout(T) }
  }
  const meaning = (x, a) => {
    const err = a.stderr, i = err.search(/^ +Running /m), parts = (i < 0 ? err : err.slice(0, i)).replace(/^ +(Compiling|Finished|Blocking|Locking|Updating|Downloading|Downloaded|Checking|Adding|Doc-tests) .*$/gm, '').split(/\n{2,}/).map(s => s.replace(/^\n+|\s+$/g, ''));
    const some = w => parts.filter(s => s.startsWith(w) && !/^(error: (could not compile|aborting due)|warning: `\w+` \()/.test(s)).map(s => s.replace(/\n(error: could not compile|For more information about|Some errors have detailed)[\s\S]*$/, ''));
    const warn = some('warning').join('\n\n');
    if (i < 0) return { kind: 'compile', text: some('error').join('\n\n') || err.trim() };
    const own = err.slice(i).replace(/^ +(Running|Doc-tests) .*\n?/gm, '').replace(/^note: run with `RUST_BACKTRACE.*$/gm, '').replace(/^error: test failed.*$/gm, '').trim(), out = a.stdout;
    if (x.tests) { const t = LAB_TESTS(out); return { kind: t.failed || !a.success ? 'failed' : t.passed < x.tests ? 'fewer' : 'right', out: t.out, n: t.passed, warn } }
    if (/^thread '.*' (\(\d+\) )?panicked at/m.test(own) && !a.success) return { kind: 'panic', text: own, out, warn };
    if (!a.success) return { kind: /signal|kill|time/i.test(a.exitDetail || '') ? 'slow' : 'exit', text: own, out, warn };
    return { kind: same(out, x.want) ? 'right' : 'other', out, text: own, warn };
  };

  // ---------- the keys on top of a section, one per exercise
  const head = (box, L, i, open, done, name, text) => {
    box.querySelector('.sum').textContent = text;
    box.querySelector('.keys').replaceChildren(...L.map((x, j) => { const li = el('li'), k = done(x), b = btn(j + 1, k || '', () => open(j)); b.setAttribute('aria-label', `${name} ${j + 1}`); if (j === i) b.setAttribute('aria-current', 'true'); if (k) b.append(sign(k)); li.append(b); return li }));
  };
  const top = box => { if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }) };
  const section = c => i => { const s = c.marks[i][2]; const p = el('p', null, 'from'); if (s) p.append(el('span', s)); return p };

  // ---------- Fix the code
  const FIX = document.querySelector('#fix');
  const fixed = () => store.get().fixed || {}, stamp = k => store.set({ fixed: { ...fixed(), [k]: Date.now() } });
  let lab = null; // {c, data} : the chapter on show
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  const KEYS = ['&', 'mut ', '*', '.', ';', ':', '(', ')', '{', '}', '[', ']', '<', '>', '"', "'", '=', '|', '!', '?', '_', '#'];

  function fix(i, focus, given) {
    const { c, data } = lab, L = data.fix, x = L[i], N = L.length, box = el('div', null, 'fbody'), is = y => !!fixed()[y.k];
    const keys = () => { const n = L.filter(is).length; head(FIX, L, i, j => fix(j, true), y => is(y) && 'ok', 'Exercise', n === N ? `All ${N} fixed` : n ? `${n} of ${N} fixed` : N > 1 ? `${N} programs to repair` : 'A program to repair') };
    // the task, and what the finished program prints
    const ask = el('div', null, 'ftask'), p = rich(el('p', null, 'ask'), x.task); p.tabIndex = -1; ask.append(section(c)(x.at), p);
    const should = el('div', null, 'should'); should.append(el('p', x.tests ? 'It’s fixed when' : 'It should print', 'tag')); if (x.tests) should.append(rich(el('p'), x.want)); else should.append(el('pre', x.want));
    const out = el('div', null, 'out'); out.setAttribute('role', 'region'); out.setAttribute('aria-label', 'Result');
    let busy = false, last = null, shown = 0, seen = false;
    const ed = editor(given ?? typed.get(x.k) ?? x.code, `Code of exercise ${i + 1}`, { input: s => { typed.set(x.k, s === x.code ? null : s); again.hidden = s === x.code; out.classList.add('old'); links() }, run: () => go() });
    const run = btn(PLAY ? 'Run' : 'Check', 'go', () => go()), again = btn('Start over', '', () => { ed.set(x.code); first() }), hint = btn('', '', () => help()), watch = btn(`Watch this part, ${clock(c.marks[x.at][0])}`, '', () => h.watch(x.at)), tools = el('div', null, 'qgo'), notes = el('div', null, 'notes');
    for (const b of [run, hint, again]) b.onmousedown = e => e.preventDefault(); // the cursor stays in the code
    again.hidden = ed.code === x.code; tools.append(run, hint, again, watch);
    // hints, one at a time, and then a solution
    const label = () => { const n = x.hints.length; hint.textContent = shown < n ? n > 1 ? `Hint ${shown + 1} of ${n}` : 'Hint' : 'Show a solution'; hint.hidden = seen || is(x) };
    const solution = () => { const d = el('div', null, 'sol'); d.append(el('p', 'One way to fix it. The changed lines are marked.', 'tag'), listing(x.fix, changed(x.code, x.fix), 'new')); return d };
    const help = () => { if (shown < x.hints.length) notes.append(rich(el('p', null, 'hint'), x.hints[shown++])); else { seen = true; notes.append(solution()) } label(); later(() => notes.lastChild.scrollIntoView({ block: 'nearest', behavior: h.calm() ? 'auto' : 'smooth' }), 30) };
    label();
    // the keys that are hard to find on a phone
    const pad = el('div', null, 'pad'); pad.append(...KEYS.map(k => { const b = btn(k.trim(), '', () => ed.put(k)); b.onmousedown = b.onpointerdown = e => { if (e.pointerType !== 'touch') e.preventDefault() }; b.tabIndex = -1; b.setAttribute('aria-label', `Type ${k.trim()}`); return b }));
    const tip = el('p', 'Ctrl + Enter runs it. Tab moves the text to the right. To leave the editor with Tab, press Esc first.', 'tip'); if (/Mac/.test(navigator.platform)) tip.textContent = tip.textContent.replace('Ctrl', '⌘'); if (!PLAY) tip.textContent = tip.textContent.replace('runs', 'checks');

    const who = el('p', null, 'who'); if (PLAY) who.append('Run sends the code to the ', link('Rust Playground', GROUND), ', which compiles it for this page.'); else who.append('This page can’t run the compiler. It knows what the compiler says about the most likely changes. ', link('The public copy of this page', `${PUBLIC}#chapter-${c.n}/fix-${i + 1}`), ' compiles whatever you type.');
    const place = el('div', null, 'links'); let anchors = [];
    const links = () => { for (const [a, f] of anchors) a.href = f() };
    const elsewhere = () => { const a = link('Run it on the public page', ''), b = link('Open it in the Rust Playground', ''); a.className = 'btn'; b.className = 'btn'; anchors = [[a, () => `${PUBLIC}#chapter-${c.n}/fix-${i + 1}/${b64(ed.code)}`], [b, () => `${GROUND}?version=stable&mode=debug&edition=2024&code=${encodeURIComponent(ed.code)}`]]; if (PLAY) anchors.shift(); links(); place.replaceChildren(...anchors.map(y => y[0])); return place };
    const title = (text, k) => { const t = el('p', text, 'verdict'); if (k) t.prepend(sign(k)); return t };
    const print = (name, s) => { const d = el('div', null, 'printed'); d.append(el('p', name, 'tag'), el('pre', s.replace(/\s+$/, '') || 'nothing')); return d };
    const jump = (a, b) => ed.jump(a, b);
    const show = (cls, ...parts) => { out.className = 'out ' + cls; out.replaceChildren(...parts.filter(Boolean)) };
    const via = r => el('p', r.first ? `Rust ${data.rust}, for the code before your change.` : r.recorded ? `Rust ${data.rust}. This page can’t run the compiler, but it knows this version of the code.` : 'Compiled just now by the Rust Playground.', 'via');
    const warned = r => { if (!r.warn) return null; const d = el('details'), n = (r.warn.match(/^warning/gm) || []).length; d.append(el('summary', n > 1 ? `The compiler also has ${n} warnings` : 'The compiler also has a warning'), said(r.warn, jump)); return d };
    const verdict = r => {
      anchors = [];
      const T = x.tests ? r.out && print('The tests', r.out) : r.out?.trim() && print('It printed', r.out);
      if (r.kind === 'compile') { ed.mark(errorLines(r.text)); const n = errorLines(r.text).length; return show('no', title(r.first ? 'It doesn’t compile. The compiler says:' : 'It doesn’t compile yet. The compiler says:'), said(r.text, jump), via(r)) }
      ed.mark([]);
      if (r.kind === 'panic') { const m = /src\/\w+\.rs:(\d+):/.exec(r.text); if (m) ed.mark([+m[1]]); return show('no', title('It compiles, but it panics:'), said(r.text, jump), T, warned(r), via(r)) }
      if (r.kind === 'other') return show('no', title(r.first ? 'It compiles and runs, but the output is wrong.' : 'It runs, but it should print something else.'), print('It printed', r.out), r.text && print('And to standard error', r.text), warned(r), via(r));
      if (r.kind === 'failed') return show('no', title('It compiles, but not all tests pass.'), T, warned(r), via(r));
      if (r.kind === 'fewer') return show('no', title(`Only ${r.n} of ${x.tests} tests are left. All of them should pass.`), T, via(r));
      if (r.kind === 'exit') return show('no', title('It compiles, but it ends with an error.'), r.text && said(r.text, jump), T, via(r));
      if (r.kind === 'slow') return show('no', title('It compiles, but it was stopped, because it didn’t end. Is there something that waits forever?'), T, via(r));
      if (r.kind === 'unknown') { const mine = btn('It works, count it as fixed', '', () => win(r)); return show('maybe', title('This page can’t tell.'), el('p', r.n ? `It isn’t allowed to run the compiler. ${r.n} versions of this program were compiled beforehand, but yours isn’t one of them. That doesn’t mean that it’s wrong.` : 'It isn’t allowed to run the compiler, and the answers that were recorded beforehand didn’t load.'), elsewhere(), mine) }
      if (r.kind === 'silent') return show('maybe', title('The Rust Playground didn’t answer.'), el('p', 'It compiles the code for this page. Try again in a moment, or open your code there.'), elsewhere());
      win(r);
    };
    const nudge = () => x.not && new RegExp(x.not[0]).test(ed.code.replace(/(?<!\/)\/\/(?![/!]).*$/gm, '')) && x.not[1];
    const win = r => {
      const no = nudge(); if (no && r.kind === 'right') { return show('maybe', title('It works. But look at the task again.'), rich(el('p'), no), print('It printed', r.out), via(r)) }
      const news = !is(x); if (news) stamp(x.k); keys(); label(); ed.mark([]);
      const next = [...L.slice(i + 1), ...L.slice(0, i)].find(y => !is(y)), go2 = el('div', null, 'qgo'), more = el('details'), ways = x.ways || [];
      more.append(el('summary', 'A solution to compare with'), solution()); if (ways.length) { const u = el('ul'); u.append(...ways.map(w => rich(el('li'), w))); more.append(el('p', ways.length > 1 ? 'These work, too:' : 'This works, too:', 'tag'), u) }
      if (next) go2.append(btn('Next exercise', 'go', () => fix(L.indexOf(next), true)));
      show('yes', title(r.kind === 'unknown' ? 'Fixed.' : x.tests ? 'Fixed. All tests pass.' : 'Fixed. It compiles, and the output is right.', 'ok'), x.tests || r.kind === 'unknown' ? null : print('It printed', x.want), r.text ? print('And to standard error', r.text) : null, rich(el('p', null, 'whyfix'), x.why), warned(r), more, r.kind === 'saved' || r.kind === 'unknown' ? null : via(r), next ? go2 : null);
      if (news && L.every(is) && r.kind !== 'saved') { const b = run.getBoundingClientRect(); later(() => h.win(b.left + b.width / 2, b.top + b.height / 2, `All ${N} fixed!`, 'Every program of this chapter runs.'), 700) }
    };
    const first = () => { last = null; verdict({ ...x.first, first: 1 }) };
    async function go() {
      if (busy) return; const code = ed.code; if (touch.matches) ed.t.blur();
      if (code.length > 20000) return;
      if (last?.code === code) { out.classList.remove('old'); if (!h.calm()) out.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 220); return near() }
      busy = true; run.textContent = PLAY ? 'Compiling…' : 'Looking…'; run.setAttribute('aria-disabled', 'true'); out.setAttribute('aria-busy', 'true'); out.classList.add('wait');
      let r; try { r = PLAY ? await real(x, code) : await recorded(c, x, code) } catch { try { r = PLAY ? await recorded(c, x, code) : { kind: 'unknown', n: 0 }; if (PLAY && r.kind === 'unknown') r = { kind: 'silent' } } catch { r = { kind: PLAY ? 'silent' : 'unknown', n: 0 } } }
      busy = false; run.textContent = PLAY ? 'Run' : 'Check'; run.removeAttribute('aria-disabled'); out.removeAttribute('aria-busy'); out.classList.remove('wait');
      if (r.kind === 'right' && !box.isConnected) { if (!nudge()) stamp(x.k); if (lab?.c === c) fixKeys?.(); return }
      if (!box.isConnected) return; if (r.kind !== 'silent') last = { code, r };
      verdict(r); if (ed.code !== code) out.classList.add('old'); live.textContent = out.querySelector('.verdict')?.textContent || ''; near();
    }
    const near = () => { const r = out.getBoundingClientRect(), high = innerHeight, by = innerWidth > 900 ? r.top < 0 ? r.top - 16 : r.top > high - 160 ? r.top - high * .4 : 0 : r.top > high * .55 || r.top < 0 ? r.top - high * .3 : 0; if (by) scrollBy({ top: by, behavior: h.calm() ? 'auto' : 'smooth' }) };
    const live = el('p', null, 'live'); live.setAttribute('role', 'status');

    const left = el('div', null, 'fleft'), topRow = el('div', null, 'ftop'); topRow.append(ask, should); left.append(ed.box, pad, tools, notes, who, tip); box.append(topRow, left, out, live);
    keys(); fixKeys = keys; if (is(x) && given == null) win({ kind: 'saved' }); else first(); if (ed.code !== x.code && !is(x)) out.classList.add('old');
    FIX.querySelector('.box').replaceChildren(box); if (focus) { top(FIX); later(() => p.focus({ preventScroll: true })) }
    if (given != null) { typed.set(x.k, given); go() }
  }
  let fixKeys = null;

  // ---------- a chapter comes on show
  const loads = {}, load = c => loads[c.n] ||= fetch(`lab/${c.id}.json`).then(r => { if (!r.ok) throw 0; return r.json() }).catch(e => { delete loads[c.n]; throw e });
  let want = null; // an exercise that the address asks for
  async function show(c) {
    lab = null; FIX.hidden = true; if (!c.lab) return;
    try {
      const data = await load(c); if (h.cur() !== c) return; lab = { c, data }; const w = want; want = null;
      if (data.fix?.length) { const is = x => fixed()[x.k], i = w?.kind === 'fix' ? w.i : Math.max(0, data.fix.findIndex(x => !is(x))); FIX.hidden = false; fix(Math.min(i, data.fix.length - 1), false, w?.kind === 'fix' ? w.code : undefined); if (w?.kind === 'fix') FIX.scrollIntoView({ block: 'start' }) }
    } catch (e) { if (e) console.error(e) }
  }
  // the address #chapter-4/fix-2/CODE opens an exercise with that code in the editor
  const open = (kind, n, code) => { let s; try { s = code ? un64(code) : undefined } catch { } want = { kind, i: n - 1, code: s } };
  return { show, open };
};
