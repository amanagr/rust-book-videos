'use strict';
// "Explain this code": opens the code in another website that explains it. The page calls EXPLAIN with its helpers and gets pair(name, get): a button, and the panel that it opens.
// get says what there is to explain when the button is pressed: {code, ask: the question in parts}, or {none: why there's nothing}. More of it: show, code that the panel shows, too. term: what's in the terminal, for the panel, too. files: true, it's from several files. lab: true, the exercise has its own way to the Playground

// The code in the picture at the moment u of a scene, panel by panel, from top to bottom, and then what's in the terminal. When there's no code at this moment, but the scene has some: the last one before, or the first one after. A scene that has only a terminal: the terminal, in the same way. explain.mjs uses this function, too
const EXPLAIN_AT = (items, u) => {
  const all = items.filter(x => x.kind === 'code'), now = P => P.filter(x => u >= x.a && u < x.b), near = P => { const N = now(P); return N.length ? N : [P.filter(x => x.a <= u).sort((a, b) => b.a - a.a)[0] || [...P].sort((a, b) => a.a - b.a)[0]].filter(Boolean) };
  const C = near(all.filter(x => !x.term)), T = all.filter(x => x.term), S = C.length ? [...C, ...now(T)] : near(T), m = Math.max(u, ...S.map(x => x.a));
  return S.sort((a, b) => !!a.term - !!b.term || a.y - b.y || a.x - b.x).map(x => {
    const file = (x.file || '').trim(), code = x.ls.map(l => l.sub.filter(([a]) => m >= a).at(-1)?.[1] ?? l.s).join('\n').replace(/^\n+|\s+$/g, '');
    const lang = x.term ? 'console' : /python/i.test(file) ? 'python' : file === 'C++' ? 'cpp' : /cargo\.(toml|lock)/i.test(file) ? 'toml' : /\.yml/.test(file) ? 'yaml' : /^(output|terminal|the (folder|project|text)|standard error|contents|you type|what the panic|\{:)/i.test(file) ? '' : 'rust';
    return { file, lang, code };
  });
};

const EXPLAIN = h => {
  const { el, btn, paint } = h, LONG = 7000; // how long an address may get. Claude takes about 14000 characters, others less
  const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const fence = (code, lang = 'rust') => { const f = code.includes('```') ? '````' : '```'; return f + lang + '\n' + code.replace(/\s+$/, '') + '\n' + f };
  // the question. Parts in brackets are left out, the last one first, if the address would get too long
  const letter = parts => { const P = [...parts], s = () => P.flat().join('\n\n'); for (let i = P.length; i-- && encodeURIComponent(s()).length > LONG;) if (Array.isArray(P[i])) P.splice(i, 1); return s() };
  // RustViz draws programs that compile. h.draws knows which ones it can draw: 1 as they are, 2 inside of fn main. And 3: a program that uses names from elsewhere
  const drawn = (code, how) => how === 2 ? 'fn main() {\n' + code.replace(/^(?=.)/gm, '    ') + '\n}\n' : code;
  // The Playground runs programs, also those with a mistake. But not a part of a program, or one in several files
  const runs = x => { const how = h.draws(x.code), main = /\bfn main\s*\(/.test(x.code), bare = x.code.replace(/"(?:[^"\\]|\\.)*"|\/\/.*$/gm, ''); return how === 2 ? 2 : main && how < 3 && (how || !x.files && !/…|^\s*(pub )?mod \w+;/m.test(bare)) ? 1 : 0 };
  const SITES = [
    ['Claude', 'explains it line by line, and answers your questions', x => 'https://claude.ai/new?q=' + encodeURIComponent(letter(x.ask))],
    ['ChatGPT', 'does the same, and works without an account', x => 'https://chatgpt.com/?q=' + encodeURIComponent(letter(x.ask))],
    ['RustViz', 'draws who owns each value, who borrows it, and when it’s gone', x => { const how = x.code && h.draws(x.code); return how && how < 3 && 'https://rustviz.github.io/#code=' + b64(drawn(x.code, how)) }],
    ['Rust Playground', 'runs it, and you can change it', x => { const how = x.code && !x.lab && runs(x); return how && 'https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&code=' + encodeURIComponent(drawn(x.code, how)) }],
  ];
  const pair = (name, get) => {
    const box = el('div', null, 'sites'), b = btn(name, 'tell', () => { if (box.hidden) open(); else close() });
    const close = () => { box.hidden = true; box.replaceChildren(); b.setAttribute('aria-expanded', 'false') };
    const open = still => { // still: the panel is open already, and only its content is new
      const x = get(), list = el('ul'), left = el('div', null, 'shown'); b.setAttribute('aria-expanded', 'true');
      if (x.none) { box.replaceChildren(el('p', x.none)); box.classList.remove('beside'); box.hidden = false; return }
      for (const [site, does, to] of SITES) {
        const href = to(x); if (!href) continue; const li = el('li'), a = el('a');
        a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(el('b', site), el('span', does)); li.append(a); list.append(li);
      }
      if (x.show) left.append(paint(x.show)); if (x.term) left.append(el('pre', x.term));
      const say = el('p', (list.children.length > 1 ? 'They open in a new tab. In Claude and ChatGPT, the question is already written, so just press Enter.' : 'It opens in a new tab. The question is already written, so just press Enter.'), 'note');
      const side = el('div'); side.append(list, say); box.replaceChildren(...(left.children.length ? [left] : []), side); box.classList.toggle('beside', !!left.children.length); box.hidden = false;
      if (!still) setTimeout(() => box.scrollIntoView({ block: 'nearest', behavior: h.calm() ? 'auto' : 'smooth' }), 30);
    };
    b.setAttribute('aria-expanded', 'false'); box.hidden = true; return { b, box, open, close };
  };
  // ---------- the questions. A part in brackets may be left out
  const from = c => `chapter ${c.n} of The Rust Book, "${plain(c.title)}"`, me = 'I know how to program, but I\'m new to Rust.', plain = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, '\'');
  const block = (what, text) => `${what}\n\n${fence(text, '')}`, some = L => L.filter(x => x && (!Array.isArray(x) || x[0]));
  const deep = 'Explain the code to me in detail, line by line: what each part means, why it\'s written like that, and what would go wrong without it.', typed = 'Explain to me in detail, line by line, what each command does and what the answers mean.';
  // from the video. panels: what EXPLAIN_AT found. err: a message of the compiler that's in the picture, too
  const scene = (c, part, panels, err) => {
    const note = x => x.lang === 'rust' || x.lang === 'cpp' ? '// ' : '# ', named = x => x.file && !/^[^\w{]*$/.test(x.file), C = panels.filter(x => x.lang !== 'console'), T = panels.filter(x => x.lang === 'console'), rust = C.filter(x => x.lang === 'rust');
    return {
      show: C.map(x => named(x) ? note(x) + x.file + '\n' + x.code : x.code).join('\n\n'), term: T.map(x => x.code).join('\n\n'), code: rust.map(x => x.code).join('\n\n'), files: new Set(rust.map(x => x.file)).size > 1,
      ask: some([`${C.length ? 'This code' : 'This terminal'} is from a video about ${from(c)}${part ? `. The part is called "${plain(part)}"` : ''}. ${me}`, ...C.map(x => (named(x) ? x.file + ':\n\n' : '') + fence(x.code, x.lang)), [err && block('The compiler says:', err)], ...T.map(x => C.length ? ['In the terminal:\n\n' + fence(x.code, 'console')] : fence(x.code, 'console')), (C.length ? deep : typed) + (panels.some(x => /…/.test(x.code)) ? ' The sign … stands for something that was left out.' : '')]),
    };
  };
  // a question of a quiz, after the answer. O: the order of its options, pick: the one that was chosen
  const quiz = (c, z, O, pick) => {
    const name = j => 'ABCD'[O.indexOf(j)], r = name(z.right);
    return { code: z.code, ask: some([`This is a quiz question about ${from(c)}. ${me}`, plain(z.ask), z.code && fence(z.code), O.map((j, at) => `${'ABCD'[at]}: ${plain(z.opts[j])}`).join('\n'), `The right answer is ${r}.${pick !== z.right && pick != null ? ` I picked ${name(pick)}.` : ''}`, `${z.code ? 'Explain the code to me in detail, line by line. Then explain why' : 'Explain to me in detail, with small examples in code, why'} ${r} is right and the others are wrong.`]) };
  };
  // a program to fix. r: what came out of it, if that's known. done: it works now
  const heard = (r, want) => !r ? '' : r.kind === 'compile' ? block('The compiler says:', r.text) : r.kind === 'panic' ? block('It compiles, but it panics:', r.text) : r.kind === 'other' ? block('It prints:', r.out || 'nothing') + '\n\n' + block('But it should print:', want) : r.kind === 'slow' ? 'It compiles, but it never ends.' : r.out ? block('It compiles, but this is what comes out:', r.out) : '';
  const fix = (c, x, code, r, done) => ({
    code: done ? code : '', lab: true, ask: some(done
      ? [`I had to repair a program, as an exercise about ${from(c)}. ${me} The task was: ${plain(x.task)}`, `It works now:\n\n${fence(code)}`, [`At first, it was like this:\n\n${fence(x.code)}`], 'Explain in detail, line by line, how the program works now, and what was wrong at first.']
      : [`I have to repair this program by hand, as an exercise about ${from(c)}. ${me} The task is: ${plain(x.task)}`, fence(code), [heard(r, x.want)], 'Explain in detail, line by line, what the program does and what\'s wrong with it. But don\'t show me the repaired code, because I want to find it by myself.']),
  });
  // a program to predict, after the prediction. k: what really happens
  const run = (c, x, k) => ({ code: k === 'compile' ? '' : x.code, lab: true, ask: some([`This program is from an exercise about ${from(c)}, where I had to predict what happens${x.tests ? ' when I run cargo test' : ''}. ${me}`, fence(x.code), [k === 'prints' ? block('It prints:', x.out || 'nothing') : k === 'compile' ? block('It doesn\'t compile. The compiler says:', x.text) : k === 'panic' ? block('It compiles, but it panics:', x.text) : block('The tests say:', x.out)], 'Explain in detail, line by line, what the program does and why this happens.']) });
  // an error from the collection. code: a small program that has it
  const error = (x, code) => ({ code: code || '', ask: some([`I met this error of the Rust compiler${x.says ? '' : `: "${plain(x.name)}"`}. ${me}`, (x.says || /^E\d/.test(x.id)) && fence(`error${/^E\d/.test(x.id) ? `[${x.id}]` : ''}${x.says ? ': ' + x.says : ''}`, ''), [code && `A small program that has it:\n\n${fence(code)}`], 'Explain to me in detail what this error means, why Rust has this rule, how programs usually run into it, and the ways to repair it, each with a small example.']) });
  return { pair, scene, quiz, fix, run, error };
};
