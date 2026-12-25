// upright.js: the same scene on a phone held upright. The scene is drawn as for a computer first. Then its parts are taken apart,
// put below one another in reading order, and each part gets as wide as the phone allows, so that its text stays large.
//
// The words used here. Unit: one thing that can be placed (a code panel, a box, a heap with its cells). Leaf: units that keep their
// places relative to each other, only closer together. Column: parts below one another. Turn: parts that share a place because one
// is gone before the next appears.
function upright(X,W,H){
  const M=24,IW=W-2*M,P=X.sc.phone||{},L=X.layer; // P: what a scene wants differently on a phone
  const meet=(u,v)=>Math.min(u.b,v.b)-Math.max(u.a,v.a)>.35;
  const px=(e,o)=>{for(const k in o)e.style[k]=typeof o[k]==='number'?N(o[k])+'px':o[k]};

  // ---------- the parts that always have the same place
  const get=k=>X.items.filter(i=>i.kind===k);let top=30;
  for(const i of get('sec')){px(i.els[0],{left:M+6,top,fontSize:33,width:IW-12});}
  if(get('sec').length)top+=46;const heads=get('head');for(const i of heads)px(i.els[0],{left:M+6,top,width:IW-12,fontSize:58,textWrap:'balance'});
  if(heads.length)top+=Math.max(...heads.map(i=>i.els[0].offsetHeight));
  const think=get('think');for(const i of think)px(i.els[0],{left:M,top:H-M-66-16,width:IW});
  const floor=H-M-(think.length?90:12);

  for(const i of get('title')){const[tile,big,small]=i.els,s=.78,k=i.K[0].s;i.K[0].s={...k,x:M+6+215*s-215,y:top+70+205*s-205,s};px(big,{left:M+6,top:top+70+410*s+92,width:IW-12,fontSize:102});const y=top+70+410*s+92+big.offsetHeight+22;px(small,{left:M+6,top:y,width:IW-12,fontSize:42});top=y+small.offsetHeight+10}
  for(const i of get('recap')){for(const r of i.rows)px(r.e,{left:M+142,width:IW-146,height:'auto',fontSize:47,lineHeight:'1.2'});const hs=i.rows.map(r=>Math.max(96,r.e.offsetHeight)),more=X.items.some(o=>['box','text','code'].includes(o.kind))?190:0,free=H-M-40-more-(top+34)-hs.reduce((a,b)=>a+b,0),gap=Math.min(64,free/hs.length);let y=top+34+Math.min(60,Math.max(0,free-gap*(hs.length-1))*.3);
    i.rows.forEach((r,j)=>{const c=y+hs[j]/2;px(r.e,{top:c-r.e.offsetHeight/2});r.K[0].s={...r.K[0].s,x:M+6+44-52,y:c-52-4,s:.86};y+=hs[j]+gap});if(more)top=y-34}

  // ---------- units
  const U=[],RIGID={frame:1,heap:1,perms:1,raw:1,spot:1,group:1};
  const unit=(it,r,a,b,o={})=>{const u={it,kind:it.kind,x0:r[0],y0:r[1],x1:r[2],y1:r[3],r,a,b,on:[],...o};u.w=u.x1-u.x0;u.h=u.y1-u.y0;U.push(u);return u};
  const box=e=>[e.offsetLeft,e.offsetTop,e.offsetLeft+e.offsetWidth,e.offsetTop+e.offsetHeight];
  for(const it of X.items){const e=it.els[0];
    if(it.kind==='text'){e.style.width='max-content';it.full=e.offsetWidth+2;e.style.maxWidth=it.w+'px';const w=it.nat=Math.min(it.w,it.full),hh=e.offsetHeight,x=it.align==='center'?it.x+(it.w-w)/2:it.align==='right'?it.x+it.w-w:it.x;e.style.maxWidth='none';const like=it.align!=='left'&&X.items.some(i=>i.kind==='box'&&Math.abs(i.x-it.x)<14&&Math.abs(i.x+i.w-it.x-it.w)<14);unit(it,like?[it.x,it.y,it.x+it.w,it.y+hh]:[x,it.y,x+w,it.y+hh],it.a,it.b)}
    else if(it.kind==='verdict'){e.style.width='max-content';it.full=it.nat=e.offsetWidth+4;unit(it,box(e),it.a,it.b)}
    else if(it.r){const[x,y]=it.place||it.r,u=unit(it,[x,y,x+it.r[2]-it.r[0],y+it.r[3]-it.r[1]],it.a,it.b);u.r=it.r}
    else if(['code','err','box','zone','bar','raw'].includes(it.kind))unit(it,box(e),it.a,it.b)}
  // a thing that moves rests at places. A place on another thing goes with that thing, any other is a unit of its own
  const inside=(p,u,d=8)=>p[0]>u.x0-d&&p[0]<u.x1+d&&p[1]>u.y0-d&&p[1]<u.y1+d,size=u=>u.w*u.h;
  const under=(p,a,b,skip)=>U.filter(u=>u!==skip&&['frame','heap','perms','code','box','err'].includes(u.kind)&&inside(p,u)&&Math.min(u.b,b)-Math.max(u.a,a)>.05).sort((u,v)=>size(u)-size(v))[0];
  const movers=get('mover').map(it=>{const e=it.els[0],w=e.offsetWidth,hh=e.offsetHeight;return{it,e,w,h:hh,rest:it.K.map((k,i)=>{const b=it.K[i+1]?.a??INF,c=[k.s.x+w/2,k.s.y+hh/2];return{k,c,a:k.a,b,u:k.s.o>.05?under(c,k.a,b):null}})}});
  const curve=(g,u)=>{const v=1-u,f=i=>v*v*v*g.p[i]+3*v*v*u*g.c1[i]+3*v*u*u*g.c2[i]+u*u*u*g.q[i];return[f(0),f(1)]};
  const onArrow=(p,a,b,d)=>{let best=null;for(const it of get('arrow')){if(Math.min(it.b,b)-Math.max(it.a,a)<.1)continue;for(let i=1;i<24;i++){const c=curve(it.g,i/24),k=Math.hypot(c[0]-p[0],c[1]-p[1]);if(k<d&&(!best||k<best.k))best={k,it,at:i/24}}}return best};
  for(const m of movers){let last=null;for(const r of m.rest){if(r.u||r.k.s.o<=.05)continue;if(r.on=onArrow(r.c,r.a,r.b,46))continue;if(last&&Math.hypot(last.c[0]-r.c[0],last.c[1]-r.c[1])<6){r.u=last.u;last.u.b=r.b;continue}
    const sw=m.w*r.k.s.s,sh=m.h*r.k.s.s;r.u=unit({kind:'spot',els:[]},[r.c[0]-sw/2,r.c[1]-sh/2,r.c[0]+sw/2,r.c[1]+sh/2],r.a,r.b);last=r}}
  for(const m of movers)for(const r of m.rest)if(!r.u&&!r.on)r.u=[...U].sort((u,v)=>away(r.c,u)-away(r.c,v))[0];
  function away(p,u){return Math.hypot(Math.max(u.x0-p[0],0,p[0]-u.x1),Math.max(u.y0-p[1],0,p[1]-u.y1))}

  // ---------- what lies on a rigid thing goes with it
  for(const u of U){if(!['text','raw','bar','verdict','box'].includes(u.kind))continue;const c=U.filter(v=>v!==u&&(RIGID[v.kind]&&v.kind!=='raw'&&v.kind!=='spot')&&meet(u,v)&&size(v)>size(u)*.9&&cover(u,v)>.55).sort((a,b)=>size(a)-size(b))[0];if(c){u.ride=c;c.on.push(u)}}
  function cover(u,v){const w=Math.min(u.x1,v.x1+16)-Math.max(u.x0,v.x0-16),hh=Math.min(u.y1,v.y1+16)-Math.max(u.y0,v.y0-16);return w>0&&hh>0?w*hh/size(u):0}
  let F=U.filter(u=>!u.ride); // free units: these get placed

  // ---------- arrows: which units they join
  const arrows=get('arrow').map(it=>{const f=p=>{const c=F.filter(u=>Math.min(u.b,it.b)-Math.max(u.a,it.a)>.1).map(u=>[away(p,u)+(u.kind==='zone'||u.kind==='text'?30:0),size(u),u]).sort((a,b)=>Math.abs(a[0]-b[0])>3?a[0]-b[0]:a[1]-b[1])[0];return c&&c[0]<90?c[2]:null};return{it,p:it.g.p,q:it.g.q,u:f(it.g.p),v:f(it.g.q)}});
  // a few words next to an arrow stay next to it
  for(const t of F){if(t.kind!=='text'||t.w>430||/\n/.test(t.it.text))continue;const c=[(t.x0+t.x1)/2,(t.y0+t.y1)/2];let best=null;
    for(const r of arrows){if(!r.u||!r.v||r.u===r.v||r.u===t||r.v===t||Math.min(r.it.b,t.b)-Math.max(r.it.a,t.a)<.5||Math.abs(r.it.a-t.a)>1.2)continue;for(let i=4;i<=20;i++){const p=curve(r.it.g,i/24),k=Math.hypot(Math.max(t.x0-p[0],0,p[0]-t.x1),Math.max(t.y0-p[1],0,p[1]-t.y1));if(k<64&&(!best||k<best.k))best={k,r}}}
    if(best&&!F.some(u=>u!==t&&u.kind!=='zone'&&meet(u,t)&&away(c,u)<8)){t.tag=best.r;(best.r.tags||(best.r.tags=[])).push(t)}}
  F=F.filter(u=>!u.tag);
  const joins=(u,v)=>arrows.filter(r=>r.u!==r.v&&(r.u===u&&r.v===v||r.u===v&&r.v===u)),joined=(u,v)=>joins(u,v).length>0,room4=(R,a,b)=>Math.max(a,...R.map(r=>r.tags?Math.max(...r.tags.map(t=>t[b]))+(b==='h'?46:26):0));
  // on a phone a code panel has no free part: what was drawn there goes below the panel
  const shift=(u,d)=>{u.y0+=d;u.y1+=d};
  for(const c of F){if(c.kind!=='code'&&c.kind!=='err')continue;const V=F.filter(v=>v!==c&&v.kind!=='code'&&v.kind!=='spot'&&meet(v,c)&&size(v)<size(c)&&Math.max(0,Math.min(v.x1,c.x1)-Math.max(v.x0,c.x0))*Math.max(0,Math.min(v.y1,c.y1)-Math.max(v.y0,c.y0))>size(v)*.5);if(!V.length)continue;
    const y=Math.min(...V.map(v=>v.y0)),hh=Math.max(...V.map(v=>v.y1))-y+26;for(const u of F)if(u!==c&&!V.includes(u)&&u.y0>=c.y1-14)shift(u,hh);for(const v of V)shift(v,c.y1+13-y)}
  // an arrow that runs beside the code, from one line to another, needs room there
  for(const r of arrows){const c=r.u;if(!c||r.v!==c||c.kind!=='code'||Math.min(r.p[0],r.q[0])<c.x0+c.w*.55)continue;const it=c.it,i=y=>clamp(Math.floor((y-it.top)/it.LH),0,it.ls.length-1),[a,b]=[i(r.p[1]),i(r.q[1])].sort((x,y)=>x-y),n=Math.max(...it.ls.slice(a,b+1).map(l=>l.s.length));r.side=true;if(28+n*.6*33>IW-120)c.gutter=76}

  // words beside a box, at the same height: one row, also when the words need two lines
  for(const t of F){if(t.kind!=='text'&&t.kind!=='verdict')continue;const m=(t.y0+t.y1)/2,b=F.find(b=>b.kind==='box'&&t.h<b.h*1.3&&Math.abs((b.y0+b.y1)/2-m)<16&&(t.x0>=b.x1-4&&t.x0-b.x1<140||b.x0>=t.x1-4&&b.x0-t.x1<140)&&meet(t,b));if(b&&!F.some(u=>u!==t&&u!==b&&u.y0<b.y1&&u.y1>b.y0&&meet(u,t)&&u.x1>Math.min(t.x1,b.x1)&&u.x0<Math.max(t.x0,b.x0))){t.row=true;t.y0=b.y0;t.y1=b.y1}}

  const over=(a0,a1,b0,b1,d=6)=>Math.min(a1,b1)-Math.max(a0,b0)>d,holds=(c,u)=>c!==u&&u.x0>=c.x0-14&&u.x1<=c.x1+14&&u.y0>=c.y0-14&&u.y1<=c.y1+14&&size(c)>size(u);

  // ---------- how small a unit may get. Text keeps its size, so it wraps; long code lines go on in a new row
  let CODE=34,LOW=32,RS=.84,tight=0,join=0;
  const longest=u=>Math.max(...u.it.ls.flatMap(l=>[l.s,...l.sub.map(x=>x[1])]).map(s=>s.length));
  const natural=(e,w='max-content')=>{const was=e.style.width;e.style.width=w;const n=e.offsetWidth;e.style.width=was;return n};
  for(const u of U){const it=u.it,e=it.els[0];
    if(u.kind==='text')u.min=it.nat<=(it.mono?560:340)||/\n/.test(it.text)?it.nat:Math.max(300,it.nat/2.7);
    else if(u.kind==='verdict')u.min=Math.min(it.nat,Math.max(360,it.nat/2));
    else if(u.kind==='code')u.min=null;
    else if(u.kind==='err')u.min=Math.min(u.w,560);
    else if(u.kind==='box'){const s=e.style;s.padding='10px 20px';const n=[...e.children].map((c,i)=>{const was=c.style.whiteSpace;c.style.whiteSpace=/\n/.test(c.textContent)?'pre':'nowrap';c.style.width='max-content';const w=c.offsetWidth;c.style.whiteSpace=was;c.style.width='';return i||!it.mono&&/ /.test(c.textContent)?Math.max(Math.min(w,300),w/2):w});u.min=Math.min(u.w,Math.max(60,...n)+42)}
    else if(u.kind==='zone')u.min=natural(e.firstChild)+56;
    else if(u.kind==='bar')u.min=u.w<60?u.w:Math.min(u.w,(it.text?natural(e):0)+24);
    else if(u.kind==='raw'&&U.some(v=>v!==u&&holds(u,v)&&meet(u,v))){u.holds=true;u.min=[...e.children].reduce((n,c)=>Math.max(n,Math.min(natural(c),300)+60),80)}
    else u.min=null}
  const minW=u=>u.kind==='code'?Math.min(IW,Math.min(u.it.size,CODE)*.6*longest(u)+58+(u.gutter||0)):u.min??(u.on.length||RIGID[u.kind]?u.w*RS:u.w);

  // ---------- leaves: columns and rows of the scene keep their order, only the room between them shrinks
  const lines=(S,a,b)=>{const v=[...new Set(S.flatMap(u=>[u[a],u[b]]))].sort((x,y)=>x-y),at=new Map();let k=-1,last=-INF;const pos=[];for(const x of v){if(x-last>10){k++;pos.push(x);last=x}at.set(x,k)}return{at,pos}};
  // needs: [from line, to line, at least, as drawn]. Gives each line its place; f: how much of the drawn room is kept
  const relax=(pos,needs,f)=>{const o=pos.map(()=>0);for(let r=0;r<pos.length;r++){let moved=false;for(const[i,j,min,was]of needs){const n=o[i]+Math.max(min,was*f);if(n>o[j]+.01){o[j]=n;moved=true}}if(!moved)break}return o};
  const most=(fit,max)=>{if(fit(max))return max;let a=0,b=max;for(let i=0;i<18;i++){const m=(a+b)/2;if(fit(m))a=m;else b=m}return a};
  function across(S,width,stretch){
    const{at,pos}=lines(S,'x0','x1'),needs=[];for(let i=1;i<pos.length;i++)needs.push([i-1,i,0,pos[i]-pos[i-1]]);
    for(const u of S){needs.push([at.get(u.x0),at.get(u.x1),minW(u),u.w]);
      for(const v of S){if(u===v||!meet(u,v))continue;if(holds(u,v)){const a=v.x0-u.x0,b=u.x1-v.x1;needs.push([at.get(u.x0),at.get(v.x0),Math.min(a,20),a],[at.get(v.x1),at.get(u.x1),Math.min(b,20),b])}
        else if(u.x1<=v.x0+6&&over(u.y0,u.y1,v.y0,v.y1)){const g=v.x0-u.x1;needs.push([at.get(u.x1),at.get(v.x0),Math.min(g,joined(u,v)?room4(joins(u,v),88,'w'):26),g])}}}
    const all=needs.filter(n=>n[0]!==n[1]),end=o=>Math.max(...o);if(end(relax(pos,all,0))>width+1)return null;
    const f=most(k=>end(relax(pos,all,k))<=width+.5,stretch?Math.max(1,width/(pos.at(-1)-pos[0]||1)):1),o=relax(pos,all,f);
    return{of:u=>[o[at.get(u.x0)],o[at.get(u.x1)]],width:end(o)}}
  function down(S,X_,f){ // the same from top to bottom, but only for things that are seen together
    const{at,pos}=lines(S,'y0','y1'),needs=[];
    for(const u of S){needs.push([at.get(u.y0),at.get(u.y1),u.nh,['code','err','text','verdict'].includes(u.kind)?0:Math.max(u.h,0)]);
      for(const v of S){if(u===v||!meet(u,v))continue;if(holds(u,v)){const a=v.y0-u.y0,b=u.y1-v.y1;needs.push([at.get(u.y0),at.get(v.y0),u.kind==='raw'?a:Math.min(a,u.kind==='zone'?60:20),a],[at.get(v.y1),at.get(u.y1),Math.min(b,20),b])}
        else if(u.y1<=v.y0+6&&over(...X_.of(u),...X_.of(v))){const g=v.y0-u.y1;const R=joins(u,v);needs.push([at.get(u.y1),at.get(v.y0),R.some(r=>r.tags)?room4(R,76,'h'):Math.min(g,R.length?76:20),g])}
        else if(u.y0<v.y0)needs.push([at.get(u.y0),at.get(v.y0),Math.min(8,v.y0-u.y0),v.y0-u.y0])}}
    const o=relax(pos,needs.filter(n=>n[0]!==n[1]),f);return{of:u=>[o[at.get(u.y0)],o[at.get(u.y1)]],height:Math.max(...o)}}

  // ---------- taking the scene apart
  const cut=(S,a,b,tol)=>{const s=[...S].sort((u,v)=>u[a]-v[a]),out=[];let end=-INF;for(const u of s){if(u[a]>=end-tol)out.push([]);out.at(-1).push(u);end=Math.max(end,u[b])}return out};
  const solid=S=>S.length===1&&['code','err'].includes(S[0].kind);
  function part(S){
    if(S.length===1)return{t:'leaf',S};
    const turns=cut(S,'a','b',.5);
    const flat=S.every(u=>u.kind!=='code'&&u.kind!=='err');
    if(across(S,IW)&&(flat||join>1))return even(S)||(turns.length>1&&!flat?{t:'turn',kids:turns.map(part)}:{t:'leaf',S});
    if(turns.length>1)return{t:'turn',kids:turns.map(part)};
    const rows=glue(cut(S,'y0','y1',10)),cols=glue(cut(S,'x0','x1',10));
    const first=G=>Math.min(...G.map(u=>u.a)),last=G=>Math.max(...G.map(u=>u.a)),inTurn=K=>K.every((G,i)=>!i||first(G)>=last(K[i-1])-.3);
    for(let i=0;i+1<rows.length;i++){const A=[...rows[i],...rows[i+1]];if(rows[i].some(u=>u.kind==='bar'&&u.w>60)&&rows[i+1].some(u=>u.kind==='bar'&&u.w>60)&&!A.some(u=>u.kind==='code'||u.kind==='err')&&across(A,IW)){rows.splice(i,2,A);i--}}
    const plain=A=>!A.some(u=>u.kind==='code'||u.kind==='err'),crossed=K=>arrows.filter(r=>r.u&&r.v&&r.u!==r.v&&K.some(G=>G.includes(r.u))&&K.some(G=>G.includes(r.v))&&!K.some(G=>G.includes(r.u)&&G.includes(r.v))).length;
    for(let i=0;i+1<rows.length;i++){const A=[...rows[i],...rows[i+1]],n=K=>cut(K,'x0','x1',10).length,m=n(A);const x=crossed([rows[i],rows[i+1]]);if(plain(A)&&((m>1&&m===Math.max(n(rows[i]),n(rows[i+1]))||x)&&across(A,IW)||x&&m>1&&!crossed(cut(A,'x0','x1',10)))){rows.splice(i,2,A);i=Math.max(-1,i-2)}}
    if(rows.length===1&&plain(S)&&across(S,IW))return{t:'leaf',S};
    if(rows.length>1&&cols.length>1&&crossed(rows)&&!crossed(cols))return{t:'col',kids:cols.map(part)};
    let K=rows.length>1?rows:cols;if(rows.length>1&&cols.length>1&&!inTurn(rows)&&inTurn(cols)&&!rows.every(G=>G.length>1&&G.some(u=>u.kind==='code')))K=cols;
    if(K.length===1){const g=loose(S);return g?{t:'col',kids:g.map(part)}:{t:'leaf',S,force:true}}
    if(K===cols){const g=grid(S,K);if(g)return g;if(P.order==='time')K=[...K].sort((a,b)=>first(a)-first(b));K=beside(K)}
    return{t:'col',kids:K.map(part)}}
  // boxes of the same width in a row stay equally wide
  function even(S){const n=S.length,w=(IW-18*(n-1))/n;if(n<2||!S.every(u=>u.kind==='box'&&u.w>=300&&Math.abs(u.w-S[0].w)<12)||cut(S,'x0','x1',4).length<n||S.some(u=>minW(u)>w||S.some(v=>joined(u,v))))return null;[...S].sort((a,b)=>a.x0-b.x0).forEach((u,i)=>{u.x0=i*(w+18);u.x1=u.x0+w;u.w=w});return{t:'leaf',S}}
  // boxes that stood in a row and don't fit in one: two or three in a row
  function grid(S,K){const n=K.length;if(n<4||K.some(k=>k.length>1||k[0].kind!=='box')||S.some(u=>S.some(v=>joined(u,v))))return null;const need=Math.max(...S.map(minW)),k=[3,2].find(k=>n%k<1&&need<=(IW-18*(k-1))/k)||(need<=(IW-18)/2?2:0);if(!k)return null;
    const w=(IW-18*(k-1))/k,hh=Math.max(...S.map(u=>u.h));K.flat().forEach((u,i)=>{const last=i===n-1&&n%k,x=(i%k)*(w+18),y=S[0].y0+Math.floor(i/k)*(hh+22);Object.assign(u,{x0:x,x1:last?IW:x+w,y0:y,y1:y+u.h});u.w=u.x1-u.x0});return{t:'leaf',S}}
  // neighbours that an arrow joins, or (join) all that fit
  function beside(K){const G=K.map(k=>[...k]);for(let i=0;i+1<G.length;i++){const A=[...G[i],...G[i+1]],text=A.some(u=>u.kind==='code'||u.kind==='err');if((join>1||!text&&(join||G[i].some(u=>G[i+1].some(v=>joined(u,v)))))&&across(A,IW)){G.splice(i,2,A);i--}}return G}
  // short words right next to a thing (a name in front of cells, a number below one) stay with it
  function glue(K){const G=K.map(k=>[...k]);for(let i=0;i<G.length;i++)for(const j of[i-1,i+1]){if(!G[i]||!G[j]||G[i].length>3)continue;if(G[i].every(u=>u.kind==='text'&&G[j].some(v=>RIGID[v.kind]&&meet(u,v)&&u.x0>=v.x0-24&&u.x1<=v.x1+24&&Math.max(u.y0-v.y1,v.y0-u.y1)<70||u.w<330&&v.kind!=='code'&&v.kind!=='err'&&v.kind!=='text'&&meet(u,v)&&away([(u.x0+u.x1)/2,(u.y0+u.y1)/2],v)<(over(u.x0,u.x1,v.x0,v.x1)?64:u.w/2+95)))){if(!across([...G[i],...G[j]],IW))continue;G[j].push(...G[i]);G.splice(i,1);i--;break}}return G}
  // nothing cuts it cleanly: put the things that touch each other into groups and order these
  function loose(S){const id=new Map(S.map((u,i)=>[u,i])),root=i=>{const u=S[i];return id.get(u)===i?i:root(id.get(u))};for(const u of S)for(const v of S)if(u!==v&&meet(u,v)&&over(u.x0,u.x1,v.x0,v.x1,8)&&over(u.y0,u.y1,v.y0,v.y1,8)){const a=root(S.indexOf(u)),b=root(S.indexOf(v));if(a!==b)id.set(S[a],b)}
    const G=new Map();S.forEach((u,i)=>{const r=root(i);G.set(r,[...G.get(r)||[],u])});const g=[...G.values()];if(g.length<2)return null;const y=K=>Math.min(...K.map(u=>u.y0)),x=K=>Math.min(...K.map(u=>u.x0));return g.sort((a,b)=>Math.abs(y(a)-y(b))>40?y(a)-y(b):x(a)-x(b))}

  // ---------- sizes. Each unit is given a width and tells its height
  // notes behind the code (// …) stand in a column; when a line is too long, the column moves to the left
  const noteAt=s=>{const i=s.indexOf('//');return i>0&&/\S/.test(s.slice(0,i))&&!/["']/.test(s.slice(i))?i:-1},gapAt=s=>{const i=noteAt(s);return i<0?INF:i-s.slice(0,i).trimEnd().length};
  const slim=(s,d)=>{const i=noteAt(s);return d&&i>0?s.slice(0,i-d)+s.slice(i):s};
  const texts=u=>u.it.ls.flatMap(l=>[l.s,...l.sub.map(x=>x[1])]);
  function code(u,w){const it=u.it,T=texts(u),len=d=>Math.max(...T.map(s=>slim(s,d).length)),fits=n=>(w-58)/.6/n,most_=Math.min(...T.map(gapAt))-2;let d=0;if(fits(len(0))<it.size&&most_>0&&most_<INF)d=most_;
    const n=len(d),fs=fits(n)>=it.size?it.size:fits(n)>=LOW?Math.floor(fits(n)*10)/10:Math.min(it.size,CODE),cw=fs*.6,LH=Math.round(fs*[1.46,1.42,1.34,1.3][tight]),max=Math.floor((w-58)/cw+.02),B=s=>rowsOf(slim(s,d),max);
    it.breaks=B;it.slim=s=>slim(s,d);const f=it.els[0],pad=[20,18,14,12][tight];let y=pad+(it.file?44:0);u.fit={fs,cw,LH,max,d,tops:[]};px(f,{padding:`${pad}px 28px ${pad+2}px`});if(it.file)px(f.firstChild,{fontSize:29,marginBottom:9,height:35,overflow:'hidden'});
    for(const l of it.ls){const k=Math.max(1,...[l.s,...l.sub.map(x=>x[1])].map(s=>B(s).length+1)),blank=!l.s.trim()&&!l.sub.length&&tight>0,hh=blank?Math.round(LH*[1,.7,.5,.4][tight]):k*LH;u.fit.tops.push(y);y+=hh;px(l.l,{fontSize:fs,lineHeight:LH,height:hh,margin:'0 -16px',padding:'0 16px'});if(it.term)l.tx.textContent=spread(l.s,B(l.s))||' ';else{paintCode(l.tx,slim(l.s,d)||' ',B(l.s));l.now=undefined}}
    for(const m of it.marks){const[r,c]=spot(m.s,m.col,u.fit),[r2,c2]=spot(m.s,m.col+m.n-1,u.fit),one=r2===r;px(m.e,{left:28+c*cw-m.pad,top:u.fit.tops[m.i]+r*LH+1,width:(one?c2-c+1:Math.max(1,max-c))*cw+m.pad*2,height:LH-2})}
    return y+pad+2}
  // where a long line is broken: [[offset, spaces in front], …]
  function rowsOf(s,max){if(s.length<=max)return[];const ind=/^ */.exec(s)[0].length,out=[],sp=Math.min(ind+4,12);let at=0,room=max;while(s.length-at>room){let cutAt=-1;const note=s.indexOf('//',at);if(note>at&&note-at<=room&&note>ind)cutAt=note;else{const find=(from,ok)=>{for(let i=at+room;i>at+room*from;i--)if(ok(i))return i;return-1};cutAt=find(.5,i=>/[\s,]/.test(s[i-1])&&!/^[ ,;{]*$/.test(s.slice(i)));if(cutAt<0)cutAt=find(.3,i=>s[i-1]==='('||s[i]==='.'&&s[i-1]!=='.'||s.startsWith('::',i)||/[&|]/.test(s[i])&&s[i-1]!==s[i]);if(cutAt<0)cutAt=find(.3,i=>/\s/.test(s[i-1]))}if(cutAt<=at)cutAt=at+room;out.push([cutAt,sp]);at=cutAt;while(s[at]===' ')at++;out.at(-1)[0]=at;room=max-sp}return out}
  const spread=(s,B)=>{let o='',at=0;for(const[k,sp]of B){o+=s.slice(at,k).trimEnd()+'\n'+' '.repeat(sp);at=k}return o+s.slice(at)};
  const spot=(s,col,{max,d})=>{const i=noteAt(s);if(d&&i>0&&col>=i-d)col=Math.max(i-d,col-d);const B=rowsOf(slim(s,d),max);let r=0,from=0,sp=0;for(const[k,q]of B)if(col>=k){r++;from=k;sp=q}return[r,col-from+sp]};
  function heightOf(u,w){const it=u.it,e=it.els[0];
    if(u.kind==='code')return code(u,w-(u.gutter||0));
    if(u.kind==='text'||u.kind==='verdict'){px(e,{width:Math.min(it.nat,w)});if(u.kind==='text')e.style.textWrap='balance';return e.offsetHeight}
    if(u.kind==='err'){e.replaceChildren(...flow(it.lines).map(s=>{const d=errLine(s);px(d,{paddingLeft:'1.2em',textIndent:'-1.2em'});return d}));px(e,{width:w,whiteSpace:'pre-wrap',overflowWrap:'anywhere',fontSize:Math.min(it.size,34),padding:'16px 24px 18px',lineHeight:'1.36'});return e.offsetHeight}
    if(u.kind==='box'){px(e,{width:w,height:'auto'});const n=e.offsetHeight;return Math.max(n,Math.min(u.h,n+(tight?6:18)))}
    if(u.kind==='bar')return Math.min(u.h,u.w<60?u.h*.5:Math.max(it.size*1.3,u.h*.8));
    if(u.kind==='zone')return 60;
    if(u.holds)return 20;
    return u.h*Math.min(1,w/u.w)}
  // lines of a message that only go on because the panel was full are one line here
  const flow=L=>L.reduce((o,s)=>{const p=o.at(-1);if(p&&/^[a-z`(‘“]/.test(s)&&!/[.:!]$/.test(p)&&!/^(help|note|error|warning)/.test(s))o[o.length-1]=p+' '+s;else o.push(s);return o},[]);

  // ---------- placing
  const wide=S=>S.every(u=>['box','text','err','code','verdict'].includes(u.kind));
  function size_(n){ // every leaf: its width, and its height with nothing but the needed room
    if(n.t!=='leaf')return n.kids.forEach(size_);const S=n.S,one=S.length===1?S[0]:null;let w=IW;
    n.k=1;let A=across(S,IW,wide(S)&&!S.every(u=>u.kind==='text'||u.kind==='verdict')&&S.some(u=>u.w>=300||u.kind==='code'));
    if(!A){const all=[Math.min(...S.map(u=>u.x0)),Math.max(...S.map(u=>u.x1))];n.k=IW/(all[1]-all[0]);n.bad=true;A={of:u=>[(u.x0-all[0])*n.k,(u.x1-all[0])*n.k],width:IW}}
    if(one&&(one.kind==='text'||one.kind==='verdict')){const w=Math.min(one.it.full,IW-12);one.it.nat=Math.max(one.it.nat,w);A={of:()=>[0,w],width:w}}
    n.A=A;for(const u of S){const[a,b]=A.of(u);u.nw=b-a;u.nh=heightOf(u,u.nw)}n.w=A.width}
  const G=()=>[44,30,22,16][tight];
  const linked=(a,b)=>{const f=n=>n.t==='leaf'?n.S:n.kids.flatMap(f),A=f(a),B=f(b);const R=arrows.filter(r=>r.u&&r.v&&(A.includes(r.u)&&B.includes(r.v)||A.includes(r.v)&&B.includes(r.u)));return R.length?room4(R,92,'h'):0};
  function tall(n,f,k){if(n.t==='leaf'){n.D=down(n.S,n.A,f);return n.h=n.D.height}if(n.t==='turn')return n.h=Math.max(...n.kids.map(c=>tall(c,f,k)));n.gaps=n.kids.map((c,i)=>i?Math.max(linked(n.kids[i-1],c),G()*k):0);return n.h=n.kids.reduce((s,c,i)=>s+tall(c,f,k)+n.gaps[i],0)}
  function place(n,y){if(n.t==='turn')return n.kids.forEach(c=>place(c,y));if(n.t==='col'){for(const[i,c]of n.kids.entries()){y+=n.gaps[i];place(c,y);y+=c.h}return}
    const S=n.S,left=S.length===1&&(S[0].kind==='text'&&S[0].it.align==='left'||S[0].kind==='verdict'),x=left?M+6:M+(IW-n.w)/2;
    for(const u of S){const[a,b]=n.A.of(u),[c,d]=n.D.of(u);u.n=[x+a,y+c,x+b,y+d]}}

  let tree=null;const room=floor-top;let y0=top+34;
  if(F.length){const place0=F.map(u=>[u,u.x0,u.y0,u.x1,u.y1,u.w]);
    let least=INF,pick=null;const ways=[[0,0],[0,1],[1,0],[1,1],[0,2],[1,2],[2,0],[2,1],[2,2],[3,0],[3,1],[3,2]];
    for(let i=0;i<=ways.length;i++){const[a,b]=ways[i]||pick;tight=a;join=b;for(const[u,x0,y0,x1,y1,w]of place0)Object.assign(u,{x0,y0,x1,y1,w});CODE=[35,34,32,30][a];LOW=[32,31,30,28][a];RS=[.92,.86,.8,.74][a];tree=part(F);size_(tree);X.fit=[a,b];const t=tall(tree,0,1);if(t<=room-30)break;if(t<least-1){least=t;pick=[a,b]}}
    const f=most(k=>tall(tree,k,1)<=room-34,1),k=most(k=>tall(tree,f,1+k)<=room-34,.8);tall(tree,f,1+k);
    X.over=tree.h>room-20?Math.round(tree.h-room+20):0;const free=room-34-tree.h;y0+=get('title').length?Math.max(0,free-20):Math.max(0,Math.min(70,free*.3));place(tree,y0)}
  X.tree=tree;

  // ---------- from the plan to the stage
  const K=new Map();
  for(const u of F){const it=u.it,[x0,y0,x1,y1]=u.n,w=x1-x0,hh=y1-y0,e=it.els[0];
    if(RIGID[u.kind]&&!u.holds){const s=Math.min(1,w/u.w,(hh+1)/u.h);u.s=s;u.n=[x0+(w-u.w*s)/2,y0+(hh-u.h*s)/2,x0+(w+u.w*s)/2,y0+(hh+u.h*s)/2];
      const els=[...it.els,...u.on.flatMap(v=>v.it.els)];if(els.length){const g=h('div','part');g.style.transform=`translate(${N(u.n[0]-u.r[0]*s)}px,${N(u.n[1]-u.r[1]*s)}px) scale(${N(s*1000)/1000})`;L.insertBefore(g,els[0]);g.append(...els)}
      for(const v of u.on)v.n=[...at([v.x0,v.y0],u),...at([v.x1,v.y1],u)]}
    else{u.s=1;px(e,{left:x0,top:y0,width:w-(u.gutter||0)});if(['box','zone','raw','bar'].includes(u.kind))px(e,{height:hh});
      if(u.kind==='text'){const nw=Math.min(it.nat,w);px(e,{width:nw,left:it.align==='center'?x0+(w-nw)/2:it.align==='right'?x1-nw:x0,top:y0+(u.row?(hh-u.nh)/2:Math.min(12,(hh-u.nh)/2))})}
      if(u.kind==='verdict')px(e,{width:'max-content',maxWidth:w+4,...u.row?{top:y0+(hh-u.nh)/2}:{}})}}
  // a point of the drawn scene, near or on unit u: where is it now?
  function at(p,u){const[x0,y0,x1,y1]=u.n,s=u.s||1;
    if(u.fit&&inside(p,u,0)){const it=u.it,f=u.fit;let i=clamp(Math.floor((p[1]-it.top)/it.LH),0,it.ls.length-1);const l=it.ls[i],str=l.sub.length?l.sub.at(-1)[1]:l.s,c=(p[0]-it.left)/it.cw,[r,k]=spot(str,Math.min(Math.floor(c),str.length),f);return[x0+28+(k+c-Math.floor(Math.min(c,str.length)))*f.cw,y0+f.tops[i]+(r+(p[1]-it.top)/it.LH-i)*f.LH]}
    const g=(v,a,b,c,d)=>v<a?c-(a-v)*s:v>b?d+(v-b)*s:c+(v-a)/(b-a||1)*(d-c);return[g(p[0],u.r[0],u.r[2],x0,x1),g(p[1],u.r[1],u.r[3],y0,y1)]}
  for(const r of arrows){const S=r.u&&r.v&&r.u!==r.v?joins(r.u,r.v).filter(z=>Math.min(z.it.b,r.it.b)-Math.max(z.it.a,r.it.a)>.2&&![z.p,z.q].some(p=>inside(p,z.u,-2)||inside(p,z.v,-2))):[];r.lane=S.length>1?S.indexOf(r)-(S.length-1)/2:0}
  for(const r of arrows){const{it,u,v}=r,g=it.g;L.append(it.els[0]);if(!u||!v)continue;let p=at(r.p,u),q=at(r.q,v);const s=Math.min(u.s||1,v.s||1);g.k=Math.max(.8,s);
    const[ux0,uy0,ux1,uy1]=u.n,[vx0,vy0,vx1,vy1]=v.n,below=vy0>=uy1-4,above=vy1<=uy0+4,was=r.q[1]-r.p[1],turned=(below||above)&&!it.vert&&!(vx0>=ux1+20||vx1<=ux0-20)&&(it.hv||!(v.r[1]>=u.r[3]-4||v.r[3]<=u.r[1]+4));
    if(r.side){const right=ux1-(u.gutter||0),x=u.gutter?right+14:right-86,D=Math.min(u.gutter?48:56,Math.abs(q[1]-p[1])*.4+14);g.p=[x,p[1]];g.q=[x,q[1]];g.c1=[x+D,p[1]+(q[1]-p[1])*.18];g.c2=[x+D,q[1]-(q[1]-p[1])*.18];g.k=.8;continue}
    if(turned){const d=below?1:-1,pin=inside(r.p,u,-2),qin=inside(r.q,v,-2),mid=(Math.max(ux0,vx0)+Math.min(ux1,vx1))/2+r.lane*96;
      if(!pin)p=[clamp(mid,ux0+30,ux1-30),below?uy1+12:uy0-12];
      if(!qin||v.kind==='heap'){const c=v.it,vs=v.s||1;
        if(v.kind==='heap'){const i=clamp(Math.floor((r.q[0]-c.x)/(c.cw+c.gap)),0,c.n-1),x=vx0+(i*(c.cw+c.gap)+c.cw/2)*vs;q=[x,below?vy0+(c.y-v.r[1])*vs-14:vy0+(c.y+c.ch-v.r[1])*vs+20];if(below&&c.label&&!c.moved){c.moved=true;px(c.label,{left:c.x+(i+.5)*(c.cw+c.gap)+16})}}
        else q=[RIGID[v.kind]&&r.q[0]<=v.r[0]+2?vx0+Math.min(40,(vx1-vx0)/2):pin?clamp(p[0],vx0+36,vx1-36):clamp(p[0],vx0+30,vx1-30),below?vy0-12:vy1+16];
        for(const z of F)if(below&&z.kind==='zone'&&holds(z,v)&&q[0]<z.n[0]+150)px(z.it.els[0].firstChild,{left:'auto',right:26})}
      const k=(q[1]-p[1])*.5;
      if(pin&&u.kind==='code'&&v.kind!=='heap'){q[0]=clamp(Math.max(p[0]+90,q[0]),vx0+36,vx1-44);g.c1=[lerp(p[0],q[0],.9),p[1]];g.c2=[q[0],q[1]-k*.9]}
      else{g.c1=[p[0],p[1]+k];g.c2=[q[0],q[1]-k]}}
    else{if(it.vert&&u!==v&&Math.abs(r.p[0]-r.q[0])<3&&(below||above)){const x=clamp((p[0]+q[0])/2,Math.max(ux0,vx0)+24,Math.min(ux1,vx1)-24);p[0]=q[0]=x}const vert=it.vert,dx=vert?0:Math.max(Math.min(60,Math.abs(q[0]-p[0])*.5),Math.abs(q[0]-p[0])*.45)*Math.sign(q[0]-p[0]||1),dy=vert?(q[1]-p[1])*.5:0,bow=it.bow*s;g.c1=[p[0]+dx+(vert?bow:0),p[1]+dy+(vert?0:bow)];g.c2=[q[0]-dx+(vert?bow:0),q[1]-dy+(vert?0:bow)];
      if(it.hv){const a=q[1]<p[1]?1:-1;g.c1=[p[0]+(q[0]-p[0])*.55,p[1]+bow];g.c2=[q[0],q[1]+a*Math.max(60,Math.abs(q[1]-p[1])*.7)]}}
    g.p=p;g.q=q;
    for(const t of r.tags||[]){const e=t.it.els[0],[x,y]=curve(g,.5),up_=Math.abs(q[1]-p[1])>Math.abs(q[0]-p[0]);px(e,{width:t.it.nat});const w=t.it.nat,hh=e.offsetHeight,left=x+32+w<W-M&&r.lane>=0?x+32:x-32-w;px(e,up_?{left,top:y-hh/2-2,textAlign:'left'}:{left:clamp(x-w/2,M,W-M-w),top:Math.min(y,p[1],q[1])-hh-14,textAlign:'center'})}}
  for(const m of movers){const Ks=m.it.K;m.rest.forEach((r,i)=>{if(!r.u&&!r.on)return;const c=r.on?curve(r.on.it.g,r.on.at):at(r.c,r.u),s=r.on?r.on.it.g.k:r.u.s||1,o=Ks[i].s;Ks[i].s={...o,x:c[0]-m.w/2,y:c[1]-m.h/2,s:o.s*s,lift:o.lift*s}});L.append(m.e)}
  X.units=U;
}
