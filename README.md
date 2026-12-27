# The Rust Book in twenty-one videos

**[Open the course](https://amanagr.github.io/rust-book-videos/)**

A companion to [The Rust Programming Language, Brown University edition](https://rust-book.cs.brown.edu), for people who know another language and want to read and write Rust. All 21 chapters are explained out loud while the page draws the pictures, and each one ends with a quiz. It takes 2 hours and 42 minutes in all.

- The page draws the pictures itself, so they fit any screen. On a phone, each one gets a layout of its own, with larger text.
- There are 336 questions, some of them tricky. A question that you miss comes back at the end in a second version, and the two take turns until you get one right. Your answers stay in your browser.
- In some chapters, you can also repair broken programs, right on the page. Run sends your code to the [Rust Playground](https://play.rust-lang.org), and you see what the compiler says.
- Many examples come from [boq](https://github.com/zulip/boq), Zulip's event server in Rust, as of 24 December 2026.

This is an unofficial companion. The pictures, the spoken words and the questions were written with Claude, and the voice is computer-made. The Rust examples were checked with the compiler, but mistakes are still possible.

## How it works

It's a plain web page without a build step. To try a change, serve this folder with any web server, for example `npx serve`.

- `index.html`: the page, with the player and the quiz.
- `scenes/chNN.js`: what a chapter says and draws, scene by scene. `at('some words')` is the moment the voice says them, and `scenes/chNN.json` holds the time of every word.
- `stage.js`, `stage.css`: draw a scene for a given moment. `upright.js` arranges the same things for a phone.
- `data.json`: the parts, captions, links and questions.
- `lab.js`, `lab.css`: the code editor. `lab/chNN.json` holds the programs to repair, and `lab/chNN.known.json` what the compiler says about their likely versions, for when the Playground doesn't answer.
- `voice/chNN.mp4`: the voice, with an empty picture. A phone keeps its screen on for a film, but not for a sound.

Space plays and pauses, the arrow keys jump 10 seconds, `f` fills the screen, and `t` gives a wide view.

## Credits

- The course follows [The Rust Programming Language](https://doc.rust-lang.org/book/) by Steve Klabnik, Carol Nichols and Chris Krycho, with contributions from the Rust community, in the [edition](https://github.com/cognitive-engineering-lab/rust-book) of the Cognitive Engineering Lab at Brown University. Some examples are from the book (MIT or Apache-2.0).
- The code from boq is under the Apache License 2.0. Some of it is shortened.
- Fonts: Fira Sans, Fira Mono and Noto Sans Devanagari, under the SIL Open Font License 1.1.
- The voice was made with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M).

The license texts are in `licenses/`.
