'use strict';
// qr.js : a QR code as rows of dark and light squares. It follows the QR Code generator of Project Nayuki (https://www.nayuki.io/page/qr-code-generator-library),
// Copyright (c) Project Nayuki, MIT License: licenses/qrcodegen.txt in https://github.com/amanagr/rust-book-videos. qr.mjs compares the two

// QR(text): text is plain ASCII. A long number at its end takes less room than letters would. -> {size, dark(x, y), version, level}, or null if it's too long
const QR = text => {
  // for the levels L, M and Q: how many bytes of each block are for repairs, and how many blocks there are, for the versions 1 to 40
  const FIX = ['7 10 15 20 26 18 20 24 30 18 20 24 26 30 22 24 28 30 28 28 28 28 30 30 26 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30', '10 16 26 18 24 16 18 22 22 26 30 22 22 24 24 28 28 26 26 26 26 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28', '13 22 18 26 18 24 18 22 20 24 28 26 24 20 30 24 28 28 26 30 28 30 30 30 30 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30'].map(s => s.split(' ').map(Number));
  const PIECES = ['1 1 1 1 1 2 2 2 2 4 4 4 4 4 6 6 6 6 7 8 8 9 9 10 12 12 12 13 14 15 16 17 18 19 19 20 21 22 24 25', '1 1 1 2 2 4 4 4 5 5 5 8 9 9 10 10 11 13 14 16 17 17 18 20 21 23 25 26 28 29 31 33 35 37 38 40 43 45 47 49', '1 1 2 2 4 4 6 6 8 8 8 10 12 16 12 17 16 18 21 20 23 23 25 27 29 34 34 35 38 40 43 45 48 51 53 56 59 62 65 68'].map(s => s.split(' ').map(Number));
  const raw = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36 } return n >> 3 }; // all bytes of a version
  const room = (v, l) => raw(v) - FIX[l][v - 1] * PIECES[l][v - 1]; // the ones that are free for the text

  // the text as bits: first the letters, then the digits
  const number = /\d*$/.exec(text)[0], digits = number.length > 9 ? number : '', words = text.slice(0, text.length - digits.length);
  const bits = v => {
    const B = [], put = (n, len) => { for (let i = len - 1; i >= 0; i--) B.push(n >>> i & 1) }, wide = v < 10 ? 0 : v < 27 ? 1 : 2;
    if (words) { put(4, 4); put(words.length, wide ? 16 : 8); for (const c of words) put(c.charCodeAt(0), 8) }
    if (digits) { put(1, 4); put(digits.length, 10 + 2 * wide); for (const d of digits.match(/\d{1,3}/g)) put(+d, d.length * 3 + 1) }
    return B;
  };
  let version = 1, B; for (; ; version++) { if (version > 40) return null; if ((B = bits(version)).length <= room(version, 0) * 8 && words.length < (version < 10 ? 256 : 65536)) break }
  let level = 0; while (level < 2 && B.length <= room(version, level + 1) * 8) level++; // more repairs, where they cost nothing
  const free = room(version, level) * 8; for (let i = Math.min(4, free - B.length); i > 0; i--) B.push(0); while (B.length % 8) B.push(0);
  const data = Array.from({ length: free / 8 }, (_, i) => i * 8 < B.length ? B.slice(i * 8, i * 8 + 8).reduce((n, b) => n << 1 | b, 0) : (i - B.length / 8) % 2 ? 17 : 236);

  // the bytes for repairs (Reed and Solomon), block by block, and all blocks mixed
  const times = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 285; z ^= (y >>> i & 1) * x } return z };
  const len = FIX[level][version - 1], many = PIECES[level][version - 1], total = raw(version), short = many - total % many, part = Math.floor(total / many);
  const by = Array(len).fill(0); by[len - 1] = 1; for (let i = 0, root = 1; i < len; i++, root = times(root, 2)) for (let j = 0; j < len; j++) by[j] = times(by[j], root) ^ (j + 1 < len ? by[j + 1] : 0);
  const blocks = []; for (let i = 0, at = 0; i < many; i++) {
    const d = data.slice(at, at += part - len + (i < short ? 0 : 1)), r = Array(len).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); by.forEach((c, j) => { r[j] ^= times(c, f) }) }
    if (i < short) d.push(null); blocks.push([...d, ...r]);
  }
  const all = blocks[0].flatMap((_, i) => blocks.map(b => b[i])).filter(b => b != null);

  // the fixed parts of the picture: M holds 1 for dark, own marks what isn't text
  const size = version * 4 + 17, M = Array.from({ length: size }, () => Array(size).fill(0)), own = M.map(r => r.slice()), set = (x, y, on) => { M[y][x] = on ? 1 : 0; own[y][x] = 1 };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let b = -4; b < 5; b++) for (let a = -4; a < 5; a++) { const d = Math.max(Math.abs(a), Math.abs(b)); if (x + a >= 0 && x + a < size && y + b >= 0 && y + b < size) set(x + a, y + b, d !== 2 && d !== 4) }
  const n = version > 1 ? Math.floor(version / 7) + 2 : 0, step = Math.floor((version * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, spots = n ? [6, ...Array.from({ length: n - 1 }, (_, i) => size - 7 - (n - 2 - i) * step)] : [];
  spots.forEach((x, i) => spots.forEach((y, j) => { if (!(!i && !j || !i && j === n - 1 || i === n - 1 && !j)) for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) set(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1) }));
  const sign = mask => { // the level and the mask, twice
    const d = [1, 0, 3][level] << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 1335; const b = (d << 10 | r) ^ 21522, at = i => b >>> i & 1;
    for (let i = 0; i < 6; i++) set(8, i, at(i)); set(8, 7, at(6)); set(8, 8, at(7)); set(7, 8, at(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, at(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, at(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, at(i)); set(8, size - 8, 1);
  };
  sign(0); if (version > 6) { let r = version; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 7973; const b = version << 12 | r; for (let i = 0; i < 18; i++) { const x = size - 11 + i % 3, y = Math.floor(i / 3); set(x, y, b >>> i & 1); set(y, x, b >>> i & 1) } }
  // the text, in a line that goes up and down in pairs of columns
  let i = 0; for (let right = size - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) { const x = right - j, y = right + 1 & 2 ? v : size - 1 - v; if (!own[y][x] && i < all.length * 8) { M[y][x] = all[i >>> 3] >>> 7 - (i & 7) & 1; i++ } } }

  // one of eight patterns goes over the text: the one that leaves the fewest large areas, and nothing that looks like a corner
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!own[y][x] && !MASK[m](x, y)) M[y][x] ^= 1 };
  const cost = () => {
    let c = 0, dark = 0; const line = f => {
      let run = 0, last = 0; const H = [0, 0, 0, 0, 0, 0, 0], push = r => { if (!H[0]) r += size; H.pop(); H.unshift(r) }, corners = () => { const k = H[1], core = k > 0 && H[2] === k && H[3] === k * 3 && H[4] === k && H[5] === k; return (core && H[0] >= k * 4 && H[6] >= k ? 1 : 0) + (core && H[6] >= k * 4 && H[0] >= k ? 1 : 0) };
      for (let p = 0; p < size; p++) if (f(p) === last) { run++; if (run === 5) c += 3; else if (run > 5) c++ } else { push(run); if (!last) c += corners() * 40; last = f(p); run = 1 }
      if (last) { push(run); run = 0 } push(run + size); c += corners() * 40;
    };
    for (let k = 0; k < size; k++) { line(p => M[k][p]); line(p => M[p][k]) }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { dark += M[y][x]; if (x && y && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x] && M[y][x] === M[y - 1][x - 1]) c += 3 }
    return c + (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10;
  };
  let best = 0, least = Infinity; for (let m = 0; m < 8; m++) { flip(m); sign(m); const c = cost(); if (c < least) { least = c; best = m } flip(m) }
  flip(best); sign(best); return { size, version, level, mask: best, dark: (x, y) => !!M[y][x] };
};
