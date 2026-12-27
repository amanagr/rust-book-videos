// stage.js: draws one scene of a chapter. Nothing here has a clock of its own: run(t) sets the whole picture for the moment t.
// A scene is drawn on a stage of 1920 x 1080. Every drawn thing is also kept as an "item" (what it is, its elements, when it shows),
// so that upright.js can put the same things in a different order for a phone.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(t,a,b)=>b<=a?(t>=a?1:0):clamp((t-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k;
const eio=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,eo=k=>1-Math.pow(1-k,3),eob=k=>1+2.5*Math.pow(k-1,3)+1.5*Math.pow(k-1,2);
const INF=1e9,N=v=>+v.toFixed(2);
const TONES={main:'#FFC933',read:'#8DF0C6',accent:'#FF8F70',second:'#FFFFFF',sky:'#A9D4FF',ink:'#12133A',lamp:'#FFE9B0'};
const SHADE={main:'#a17c12',read:'#4c9c7b',accent:'#a9503a',second:'#a9acd6',sky:'#6489b3',ink:'#07071c'};
const h=(tag,cls='',style='',text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(style)e.style.cssText=style;if(text!=null)e.textContent=text;return e};
// a style is written only when it changes, because all of this happens for every frame
const css=(e,k,v)=>{const c=e._css||(e._css={});if(c[k]!==v)e.style[k]=c[k]=v};
const vis=(e,o)=>{o=o<.004?0:o>.996?1:+o.toFixed(3);css(e,'opacity',o);css(e,'visibility',o?'visible':'hidden')};

// ---------- backdrop: painted blocks of memory, lit from the upper left
const BASE={cobalt:[44,57,201],plum:[139,29,110],pine:[10,106,86],clay:[163,60,23]};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(c,k,a=1)=>{const t=k<0?0:255,m=Math.abs(k);return`rgba(${c.map(v=>Math.round(v+(t-v)*m)).join(',')},${a})`};
function paintBack(set,seed,W=1920,H=1080){
  const cv=h('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),b=BASE[set],r=rng(seed);
  c.fillStyle=mix(b,0);c.fillRect(0,0,W,H);let g=c.createLinearGradient(0,0,W*.5,H);g.addColorStop(0,mix(b,.13,.8));g.addColorStop(1,mix(b,-.28,.7));c.fillStyle=g;c.fillRect(0,0,W,H);
  c.lineCap='round';for(let i=0;i<260;i++){const x=r()*W,y=r()*H,l=160+r()*440;c.strokeStyle=mix(b,(r()-.5)*.55,.06);c.lineWidth=14+r()*34;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+(r()-.5)*30,x+l,y+(r()-.5)*20);c.stroke()}
  const top=H-54,sh=(k)=>b.map(v=>clamp(v*(1+k),0,255));
  for(let x=-60-r()*90;x<W;){const bw=190+r()*190,bh=66+r()*96,y=top-bh+22,k=-.16+r()*.2,col=sh(k);
    c.fillStyle=mix(b,-.5,.28);c.beginPath();c.roundRect(x+22,y+16,bw,bh,28);c.fill();c.fillStyle=mix(sh(k-.3),0);c.beginPath();c.roundRect(x,y,bw,bh,28);c.fill();
    const f=c.createLinearGradient(x,y,x+bw,y+bh);f.addColorStop(0,mix(col,.13));f.addColorStop(1,mix(col,-.1));c.fillStyle=f;c.beginPath();c.roundRect(x,y,bw,bh-20,28);c.fill();
    c.save();c.beginPath();c.roundRect(x,y,bw,bh-20,28);c.clip();for(let i=0;i<20;i++){c.strokeStyle=mix(col,(r()-.4)*.5,.1);c.lineWidth=8+r()*18;const yy=y+r()*bh;c.beginPath();c.moveTo(x-20,yy);c.lineTo(x+bw+20,yy+(r()-.5)*24);c.stroke()}c.fillStyle='rgba(255,233,176,.22)';c.fillRect(x,y,bw,6);c.restore();x+=bw+12}
  g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,mix(b,-.36));g.addColorStop(1,mix(b,-.56));c.fillStyle=g;c.fillRect(0,top,W,H-top);c.fillStyle='rgba(255,233,176,.26)';c.fillRect(0,top,W,5);
  g=c.createRadialGradient(300,-40,0,300,-40,1050);g.addColorStop(0,'rgba(255,233,176,.2)');g.addColorStop(1,'rgba(255,233,176,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  g=c.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,H*1.15);g.addColorStop(0,'rgba(18,19,58,0)');g.addColorStop(1,'rgba(18,19,58,.3)');c.fillStyle=g;c.fillRect(0,0,W,H);return cv;
}
// each backdrop is painted once and then copied
const BACKS={};const backdrop=(set,W,H)=>{const k=`${set} ${W} ${H}`,own=BACKS[k]||(BACKS[k]=paintBack(set,7,W,H)),cv=h('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(own,0,0);return cv};

// ---------- code colouring. breaks: where a long line goes on in a new row, as [offset, spaces in front]
const KW=/^(as|async|await|break|const|continue|crate|dyn|else|enum|extern|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|type|unsafe|use|where|while|def|import|class|function|true|false)$/;
function paintCode(e,s,breaks){
  e.textContent='';let at=0;const B=[...breaks||[]];
  for(const m of s.matchAll(/\/\/.*|#\[.*?\]|b?"(?:[^"\\]|\\.)*"|b?'(?:[^'\\]|\\.)'|'[a-z_]+|[A-Za-z_]\w*!?|\d[\d_.]*\d|\d|\s+|./gu)){
    let p=m[0],k='';if(p.startsWith('//'))k='c';else if(p.startsWith('#['))k='c';else if(/^b?"/.test(p)||/^b?'.*'$/.test(p))k='s';else if(p[0]==="'"&&p.length>1)k='l';else if(KW.test(p))k='k';else if(/^\d/.test(p))k='n';else if(/!$/.test(p))k='m';
    while(B.length&&B[0][0]<at+p.length){const[o,sp]=B.shift(),cut=o-at,a=p.slice(0,cut);if(a)e.append(h('span',k,'',a));e.append('\n'+' '.repeat(sp));p=p.slice(cut);at=o;p=k==='c'||k==='s'?p:p.replace(/^ +/,x=>(at+=x.length,''))}
    if(p)e.append(h('span',k,'',p));at=m.index+m[0].length}
}

// ---------- one scene
// size: how large the stage is. Left out, it's the computer's 1920 x 1080
function makeStage(root,sc,tm,prev,size){
  root.textContent='';const D=tm.dur,{W=1920,H=1080}=size||{};
  const back=h('div','layer');root.append(back);if(prev&&prev!==sc.set)back.append(backdrop(prev,W,H));const nw=backdrop(sc.set,W,H);back.append(nw);
  const L=h('div','layer');root.append(L);const run=[],fx=[];
  if(prev&&prev!==sc.set)run.push(t=>{const k=eio(seg(t,0,.7));css(nw,'clipPath',k>=1?'none':`inset(0 ${N(100-k*100)}% 0 0)`)});
  run.push(t=>{const k=t>D-.3&&!sc.keep?1-seg(t,D-.3,D-.02):1;css(L,'opacity',N(k))});
  // the voice: the moment at which these words are spoken
  const at=(s,off=0,nth=1)=>{let i=-1;for(let n=0;n<nth;n++){i=tm.text.indexOf(s,i+1);if(i<0)throw Error(`"${s}" is not in the words of ${sc.id}`)}let best=0;for(const[o,w]of tm.words){if(o>i)break;best=w}return best+off};
  // ----- items. Parts of a bigger thing (the cells of a heap, the slots of a frame) belong to that thing
  const items=[];let own=null;
  const item=(kind,els,a=0,b=INF,o={})=>{els=[].concat(els);for(const e of els)e._own=own||true;if(own){own.els.push(...els);return{...o,kind:own.kind,els:own.els}}const it={kind,els,a,b:b??INF,...o};for(const e of els)e._own=it;items.push(it);return it};
  const within=(it,f)=>{const was=own;own=it;try{return f()}finally{own=was}};
  const X={g:L,D,at,on:f=>run.push(f),fx:(name,t,v=1)=>fx.push([name,t,v]),run:t=>{for(const f of run)f(t)},fxs:fx,items,sc,layer:L,up:!!size&&W<H}; // up: drawn for a phone held upright
  const add=(e,p=L)=>{p.append(e);return e};X.add=add;
  if(sc.sec){const e=h('div','sec','',sc.sec);L.append(e);item('sec',e);if(prev!==sc.set)run.push(t=>vis(e,seg(t,.3,.7)));}
  // keys: [time, {x,y,o,s,g,r,lift}, seconds]. States add up.
  const put=(e,keys,{pop=true}={})=>{e.classList.add('a');let acc={x:0,y:0,o:1,s:1,g:0,r:0,lift:0};const K=keys.map(([a,s={},d=.6])=>({a,d,s:acc={...acc,lift:0,...s}}));
    const st=(i,t)=>{const B=K[i];if(!i)return B.s;const A=st(i-1,B.a),k=eio(seg(t,B.a,B.a+B.d)),o={};for(const n in B.s)o[n]=lerp(A[n]??0,B.s[n],k);o.y-=Math.sin(k*Math.PI)*B.s.lift;return o};
    run.push(t=>{let i=-1;while(i+1<K.length&&t>=K[i+1].a)i++;if(i<0)return vis(e,0);const v=st(i,t);let{o,s}=v;if(pop&&!i||pop&&t<K[0].a+.45){const q=seg(t,K[0].a,K[0].a+.45);o*=Math.min(1,q*3);s*=lerp(.72,1,eob(q))}
      css(e,'transform',`translate(${N(v.x)}px,${N(v.y)}px)${v.r?` rotate(${N(v.r)}deg)`:''}${Math.abs(s-1)>.001?` scale(${N(s*100)/100})`:''}`);css(e,'filter',v.g>.01?`grayscale(${N(v.g)}) brightness(${N(1-v.g*.42)})`:'none');vis(e,o)});return K};
  const fade=(e,a=.3,b=INF,dy=22)=>{run.push(t=>{const k=eo(seg(t,a,a+.4)),q=1-seg(t,b,b+.28);vis(e,k*q);css(e,'transform',k<1?`translateY(${N((1-k)*dy)}px)`:'none')});return e};
  // f draws a group in the area [x,y,w,h]. It keeps its shape on a phone. place: where it counts as standing, if not there
  X.group=([x,y,w,hh],a,b,f,place)=>{const it=item('group',[],a,b,{r:[x,y,x+w,y+hh],place});within(it,f);return it};
  X.raw=(e,a,b)=>{add(e);item('raw',e,a,b);return e}; // something hand-made, shown from a to b
  X.put=(e,keys,o)=>{const K=put(e,keys,o);if(!e._own)item('mover',e,K[0].a,INF,{K});return e};
  X.fade=(e,a=.3,b=INF,dy)=>{if(!e._own)item('raw',e,a,b);return fade(e,a,b,dy)};
  const heads=[];X.head=(text,a=.25)=>{const e=add(h('div','head','',text)),i=heads.length;heads.push(a);item('head',e,a);run.push(t=>{const b=heads[i+1]??INF,k=eo(seg(t,a,a+.4)),q=1-seg(t,b-.25,b);vis(e,k*q);css(e,'transform',k<1?`translateY(${N((1-k)*20)}px)`:'none')})};
  X.text=(text,x,y,{w=1700,size=44,a=.3,b,tone,bold=600,align='left',mono,lh=1.25}={})=>{const e=add(h('div',mono?'mono':'',`position:absolute;left:${x}px;top:${y}px;width:${w}px;font-size:${size}px;line-height:${lh};font-weight:${bold};text-align:${align};white-space:pre-line;${tone?'color:'+TONES[tone]:''}`,text));item('text',e,a,b,{text,x,y,w,size,align,mono,lh});return fade(e,a,b)};
  // ----- code
  X.code=(lines,{x=110,y=230,w,size=38,file,a=.3,b,lh=1.5}={})=>{
    if(typeof lines==='string')lines=lines.replace(/^\n|\s+$/g,'').split('\n');const cw=size*.6,LH=size*lh;w??=Math.ceil(Math.max(...lines.map(s=>s.length))*cw+70);
    const box=add(h('div','panel code',`position:absolute;left:${x}px;top:${y}px;width:${w}px`));if(file)box.append(h('div','file','',file));
    const top=y+24+(file?50.4:0),left=x+34;
    const ls=lines.map((s,i)=>{const l=h('div','cl',`font-size:${size}px;height:${LH}px;line-height:${LH}px`),bg=h('div','bg'),tx=h('div','tx');paintCode(tx,s||' ');l.append(bg,tx);box.append(l);return{l,bg,tx,s,hi:[],dim:[],sub:[],show:null}});
    const it=item('code',box,a,b,{x,y,w,size,lh,file,ls,marks:[],top,left,cw,LH});fade(box,a,b);const H=24+(file?50.4:0)+lines.length*LH+28;
    const c={box,x,y,w,h:H,r:x+w,b:y+H,it,ly:i=>top+(i+.5)*LH,pos:(i,sub,end)=>{const s=ls[i].sub.length?ls[i].sub.at(-1)[1]:ls[i].s;const k=typeof sub==='number'?sub:s.indexOf(sub);if(k<0)throw Error(`"${sub}" not in line ${i}: ${s}`);return[left+(k+(end&&typeof sub==='string'?sub.length:0))*cw,top+(i+.5)*LH]},
      hi:(i,a,b=INF,tone='main')=>{for(const j of[].concat(i))ls[j].hi.push([a,b,tone]);return c},
      only:(is,a,b=INF)=>{ls.forEach((l,j)=>{if(![].concat(is).includes(j))l.dim.push([a,b])});return c},
      show:(i,a)=>{for(const j of[].concat(i))ls[j].show=a;return c},
      sub:(i,a,text)=>{ls[i].sub.push([a,text]);return c},
      mark:(i,sub,a,b=INF,tone='main',pad=5)=>{const[lx,ly]=c.pos(i,sub);const e=add(h('div','mk',`left:${lx-pad-x-0}px;top:${ly-LH/2+2-y}px;width:${sub.length*cw+pad*2}px;height:${LH-4}px;border-color:${TONES[tone]}`),box);it.marks.push({e,i,s:ls[i].sub.length?ls[i].sub.at(-1)[1]:ls[i].s,col:Math.round((lx-left)/cw),n:sub.length,pad});run.push(t=>{const k=eo(seg(t,a,a+.3))*(1-seg(t,b,b+.25));vis(e,k);css(e,'transform',k<1?`scale(${N(1.12-.12*k)})`:'none')});return c}};
    for(const l of ls)run.push(t=>{let k=0,tone='main';for(const[a,b,n]of l.hi){const q=Math.min(seg(t,a,a+.25),1-seg(t,b,b+.25));if(q>k){k=q;tone=n}}css(l.bg,'background',k?TONES[tone]:'none');css(l.bg,'opacity',N(k*.27));css(l.l,'boxShadow',k>.02?`inset ${N(k*9)}px 0 0 ${TONES[tone]}`:'none');
      let d=0;for(const[a,b]of l.dim)d=Math.max(d,Math.min(seg(t,a,a+.3),1-seg(t,b,b+.3)));let o=1-.66*d;if(l.show!=null)o*=seg(t,l.show,l.show+.3);
      let s=l.s;for(const[a,x]of l.sub){if(t>=a)s=x;o*=1-Math.max(0,1-Math.abs(t-a)/.18)}if(l.now!==s){if(l.now!==undefined||s!==l.s)paintCode(l.tx,(it.slim?.(s)??s)||' ',it.breaks?.(s));l.now=s}css(l.tx,'opacity',N(o))});
    return c};
  X.term=(lines,{x=110,y=230,w,size=36,a=.3,b,step=.35,file='Terminal'}={})=>{const c=X.code(lines,{x,y,w,size,file,a,b});c.it.term=true;[...c.box.querySelectorAll('.cl')].forEach((l,i)=>{const tx=l.querySelector('.tx'),s=lines[i]??'';tx.textContent=s||' ';tx.style.color=s.startsWith('$')?TONES.main:/^error|panicked/.test(s)?TONES.accent:'#fff';c.show(i,a+.25+i*step)});return c};
  X.err=(lines,{x=110,y=700,w,size=36,a,b}={})=>{lines=[].concat(lines);w??=Math.ceil(Math.max(...lines.map(s=>s.length))*size*.6+66);const e=add(h('div','errp',`position:absolute;left:${x}px;top:${y}px;width:${w}px;font-size:${size}px;line-height:1.4`));lines.forEach(s=>e.append(errLine(s)));item('err',e,a,b,{lines,x,y,w,size});fade(e,a,b);fx.push(['no',a,1]);return{x,y,w,r:x+w,b:y+42+lines.length*size*1.4,h:42+lines.length*size*1.4}};
  // ----- verdict: drawn tick or cross, always with words
  X.verdict=(ok,text,x,y,{a,b,size=46}={})=>{const e=add(h('div','',`position:absolute;left:${x}px;top:${y}px;display:flex;align-items:center;gap:20px;font-size:${size}px;font-weight:700;color:${ok?TONES.read:TONES.accent}`)),s=size*1.3;e.innerHTML=`<svg style="flex:none" width="${s}" height="${s}" viewBox="0 0 60 60"><circle cx="30" cy="30" r="29" fill="${ok?TONES.read:TONES.accent}"/><path d="${ok?'M16 31l10 10 18-21':'M19 19l22 22M41 19l-22 22'}" fill="none" stroke="#12133A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;e.append(h('span','',"",text));item('verdict',e,a,b,{x,y,size});fade(e,a,b);fx.push([ok?'yes':'no',a,1]);return e};
  // ----- shapes
  X.box=(x,y,w,hh,{a=.3,b,tone,name,sub,size=40,ss=34,mono=true,align='center'}={})=>{const e=add(h('div',tone?'':'dark',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;display:flex;flex-direction:column;justify-content:center;align-items:${align==='center'?'center':'flex-start'};text-align:${align};gap:6px;padding:10px 24px;border-radius:24px;${tone?`background:${TONES[tone]};color:#12133A;box-shadow:0 11px 0 ${SHADE[tone]}`:''}`));if(name!=null)e.append(h('div',mono?'mono':'',`font-size:${size}px;line-height:1.2;font-weight:${mono?500:700};white-space:pre-line`,name));for(const s of[].concat(sub??[]))e.append(h('div','',`font-size:${ss}px;line-height:1.2`,s));item('box',e,a,b,{x,y,w,h:hh,size,ss,mono,name,sub});fade(e,a,b);return{el:e,x,y,w,h:hh,cx:x+w/2,cy:y+hh/2,r:x+w,b:y+hh}};
  X.cell=(text,w,hh,keys,{size=40,tone='second'}={})=>{const e=add(h('div','cellv',`width:${w}px;height:${hh}px;font-size:${size}px;background:${TONES[tone]};box-shadow:0 8px 0 ${SHADE[tone]}`,text));return X.put(e,keys)};
  // from p to q. c1 and c2 are the two points that bend the line
  X.arrow=(p,q,{a=.3,b=INF,tone='second',bow=0,d=.5,wd=7,dead,dash,head=true,vert,hv}={})=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',1920);s.setAttribute('height',1080);s.style.cssText='position:absolute;left:0;top:0;overflow:visible';s.innerHTML='<path fill="none" stroke-linecap="round"/><path/><circle r="11"/>';add(s);const[P,Q,C]=s.children,[x1,y1]=p,[x2,y2]=q,dx=vert?0:Math.max(60,Math.abs(x2-x1)*.45)*Math.sign(x2-x1||1),dy=vert?(y2-y1)*.5:0;
    const g={p:[x1,y1],q:[x2,y2],c1:[x1+dx+(vert?bow:0),y1+dy+(vert?0:bow)],c2:[x2-dx+(vert?bow:0),y2-dy+(vert?0:bow)],k:1};if(hv){const up=y2<y1?1:-1;g.c1=[x1+(x2-x1)*.55,y1+bow];g.c2=[x2,y2+up*Math.max(60,Math.abs(y2-y1)*.7)]}
    const B=u=>{const v=1-u,f=i=>v*v*v*g.p[i]+3*v*v*u*g.c1[i]+3*v*u*u*g.c2[i]+u*u*u*g.q[i];return[f(0),f(1)]};
    item('arrow',s,a,b,{g,head,vert,hv,bow,wd});let shown;
    run.push(t=>{const k=t>=b?0:eio(seg(t,a,a+d));if(k<.01)return vis(s,0);vis(s,1-seg(t,b-.2,b));const off=dead!=null&&t>=dead,key=k+(off?'x':'')+g.k;if(shown===key)return;shown=key;const col=off?TONES.accent:TONES[tone];let D='';for(let i=0;i<=24;i++){const[x,y]=B(k*i/24);D+=(i?'L':'M')+N(x)+' '+N(y)}const[ex,ey]=B(k),[fx,fy]=B(Math.max(0,k-.04)),an=Math.atan2(ey-fy,ex-fx)*180/Math.PI;P.setAttribute('d',D);P.setAttribute('stroke',col);P.setAttribute('stroke-width',wd*g.k);P.setAttribute('stroke-dasharray',dash||off?'4 18':'none');Q.setAttribute('d',head?'M16 0L-14 -17L-7 0L-14 17Z':'');Q.setAttribute('fill',col);Q.setAttribute('transform',`translate(${N(ex)} ${N(ey)}) rotate(${N(an)})${g.k!==1?` scale(${N(g.k)})`:''}`);C.setAttribute('cx',g.p[0]);C.setAttribute('cy',g.p[1]);C.setAttribute('fill',col)})};
  X.bar=(x,y,w,hh,text,{a,d=.6,b,tone='main',size=34}={})=>{const e=add(h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:14px;background:${TONES[tone]};color:#12133A;font-size:${size}px;font-weight:700;display:flex;align-items:center;justify-content:center;white-space:nowrap`,text));item('bar',e,a,b,{x,y,w,h:hh,size,text});run.push(t=>{const k=eio(seg(t,a,a+d));vis(e,(k>0?1:0)*(b?1-seg(t,b,b+.3):1));css(e,'clipPath',k<1?`inset(0 ${N(100-100*k)}% 0 0 round 14px)`:'none')});return e};
  X.vbar=(x,y,w,hh,{a,d=.6,b,tone='main'}={})=>{const e=add(h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:12px;background:${TONES[tone]}`));item('bar',e,a,b,{x,y,w,h:hh});run.push(t=>{const k=eio(seg(t,a,a+d));vis(e,(k>0?1:0)*(b?1-seg(t,b,b+.3):1));css(e,'clipPath',k<1?`inset(0 0 ${N(100-100*k)}% 0 round 12px)`:'none')});return e};
  // ----- permission keys
  const PT={R:'read',W:'main',O:'accent',F:'sky'};
  X.keycap=(ch,s)=>add(h('div','tile',`width:${s}px;height:${s}px;font-size:${N(s*.56)}px;background:linear-gradient(160deg,color-mix(in srgb,${TONES[PT[ch]]} 70%,#fff),${TONES[PT[ch]]} 55%);box-shadow:0 ${N(s*.11)}px 0 ${SHADE[PT[ch]]},0 ${N(s*.18)}px ${N(s*.2)}px rgba(8,8,30,.4)`,ch));
  X.tile=(ch,s,keys)=>X.put(X.keycap(ch,s),keys);
  // rows of names, each with a place for R, W and O
  X.perms=(rows,{x,y,s=78,nw=230,gap=30,a=.3,b,letters='RWO'}={})=>{const g=s*.2,rh=s+gap,w=nw+letters.length*(s+g)+34,H=rows.length*rh+34;const box=add(h('div','dark',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${H}px`)),it=item('perms',box,a,b,{r:[x,y,x+w,y+H]});fade(box,a,b);const xs=c=>x+nw+letters.indexOf(c)*(s+g)+14,ys=i=>y+20+i*rh;const T=rows.map(()=>({})),ns=[];
    rows.forEach((n,i)=>{const e=h('div','mono',`position:absolute;left:28px;top:${20+i*rh}px;height:${s}px;line-height:${s}px;font-size:40px;white-space:pre`,n);box.append(e);ns.push(e);for(const c of letters){box.append(h('div','slot',`position:absolute;left:${xs(c)-x}px;top:${ys(i)-y}px;width:${s}px;height:${s}px`));const k=X.keycap(c,s);k.classList.add('a');within(it,()=>item('',k));T[i][c]=[];run.push(t=>{let v=0,ta=0;for(const[u,on]of T[i][c])if(t>=u){v=on;ta=u}const q=seg(t,ta,ta+.4),any=T[i][c].some(z=>t>=z[0]),was=any&&!v;const o=v?Math.min(1,q*3):was?1-eo(q):0,sc=v?lerp(.5,1,eob(q)):1,dy=v?0:was?eo(q)*46:0;vis(k,o*(b?1-seg(t,b,b+.28):1));css(k,'transform',`translate(${N(xs(c))}px,${N(ys(i)+dy)}px) scale(${N(sc*100)/100})`)})}});
    const p={x,y,w,h:H,r:x+w,b:y+H,at:(i,c)=>[xs(c)+s/2,ys(i)+s/2],set:(i,str,t)=>{for(const c of letters){const on=str.includes(c)?1:0,l=T[i][c].at(-1);if((l?l[1]:0)!==on)T[i][c].push([t,on])}return p},
      need:(i,str,t,u=INF)=>{for(const c of str){const e=add(h('div','',`position:absolute;left:${xs(c)-8}px;top:${ys(i)-8}px;width:${s+16}px;height:${s+16}px;border:6px solid #fff;border-radius:24px`));within(it,()=>item('',e));run.push(q=>{const v=T[i][c].filter(z=>q>=z[0]).at(-1),has=v&&v[1];css(e,'borderColor',has?'#fff':TONES.accent);const k=eo(seg(q,t,t+.3))*(1-seg(q,u,u+.25));vis(e,k);const sh=!has&&q>t+.3&&q<t+.9?Math.sin((q-t)*34)*7*(1-seg(q,t+.3,t+.9)):0;css(e,'transform',`translateX(${N(sh)}px)`)})}return p}};return p};
  // ----- memory: frames on the stack, things on the heap
  X.zone=(x,y,w,hh,name,a=.3,b)=>{const e=add(h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:28px;background:rgba(18,19,58,.34);border:3px solid rgba(255,255,255,.2)`));e.append(h('div','','position:absolute;left:26px;top:14px;font-size:34px;font-weight:700;color:#FFE9B0',name));item('zone',e,a,b,{x,y,w,h:hh,name});return fade(e,a,b)};
  X.frame=(name,rows,{x,y,w=420,vw=150,rh=78,a=.3,b,size=36}={})=>{const H=62+rows.length*rh+14,e=add(h('div','dark',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${H}px`)),it=item('frame',e,a,b,{r:[x,y,x+w,y+H]});e.append(h('div','mono','position:absolute;left:24px;top:14px;font-size:32px;color:#aeb2e6',name));fade(e,a,b);const yy=i=>62+i*rh;
    const N0=rows.map((r,i)=>{const[n,ra]=[].concat(r);const l=h('div','mono',`position:absolute;left:28px;top:${yy(i)}px;line-height:${rh-14}px;font-size:${size}px;white-space:pre`,n);e.append(l);const s=h('div','slot',`position:absolute;left:${w-vw-20}px;top:${yy(i)}px;width:${vw}px;height:${rh-14}px;border-radius:14px`);e.append(s);if(ra!=null)run.push(t=>{const k=seg(t,ra,ra+.3);vis(l,k);vis(s,k)});return{l,s}});
    const f={x,y,w,h:H,b:y+H,r:x+w,slot:i=>({x:x+w-vw-20,y:y+yy(i),w:vw,h:rh-14}),mid:i=>[x+w-20-vw/2,y+yy(i)+(rh-14)/2],
      val:(i,text,a,{to,tone='second',size:z=36,from}={})=>{const s=f.slot(i);const k=h('div','cellv',`width:${s.w}px;height:${s.h-6}px;font-size:${z}px;background:${TONES[tone]};box-shadow:0 6px 0 ${SHADE[tone]}`,text);add(k);const end=to!=null?[[to,{o:0},.3]]:b!=null?[[b,{o:0},.28]]:[];X.put(k,from?[[a,{x:from.x,y:from.y}],[a+.15,{x:s.x,y:s.y,lift:40},.8],...end]:[[a,{x:s.x,y:s.y}],...end]);return k},
      gone:(i,t,text='moved',u)=>{const s=f.slot(i);run.push(q=>{const k=seg(q,t,t+.3);css(N0[i].l,'color',k?`rgba(255,255,255,${N(1-.55*k)})`:'#fff')});const e2=add(h('div','',`position:absolute;left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:600;color:#c9ccf5`,text));within(it,()=>item('',e2));fade(e2,t,u??b,0);return f},
      ptr:(i,q,o={})=>{X.arrow(f.mid(i),q,{b,...o});return f}};return f};
  // a run of heap cells; free(t) empties them
  X.heap=(cells,{x,y,cw=70,ch=70,a=.3,b,size=36,label,tone='second',gap=8,step=0}={})=>{cells=[...cells];const W=cells.length*(cw+gap)-gap,it=item('heap',[],a,b,{r:[x,y-(label?50:0),x+W,y+ch+7],n:cells.length,cw,ch,gap,x,y});const es=cells.map((c,i)=>{const hole=h('div','slot',`position:absolute;left:${x+i*(cw+gap)}px;top:${y}px;width:${cw}px;height:${ch}px;border-radius:12px`);add(hole);const e=add(h('div','cellv',`width:${cw}px;height:${ch}px;font-size:${size}px;background:${TONES[tone]};box-shadow:0 7px 0 ${SHADE[tone]}`,c));e.classList.add('a');within(it,()=>item('',[hole,e]));return{e,hole,i}});const o={x,y,w:W,h:ch,r:x+W,left:[x-14,y+ch/2],top:[x+W/2,y-14],cell:i=>[x+i*(cw+gap)+cw/2,y+ch/2],under:i=>[x+i*(cw+gap)+cw/2,y+ch+24],over:i=>[x+i*(cw+gap)+cw/2,y-16],ups:[],freeAt:INF,free:t=>{o.freeAt=t;within(it,()=>X.text('freed',x,y+ch+12,{a:t+.1,b,size:34,tone:'accent',w:300}));if(it.kind==='heap')it.r[3]=y+ch+56;return o},set:(i,t,text)=>{o.ups.push([i,t,text]);return o}};
    for(const{e,hole,i}of es)run.push(t=>{const s=a+i*step,q=seg(t,s,s+.4),end=b?1-seg(t,b,b+.28):1,f=seg(t,o.freeAt,o.freeAt+.4);let tx=cells[i],pulse=0;for(const[j,u,x2]of o.ups)if(j===i&&t>=u){tx=x2;pulse=Math.max(pulse,1-Math.abs(seg(t,u,u+.4)*2-1))}if(e._tx!==tx){e._tx=tx;if(e.textContent!==tx)e.textContent=tx}vis(e,Math.min(1,q*3)*end*(1-f));vis(hole,Math.min(1,q*3)*end);css(e,'transform',`translate(${x+i*(cw+gap)}px,${N(y+f*30)}px) scale(${N(lerp(.6,1,eob(q))+pulse*.12)})`)});
    if(label)it.label=within(it,()=>X.text(label,x,y-50,{a,b,size:34,w:900}));return o};
  // ----- time to think
  X.think=(a,b,y=960)=>{const e=add(h('div','',`position:absolute;left:110px;top:${y}px;width:1700px;height:66px;border-radius:18px;background:rgba(18,19,58,.75);overflow:hidden`)),f=h('div','','position:absolute;inset:0;background:#FFC933;transform-origin:0 50%');e.append(f,h('div','','position:absolute;left:24px;top:11px;font-size:36px;line-height:1.2;font-weight:700;color:#12133A;background:#FFC933;padding:0 14px;border-radius:10px','Your turn. Pause here if you like.'));item('think',e,a,b);fade(e,a,b);run.push(t=>{css(f,'transform',`scaleX(${N((1-seg(t,a+.3,b))*100)/100})`)})};
  X.title=(num,title,sub)=>{const it=item('title',[],.15);within(it,()=>{const c=add(h('div','',`position:absolute;left:0;top:0;width:430px;height:410px;border-radius:72px;background:linear-gradient(160deg,#ffdf80,#FFC933 55%);box-shadow:0 36px 0 #a17c12,0 74px 70px rgba(8,8,30,.45);display:flex;align-items:center;justify-content:center;font-size:${num.length>1?230:290}px;font-weight:700;color:#12133A`,num));item('',c);it.K=put(c,[[.15,{x:130,y:270}]]);X.text(title,650,300,{a:.45,size:112,w:1200,bold:700,lh:1.04});X.text(sub,654,300+(title.length>19?250:140),{a:.9,size:46,w:1140,bold:400})})};
  X.recap=(list,ts)=>{const it=item('recap',[],ts[0],INF,{rows:[]});within(it,()=>list.forEach((s,i)=>{const y=240+i*(list.length>4?142:168),n=add(h('div','tile',`width:104px;height:104px;font-size:58px;background:linear-gradient(160deg,#ffdf80,#FFC933 55%);box-shadow:0 12px 0 #a17c12`,i+1+''));item('',n);const K=put(n,[[ts[i],{x:114,y}]]);const e=add(h('div','',`position:absolute;left:262px;top:${y}px;width:1540px;height:112px;display:flex;align-items:center;font-size:48px;line-height:1.16;font-weight:600`,s));item('',e);it.rows.push({n,K,e});fade(e,ts[i]+.12)}))};
  const up=size&&W<H,title=up&&sc.phone?.head||sc.head;if(title)X.head(title);
  if(up&&sc.up)sc.up(X,at);else sc.build(X,at);
  if(up)upright(X,W,H);return X;
}
// a line of a compiler message: its code (error[E0382]) stands out
const errLine=s=>{const m=/^(error\[E\d+\]:?|error:|warning:)(.*)$/.exec(s),d=h('div');if(m)d.append(h('span','','font-weight:500;background:#12133A;color:#FF8F70;border-radius:8px;padding:2px 10px;margin:0 2px 0 -10px',m[1].replace(/:$/,'')),h('span','',m[2]?'':'',(m[1].endsWith(':')?':':'')+m[2]));else d.textContent=s;return d};
let CH={scenes:[]};const CHAPTERS={};
function chapter(o){CHAPTERS[o.num]=CH={...o,scenes:[]}}
function scene(id,o,words,build,up){CH.scenes.push({id,...o,words,build,up})}
