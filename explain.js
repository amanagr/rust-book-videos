'use strict';
// "Explain with Google": a link that opens Google in a new tab, with the question asked already. The page calls EXPLAIN with its helpers and gets link(address), and the addresses.
// Below the video, Google gets a picture of the video, as it stands at that moment. In Safari, and everywhere else on the page, it gets the code as text.

// For a picture, Google shows an empty page in Safari, but the code as text works there. All browsers on an iPhone are Safari inside, so this asks who made the inside
const SAFARI = /^Apple/.test(navigator.vendor);

// The normal Google search. Its AI mode answers in more detail, but when a link brings the question along, it can wait for some seconds and then ask if it may go on. Google's box takes about 2000 characters, so a part in brackets is left out, the last one first, if there's more.
// A minus right before a word tells Google to leave out what has that word, and also turns off the answer from its AI. So the ones in code, as in --release or -5, become another sign that looks the same. Around a name there are no quotes, because Google would look for exactly these words
const GOOGLE = parts => {
  const P = parts.filter(x => x && (!Array.isArray(x) || x[0])), text = () => P.flat().join('\n\n');
  for (let i = P.length; i-- && text().length > 2000;) if (Array.isArray(P[i])) P.splice(i, 1);
  return 'https://www.google.com/search?q=' + encodeURIComponent(text().replace(/(^|\s)(--?)(?=[\p{L}\p{N}])/gu, (m, a, b) => a + '\u2011'.repeat(b.length))).replace(/%20/g, '+');
};

const PLAIN = s => s.replace(/[“”‘’]/g, '\''), ME = 'I\'m new to Rust.';

// What can be read at the moment u of a scene: the code, panel by panel, from top to bottom, then what's in the terminal, and then what the compiler says. items: everything that the scene draws. pictures.mjs uses this one and the next one, too
const PANELS = (items, u) => {
  const now = items.filter(x => u >= x.a && u < x.b), kind = file => /^(output|terminal|the (folder|project|text)|standard error|contents|you type|what the panic|\{:)/i.test(file) ? 'text' : /python|^C\+\+$|cargo\.(toml|lock)|\.yml/i.test(file) ? 'other' : 'rust';
  const code = now.filter(x => x.kind === 'code').sort((a, b) => !!a.term - !!b.term || a.y - b.y || a.x - b.x).map(x => ({ kind: x.term ? 'terminal' : kind((x.file || '').trim()), text: x.ls.map(l => l.sub.filter(([a]) => u >= a).at(-1)?.[1] ?? l.s).join('\n').replace(/^\n+|\s+$/g, '') }));
  return [...code, ...now.filter(x => x.kind === 'err').map(x => ({ kind: 'error', text: x.lines.join('\n') }))];
};
// The question that goes with the picture. topic: the heading, for a picture without code
const ABOUT = (panels, topic) => {
  const has = k => panels.some(x => x.kind === k);
  return has('rust') || has('other') ? `Explain this ${has('other') ? '' : 'Rust '}code in detail, line by line${has('error') ? ', and the error' : ''}` : has('terminal') ? 'Explain in detail what happens in this terminal' : `Explain this picture about Rust in detail: ${topic}`;
};
// The same question with the code as text. n: the chapter, title: its name, head: the heading of this part, ask: what ABOUT says, text: the code, said: what the voice says in this part, for one without code
const WORDS = ({ n, title, head, ask, text, said }) => {
  const from = `chapter ${n} of The Rust Book`, name = s => PLAIN(s).replace(/"/g, '\''), end = s => /[.?!]$/.test(s) ? s : s + '.';
  text = text.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\s+$/g, ''); // a panel can still be empty at that moment
  if (/^Explain this picture/.test(ask) && text) ask = text.startsWith('error') ? 'Explain in detail what this error of the Rust compiler means' : 'Explain this output in detail, line by line'; // words to read, but no code
  return GOOGLE(text
    ? [`${ME} ${ask}. It's from a video about ${from}${head ? `, under the heading: ${end(name(head))}` : '.'}${text.includes('…') ? ' The sign … stands for something that was left out.' : ''}`, text]
    : [head ? `${ME} Explain this part of a video about ${from} in detail, with small examples in code: ${end(name(head))}` : `${ME} Explain what ${from} (${name(title)}) is about, in detail, with small examples in code.`, [said && `This is what the video says there: ${name(said)}`]]);
};

const EXPLAIN = h => {
  // Google fetches a picture by its address. On the public site lies one for every moment of the videos. The link below the video leads to a small page there, which finds the right one and goes on to Google with it
  const SENDER = 'google.html';
  // get makes the address. It's made again at the moment when somebody is about to use the link, because the code or the picture may be another one by then
  const link = get => { const a = h.el('a', 'Explain with Google', 'tell'); a.aim = () => { a.href = get() }; a.target = '_blank'; a.rel = 'noopener noreferrer'; for (const e of ['pointerdown', 'focus', 'click']) a.addEventListener(e, a.aim); a.aim(); return a };
  // c: chapter, s: scene, t: the moment in it, of: how long the scene is, tall: the height of the picture on a phone that's held upright
  const picture = (c, s, t, of, tall) => `${SENDER}#c=${c}&s=${s}&t=${t.toFixed(2)}&of=${of.toFixed(2)}${tall ? `&h=${tall}` : ''}`;
  // ---------- the questions with code as text
  const block = (what, text) => `${what}\n${text.replace(/\s+$/, '')}`;
  // a question of a quiz, after the answer. O: the order of its options, pick: the one that was chosen
  const quiz = (z, O, pick) => {
    const name = j => 'ABCD'[O.indexOf(j)], r = name(z.right), why = `why answer ${r} is right and the others are wrong${pick != null && pick !== z.right ? `. I picked ${name(pick)}` : ''}`;
    return GOOGLE([z.code ? `${ME} Explain this code to me in detail, line by line, and then ${why}.` : `${ME} Explain to me in detail, with small examples in code, ${why}.`, z.code, PLAIN(z.ask), O.map((j, at) => `${'ABCD'[at]}: ${PLAIN(z.opts[j])}`).join('\n')]);
  };
  // a program to fix. r: what came out of it, if that's known. done: it works now
  const heard = (r, want) => !r ? '' : r.kind === 'compile' ? block('The compiler says:', r.text) : r.kind === 'panic' ? block('It compiles, but it panics:', r.text) : r.kind === 'other' ? `${block('It prints:', r.out || 'nothing')}\n\n${block('But it should print:', want)}` : r.kind === 'slow' ? 'It compiles, but it never ends.' : r.out ? block('It compiles, but this is what comes out:', r.out) : '';
  const fix = (x, code, r, done) => GOOGLE(done
    ? [`${ME} Explain to me in detail, line by line, how this Rust program works, and what was wrong before I changed it.`, code, [block('Before, it was like this:', x.code)], [`The task was: ${PLAIN(x.task)}`]]
    : [`${ME} I have to repair this Rust program by hand, as an exercise. Explain to me in detail, line by line, what it does and what's wrong with it. But don't show me the repaired code, because I want to find it by myself.`, `The task: ${PLAIN(x.task)}`, code, [heard(r, x.want)]]);
  // a program to predict, after the prediction. k: what really happens
  const run = (x, k) => GOOGLE([`${ME} Explain to me in detail, line by line, what this Rust program does, and why ${k === 'compile' ? 'it doesn\'t compile' : k === 'panic' ? 'it panics' : x.tests ? 'cargo test says this' : 'it prints this'}.`, x.code, [k === 'compile' ? block('The compiler says:', x.text) : k === 'panic' ? block('It says:', x.text) : x.tests ? block('The tests say:', x.out) : block('It prints:', x.out || 'nothing')]]);
  // an error from the collection. code: a small program that has it
  const error = (x, code) => { const E = /^E\d/.test(x.id) ? `error[${x.id}]` : 'error'; return GOOGLE([`${ME} Explain this error of the Rust compiler to me in detail: what it means, why Rust has this rule, how programs usually run into it, and the ways to repair it, each with a small example.`, x.says ? `${E}: ${x.says}` : `${E} (${PLAIN(x.name)})`, [code && block('A small program that has it:', code)]]) };
  return { link, picture, quiz, fix, run, error };
};
