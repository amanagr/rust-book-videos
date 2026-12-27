'use strict';
// "Explain with Google": a link that opens Google in a new tab, with the question asked already. The page calls EXPLAIN with its helpers and gets link(address), and the addresses.
// Below the video, Google gets a picture of the video, as it stands at that moment. Everywhere else, it gets the code as text.

// Google in its AI mode, which answers a question about code. The normal search reads only the first words of a long one. Google's box takes about 2000 characters, so a part in brackets is left out, the last one first, if there's more
const GOOGLE = parts => {
  const P = parts.filter(x => x && (!Array.isArray(x) || x[0])), text = () => P.flat().join('\n\n');
  for (let i = P.length; i-- && text().length > 2000;) if (Array.isArray(P[i])) P.splice(i, 1);
  return 'https://www.google.com/search?udm=50&q=' + encodeURIComponent(text()).replace(/%20/g, '+');
};

// What's in the picture at the moment u of a scene: the code, panel by panel, from top to bottom, then what's in the terminal, and then what the compiler says
const PANELS = (items, u) => {
  const now = items.filter(x => u >= x.a && u < x.b), kind = file => /^(output|terminal|the (folder|project|text)|standard error|contents|you type|what the panic|\{:)/i.test(file) ? 'text' : /python|^C\+\+$|cargo\.(toml|lock)|\.yml/i.test(file) ? 'other' : 'rust';
  const code = now.filter(x => x.kind === 'code').sort((a, b) => !!a.term - !!b.term || a.y - b.y || a.x - b.x).map(x => ({ kind: x.term ? 'terminal' : kind((x.file || '').trim()), text: x.ls.map(l => l.sub.filter(([a]) => u >= a).at(-1)?.[1] ?? l.s).join('\n').replace(/^\n+|\s+$/g, '') }));
  return [...code, ...now.filter(x => x.kind === 'err').map(x => ({ kind: 'error', text: x.lines.join('\n') }))];
};
// The question that goes with the picture
const ABOUT = panels => {
  const has = k => panels.some(x => x.kind === k);
  return has('rust') || has('other') ? `Explain this ${has('other') ? '' : 'Rust '}code in detail, line by line${has('error') ? ', and the error' : ''}` : has('terminal') ? 'Explain in detail what happens in this terminal' : 'Explain this picture about Rust in detail';
};

const EXPLAIN = h => {
  // Google takes a picture only from a form, and on claude.ai a page may open links, but not send forms. So the link below the video leads to a small page on the public site: it draws the same picture again, and sends it to Google
  const SENDER = 'google.html';
  // get makes the address. It's made again at the moment when somebody is about to use the link, because the code or the picture may be another one by then
  const link = get => { const a = h.el('a', 'Explain with Google', 'tell'); a.aim = () => { a.href = get() }; a.target = '_blank'; a.rel = 'noopener noreferrer'; for (const e of ['pointerdown', 'focus', 'click']) a.addEventListener(e, a.aim); a.aim(); return a };
  // c: chapter, s: scene, t: the moment in it, of: how long the scene is, tall: the height of the picture on a phone that's held upright
  const picture = (c, s, t, of, tall) => `${SENDER}#c=${c}&s=${s}&t=${t.toFixed(2)}&of=${of.toFixed(2)}${tall ? `&h=${tall}` : ''}`;
  // ---------- the questions with code as text
  const plain = s => s.replace(/[“”]/g, '"').replace(/[‘’]/g, '\''), me = 'I\'m new to Rust.', block = (what, text) => `${what}\n${text.replace(/\s+$/, '')}`;
  // a question of a quiz, after the answer. O: the order of its options, pick: the one that was chosen
  const quiz = (z, O, pick) => {
    const name = j => 'ABCD'[O.indexOf(j)], r = name(z.right), why = `why answer ${r} is right and the others are wrong${pick != null && pick !== z.right ? `. I picked ${name(pick)}` : ''}`;
    return GOOGLE([z.code ? `${me} Explain this code to me in detail, line by line, and then ${why}.` : `${me} Explain to me in detail, with small examples in code, ${why}.`, z.code, plain(z.ask), O.map((j, at) => `${'ABCD'[at]}: ${plain(z.opts[j])}`).join('\n')]);
  };
  // a program to fix. r: what came out of it, if that's known. done: it works now
  const heard = (r, want) => !r ? '' : r.kind === 'compile' ? block('The compiler says:', r.text) : r.kind === 'panic' ? block('It compiles, but it panics:', r.text) : r.kind === 'other' ? `${block('It prints:', r.out || 'nothing')}\n\n${block('But it should print:', want)}` : r.kind === 'slow' ? 'It compiles, but it never ends.' : r.out ? block('It compiles, but this is what comes out:', r.out) : '';
  const fix = (x, code, r, done) => GOOGLE(done
    ? [`${me} Explain to me in detail, line by line, how this Rust program works, and what was wrong before I changed it.`, code, [block('Before, it was like this:', x.code)], [`The task was: ${plain(x.task)}`]]
    : [`${me} I have to repair this Rust program by hand, as an exercise. Explain to me in detail, line by line, what it does and what's wrong with it. But don't show me the repaired code, because I want to find it by myself.`, `The task: ${plain(x.task)}`, code, [heard(r, x.want)]]);
  // a program to predict, after the prediction. k: what really happens
  const run = (x, k) => GOOGLE([`${me} Explain to me in detail, line by line, what this Rust program does, and why ${k === 'compile' ? 'it doesn\'t compile' : k === 'panic' ? 'it panics' : x.tests ? 'cargo test says this' : 'it prints this'}.`, x.code, [k === 'compile' ? block('The compiler says:', x.text) : k === 'panic' ? block('It says:', x.text) : x.tests ? block('The tests say:', x.out) : block('It prints:', x.out || 'nothing')]]);
  // an error from the collection. code: a small program that has it
  const error = (x, code) => { const E = /^E\d/.test(x.id) ? `error[${x.id}]` : 'error'; return GOOGLE([`${me} Explain this error of the Rust compiler to me in detail: what it means, why Rust has this rule, how programs usually run into it, and the ways to repair it, each with a small example.`, x.says ? `${E}: ${x.says}` : `${E} (${plain(x.name)})`, [code && block('A small program that has it:', code)]]) };
  return { link, picture, quiz, fix, run, error };
};
