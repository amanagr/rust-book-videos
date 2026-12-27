'use strict';
// shot.js: SHOT(stage) makes a picture of a scene, exactly as it stands.
// The scenes are HTML, and a browser makes a picture of HTML when it's inside of an SVG image. Such an image can't load anything, so the styles and the fonts have to be in it.
const SHOT = async root => {
  const W = parseFloat(root.style.width), H = parseFloat(root.style.height), out = document.createElement('canvas'), g = out.getContext('2d'); out.width = W; out.height = H;
  // The backdrop is a canvas already. While its colour changes there are two, and the second one is cut off on its right
  for (const cv of root.querySelectorAll('canvas')) { const cut = /inset\(0\S* ([\d.]+)%/.exec(cv.style.clipPath), w = W * (1 - (cut ? cut[1] : 0) / 100); if (w > 0) g.drawImage(cv, 0, 0, w, H, 0, 0, w, H) }
  // Everything else, without what can't be seen at this moment
  const copy = root.cloneNode(true); for (const e of [...copy.querySelectorAll('*')]) if (e.localName === 'canvas' || e.style.visibility === 'hidden') e.remove(); copy.style.background = 'none';
  // The fonts. The ones for other alphabets only if this scene has such letters
  const css = await fetch('stage.css').then(r => r.text()), RULE = /@font-face\{[^}]*\}/g, letters = [...copy.textContent], part = (rule, name) => new RegExp(name + ':([^;}]+)').exec(rule)?.[1];
  const inside = range => letters.find(l => range.split(',').some(p => { const [a, b = a] = p.trim().slice(2).split('-').map(x => parseInt(x, 16)), n = l.codePointAt(0); return n >= a && n <= b }));
  const fonts = css.match(RULE).map(rule => ({ rule, range: part(rule, 'unicode-range') })).map(f => ({ ...f, letter: f.range ? inside(f.range) : 'M' })).filter(f => f.letter);
  const data = url => fetch(url).then(r => { if (!r.ok) throw Error(url); return r.blob() }).then(b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b) }));
  const rules = await Promise.all(fonts.map(async ({ rule }) => { const url = /url\(([^)]+)\)/.exec(rule)[1]; return rule.replace(url, await data(url)) }));
  // Below the stage stands one letter in every font. Some browsers need a moment for the fonts of such an image: when all these letters can be seen, the fonts are there
  const S = 40, div = (style, text) => { const e = document.createElement('div'); e.setAttribute('style', style); if (text) e.textContent = text; return e }, page = div(`position:relative;width:${W}px;height:${H + S}px`), look = document.createElement('style');
  look.textContent = rules.join('') + css.replace(RULE, ''); page.append(look, copy, ...fonts.map((f, i) => div(`position:absolute;left:${i * S}px;top:${H}px;width:${S}px;height:${S}px;overflow:hidden;color:#fff;font:${parseInt(part(f.rule, 'font-weight'))} 34px/40px ${part(f.rule, 'font-family')}`, f.letter)));
  const img = new Image(), there = new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(Error('no image')) });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H + S}"><foreignObject width="${W}" height="${H + S}">${new XMLSerializer().serializeToString(page)}</foreignObject></svg>`); await there;
  const strip = document.createElement('canvas'), t = strip.getContext('2d', { willReadFrequently: true }), w = strip.width = S * fonts.length; strip.height = S;
  const ready = () => { t.clearRect(0, 0, w, S); t.drawImage(img, 0, H, w, S, 0, 0, w, S); return fonts.every((_, i) => t.getImageData(i * S, 0, S, S).data.some((v, k) => k % 4 === 3 && v > 60)) };
  for (const end = performance.now() + 3000; !ready() && performance.now() < end;) await new Promise(r => setTimeout(r, 40));
  g.drawImage(img, 0, 0, W, H, 0, 0, W, H); return out;
};
