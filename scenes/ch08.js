(()=>{
chapter({num:8,title:'Common collections'});
const S81='8.1  Vectors',S82='8.2  Strings',S83='8.3  Hash maps';
const by=s=>[...new TextEncoder().encode(s)].map(String);
scene('open',{set:'clay',tail:.4},`
Chapter eight covers the three collections you'll use every day.

A vector is a list of values. A string holds text. And a hash map finds a value by its key. All three keep their data on the heap, so they can grow while the program runs.`,(X,at)=>{
  X.title('8','Common collections','The Rust Book, Brown University edition');
  [['8.1','Vectors','A vector is'],['8.2','Strings','A string holds'],['8.3','Hash maps','And a hash map']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('vec',{set:'clay',sec:S81,head:'A vector is a list that can grow'},`
A vector keeps values side by side in memory, and they all have the same type. You create an empty one with {Vec::new|Vec new}, and add to it with push. If you already know the values, the {vec!|Vec} macro is shorter.

Most of the time, Rust works out the type from what you put in. When it can't, you write it down: a Vec of {i32|i thirty-two}.`,(X,at)=>{
  const c=X.code(`
let mut v: Vec<i32> = Vec::new();
v.push(5);
v.push(6);
v.push(7);

let w = vec![1, 2, 3];`,{y:230,size:48,a:at('You create an empty')-.3});c.hi(0,at('You create an empty'),at('and add to it'));c.hi([1,2,3],at('and add to it'),at('If you already'));c.hi(5,at('If you already'),at('Most of the time'));c.mark(0,'Vec<i32>',at('you write it down'));
  X.text('v',1190,300,{a:.4,mono:true,size:52,w:80});const t=at('and add to it');[5,6,7].forEach((n,i)=>X.cell(n+'',150,130,[[.5+i*.3,{x:1290+i*166,y:270}],[t+i*.4,{lift:46},.6]],{size:56,tone:'main'}));
  X.text('w',1190,560,{a:at('If you already')+.3,mono:true,size:52,w:80});[1,2,3].forEach((n,i)=>X.cell(n+'',150,130,[[at('If you already')+.4,{x:1290+i*166,y:530}]],{size:56}));
  X.text('side by side, all of one type',1290,430,{a:at('they all have'),b:at('If you already'),size:42,bold:400,w:640});
});
scene('get',{set:'clay',sec:S81,head:'Two ways to read an element'},`
There are two ways to read an element. Square brackets give you a reference to it. The get method gives you an Option.

You notice the difference when the index is too big. With brackets, the program panics. It stops, right there. With get, you receive None, and you decide what happens next.

So use brackets when a bad index would mean your own code is wrong. Use get when it can happen in normal use, such as a number that somebody typed in.`,(X,at)=>{
  const c=X.code(['let v = vec![1, 2, 3, 4, 5];','','let third: &i32 = &v[2];','let third: Option<&i32> = v.get(2);'],{y:230,size:46});const z=at('You notice');c.hi(2,at('Square brackets'),at('The get method'));c.hi(3,at('The get method'),z,'read');
  c.sub(2,z+.4,'let oops: &i32 = &v[100];');c.sub(3,z+.4,'let oops: Option<&i32> = v.get(100);');c.hi(2,at('With brackets'),at('With get'),'accent');c.hi(3,at('With get'),at('So use brackets'),'read');
  X.err(['thread \'main\' panicked:','index out of bounds: the len is 5','but the index is 100'],{x:110,y:600,a:at('the program panics'),size:38});X.box(1160,600,650,195,{a:at('you receive None'),name:'None',sub:'nothing there, and no crash',size:64,ss:42,tone:'read'});
  X.text('a bad index is a bug',110,860,{a:at('So use brackets'),size:46,tone:'accent',w:900});X.text('a bad index is normal',1160,860,{a:at('Use get when'),size:46,tone:'read',w:660});
});
scene('hold',{set:'clay',sec:S81,head:'Why you can’t push while you hold a reference'},`
Here's an error from chapter four that you'll meet a lot. First is a reference to the first element. Then we push a six. Why would adding to the end matter to the element at the start?

Because the vector might be full. Then it asks for a bigger place, copies everything over, and frees the old one. First would still point at the old place. So Rust won't let you push until you're done with first.`,(X,at)=>{
  const c=X.code(['let mut v = vec![1, 2, 3, 4, 5];','let first = &v[0];','v.push(6);','println!("{first}");'],{y:230,size:42});c.hi(1,at('First is a reference'),at('Then we push'));c.hi(2,at('Then we push'),at('Because the'),'accent');c.hi(3,at('until you\'re done'),INF,'read');
  X.err(['error[E0502]: cannot borrow `v`','as mutable because it is also','borrowed as immutable'],{x:1090,y:235,a:at('Then we push')+.5,size:36});
  X.zone(110,580,520,400,'Stack',.4);X.zone(690,580,1120,400,'Heap',.4);const f=X.frame('main',['v','first'],{x:150,y:645,w:440,vw:150,rh:100,a:.5,size:42});
  const m=at('copies everything'),fr=at('and frees the old'),o=X.heap('12345',{x:800,y:650,cw:86,ch:86,size:46,a:.6}),q=X.heap('123456',{x:800,y:830,cw:86,ch:86,size:46,a:m,step:.1,tone:'read'});X.box(790,820,960,106,{a:at('it asks for a bigger'),b:m,name:'a bigger place',mono:false,size:40});
  X.arrow(f.mid(0),o.left,{a:.7,b:m+.7});X.arrow(f.mid(0),q.left,{a:m+.8});f.ptr(1,[o.cell(0)[0],o.y+o.h+18],{a:at('First is a reference'),hv:true,tone:'main',dead:fr});o.freeAt=fr;X.text('freed',1290,666,{a:fr+.1,size:46,tone:'accent',w:500});
});
scene('loop',{set:'clay',sec:S81,head:'A loop borrows the vector too'},`
A for loop walks over the elements. Loop over ampersand v to read them. Loop over ampersand mut v, and you can change each one in place. The star means: the number behind the reference.

A loop keeps a pointer into the vector, to know where it is. So the same rule applies. No pushing, and no removing, while you loop over it.

If you have to, loop over the positions instead. A range is only two numbers. It doesn't point at anything.`,(X,at)=>{
  const p=at('A loop keeps'),f=at('If you have to');
  const c=X.code(['for n in &v {','    println!("{n}");','}','','for n in &mut v {','    *n += 50;','}'],{y:230,size:46,b:p-.1});c.hi([0,1,2],at('Loop over ampersand v'),at('Loop over ampersand mut'));c.hi([4,5,6],at('Loop over ampersand mut'),at('The star means'),'read');c.mark(5,'*n',at('The star means'));
  const V=X.heap(['100','32','57'],{x:1090,y:360,cw:190,ch:130,size:56,a:.6,b:p-.1,gap:16});const u=at('and you can change');['150','82','107'].forEach((s,i)=>V.set(i,u+i*.35,s));X.text('v',1000,398,{a:.6,b:p-.1,mono:true,size:52,w:80});
  const d=X.code(['for n in &v {','    v.push(*n);','}'],{y:230,size:46,w:680,a:p+.1});d.hi(1,at('No pushing'),f,'accent');X.err(['error[E0502]: cannot borrow `v` as mutable'],{y:560,a:at('No pushing')+.3,b:f});
  X.group([1000,300,692,138],p+.2,undefined,()=>{X.heap(['1','2','3'],{x:1090,y:300,cw:190,ch:130,size:56,a:p+.2,gap:16});X.text('v',1000,338,{a:p+.2,mono:true,size:52,w:80})});const e=X.box(1120,560,130,80,{a:p+.6,b:f,name:'loop',size:40,tone:'main'});X.arrow([1185,555],[1185,446],{a:p+.8,b:f,vert:true,tone:'main'});
  d.sub(0,f+.2,'for i in 0..v.len() {');d.sub(1,f+.2,'    v.push(v[i]);');d.hi(0,f+.2,INF,'read');X.verdict(true,'Compiles',110,560,{a:f+.6});X.box(1090,520,602,110,{a:at('A range is only'),name:'i = 0, 1, 2',size:52,tone:'read'});
});
scene('steal',{set:'clay',sec:S81,head:'Taking a String out of a vector'},`
One more error you'll see often. This vector holds strings, and we try to take the first one out. Cannot move out of index. The vector owns its strings. If one left, there'd be a hole.

You have a few choices. Borrow it, if looking is enough. Clone it, if you need a copy of your own. Or remove it, and then the vector hands it over and closes the gap.`,(X,at)=>{
  const z=at('You have a few');
  const c=X.code(['let v = vec![String::from("a"), String::from("b")];','let s: String = v[0];'],{y:230,size:44});c.hi(1,at('and we try to'),at('You have a few'),'accent');X.err(['error[E0507]: cannot move out of index of `Vec<String>`'],{y:460,a:at('Cannot move out'),b:z});
  const o=(i,s,n,w)=>{const y=450+i*165,k=X.code([s],{y,size:44,a:at(w)});k.hi(0,at(w),INF,'read');X.text(n,1010,y+32,{a:at(w)+.2,size:46,bold:400,w:800})};o(0,'let s = &v[0];','borrow it: you only look','Borrow it');o(1,'let s = v[0].clone();','clone it: you get your own copy','Clone it');o(2,'let s = v.remove(0);','remove it: v gets shorter','Or remove it');
});
scene('mix',{set:'clay',sec:S81,head:'One vector, several kinds of value'},`
A vector holds only one type. But what about a row in a spreadsheet, with numbers and text side by side? Make an enum. To the vector, every variant is the same type. And when you take a cell out, match makes sure you handle each kind.`,(X,at)=>{
  const c=X.code(`
enum SpreadsheetCell {
    Int(i32),
    Float(f64),
    Text(String),
}

let row = vec![
    SpreadsheetCell::Int(3),
    SpreadsheetCell::Text(String::from("blue")),
    SpreadsheetCell::Float(10.12),
];`,{y:230,size:37});c.hi([1,2,3],at('Make an enum'),at('And when you'));c.hi([7,8,9],at('To the vector'),at('And when you'),'read');
  [['Int(3)','main'],['Text("blue")','read'],['Float(10.12)','sky']].forEach(([s,t],i)=>X.box(1330,250+i*130,480,110,{a:at('with numbers and')+i*.4,name:s,size:44,tone:t}));X.text('all of type SpreadsheetCell',1330,660,{a:at('every variant is'),size:40,bold:400,w:490});
});
scene('str',{set:'cobalt',sec:S82,head:'A String is bytes that spell text'},`
A String is really a vector of bytes, with one promise: the bytes are always valid {UTF-8|U T F eight}. That's a way to write any character in the world, using one to four bytes.

Push string adds a slice to the end. Push adds a single character. Plus joins two strings, but there's a catch: the one on the left moves into the result, so you can't use it afterwards. For anything longer, use format. It works like print line, except you get the String back. And it only borrows its parts.`,(X,at)=>{
  const z=at('Push string adds')-.2;
  X.text('String::from("café")',110,250,{a:.4,b:z,mono:true,size:54});const B=X.heap(by('café'),{x:110,y:440,cw:210,ch:130,size:60,a:at('a vector of bytes'),b:z,step:.12,gap:14});['c','a','f'].forEach((s,i)=>X.text(s,110+i*224,600,{a:at('the bytes are always')+i*.1,b:z,size:64,w:210,align:'center'}));X.text('é',110+3*224,600,{a:at('the bytes are always')+.3,b:z,size:64,w:434,align:'center',tone:'main'});X.text('one byte',110,700,{a:at('using one to'),b:z,size:42,bold:400,w:660,align:'center'});X.text('two bytes',782,700,{a:at('using one to')+.3,b:z,size:42,bold:400,w:434,align:'center'});
  const c=X.code(`
let mut s = String::from("lo");
s.push_str("l");
s.push('!');

let s3 = s1 + &s2;

let s3 = format!("{s1}-{s2}");`,{y:230,size:46,a:z+.3});c.hi(1,at('Push string adds'),at('Push adds a'));c.hi(2,at('Push adds a'),at('Plus joins'));c.hi(4,at('Plus joins'),at('For anything'));c.mark(4,'s1',at('the one on the left'),at('For anything'),'accent');c.hi(6,at('For anything'),INF,'read');
  const w=(s,y,a,b)=>X.text(s,1080,y,{a,b,size:46,w:730,mono:true});w('"lol"',318,at('Push string adds'));w('"lol!"',388,at('Push adds a'));X.text('s1 is gone, s2 is still there',1080,526,{a:at('the one on the left'),size:42,tone:'accent',w:740});X.text('s1 and s2 are both still there',1080,664,{a:at('And it only borrows'),size:42,tone:'read',w:740});
});
scene('index',{set:'cobalt',sec:S82,head:'Why s[0] doesn’t compile'},`
Now something that surprises almost everyone. In Python, hello, zero, gives you the first letter. In Rust, it doesn't compile.

Here's why. Hola has four letters, and takes four bytes. This Russian hello has twelve letters. But it takes twenty-four bytes, because each letter needs two. So what should byte zero be? Half a letter? Rust won't guess. You have to say what you mean.`,(X,at)=>{
  const c=X.code(['let h = hello[0];'],{y:230,size:50});c.hi(0,at('In Rust, it doesn\'t'),INF,'accent');X.err(['error[E0277]: the type `str`','cannot be indexed by `{integer}`'],{x:780,y:226,size:36,a:at('it doesn\'t compile')});
  const H=at('Hola has'),R=at('This Russian'),ring=(x,y,w,hh)=>{const e=h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border:7px solid ${TONES.accent};border-radius:18px`);X.add(e);X.fade(e,at('So what should'))};const row=(s,y,a,n,L)=>{if(X.up){const c=[...s];X.group([-10,0,n>1?1020:356,n>1?445:205],a,undefined,()=>{for(let r=0;r*6<c.length;r++){const p=c.slice(r*6,r*6+6);p.forEach((ch,i)=>X.box(i*n*84,r*240,n*84-8,96,{a:a+(r*6+i)*.06,name:ch,size:54,mono:false,tone:'second'}));X.heap(by(p.join('')),{x:0,y:r*240+114,cw:76,ch:76,gap:8,size:36,a:a+L+r*.36,step:.03,tone:'main'})}if(n>1)ring(-7,107,90,90)},[110,y]);return}[...s].forEach((ch,i)=>{const w=n*72-8;X.box(110+i*n*72,y,w,96,{a:a+i*.06,name:ch,size:50,mono:false,tone:'second'})});X.heap(by(s),{x:110,y:y+116,cw:64,ch:72,gap:8,size:30,a:a+L,step:.03,tone:'main'})};
  row('Hola',400,H,1,at('and takes four')-H);X.text('4 letters, 4 bytes',X.up?560:480,455,{a:at('and takes four'),size:46,w:900});row('Здравствуйте',650,R,2,at('But it takes')-R);X.text('12 letters, 24 bytes',110,X.up?1120:880,{a:at('twenty-four bytes'),size:46,w:900});
  if(!X.up)ring(104,760,76,84);X.text('hello[0] would be 208, half of a letter',X.up?110:760,X.up?1200:880,{a:at('Half a letter'),size:46,tone:'accent',w:1050,align:X.up?'left':'right'});
});
scene('three',{set:'cobalt',sec:S82,head:'Bytes, chars, and letters'},`
There are three ways to look at the same text. This is namaste, written in Hindi.

As bytes, it's eighteen numbers. As chars, it's six. But two of those are marks that only make sense together with the letter before them. And to a person, it's four letters.

In Rust, you pick one. Call bytes for the bytes. Call chars for the characters. For whole letters, there are packages on {crates.io|crates dot I O}.`,(X,at)=>{
  const s='नमस्ते',W=X.up?57:94,x=X.up?0:118,cs=[...s],G=[1,1,2,2];
  const big=X.box(560,350,800,340,{a:.6,b:at('As bytes')-.35,name:s,size:190,mono:false,tone:'second'});big.el.firstChild.style.fontFamily='Deva';
  const draw=()=>{const lab=(t,y,a)=>X.text(t,x,y,{a,size:42,tone:'lamp',w:X.up?260:900});lab('bytes: 18',250,at('As bytes'));X.heap(by(s),{x,y:315,cw:W-(X.up?6:8),gap:X.up?6:8,ch:88,size:X.up?27:36,a:at('As bytes'),step:.04,tone:'main'});
  lab('chars: 6',450,at('As chars'));const B=(t,i,n,y,a,tone)=>{const e=X.box(x+i*3*W,y,n*3*W-8,120,{a,name:t,size:66,mono:false,tone});e.el.firstChild.style.fontFamily='Deva';return e};cs.forEach((c,i)=>B(i===3||i===5?'◌'+c:c,i,1,515,at('As chars')+i*.12,i===3||i===5?'sky':'second'));
  X.text('marks, not letters',x+9*W,645,{a:at('But two of those'),size:40,w:9*W,bold:400,align:'center',tone:'sky'});
  lab('letters: 4',700,at('And to a person'));let k=0;G.forEach((n,i)=>{B(cs.slice(k,k+n).join(''),k,n,765,at('And to a person')+i*.15,'read');k+=n});
  const rx=X.up?300:x+760,rw=X.up?726:932;X.text('s.bytes()',rx,246,{a:at('Call bytes'),mono:true,size:46,w:rw,align:'right'});X.text('s.chars()',rx,446,{a:at('Call chars'),mono:true,size:46,w:rw,align:'right'});X.text('a package from crates.io',rx,698,{a:at('For whole letters'),size:44,w:rw,align:'right'})};if(X.up)X.group([0,246,1032,646],at('As bytes'),undefined,draw);else draw();
});
scene('cut',{set:'cobalt',sec:S82,head:'Slices count bytes too'},`
You can cut out a piece with a range. But the range counts bytes. Zero to four gives two Russian letters. Zero to one would cut a letter in half. That compiles. Then it panics when it runs.

So be careful with ranges on text that people type. It works in every test with plain English, and then somebody writes a name with an accent, or an emoji.`,(X,at)=>{
  const c=X.code(['let hello = "Здравствуйте";','let s = &hello[0..4];'],{y:230,size:48});c.hi(1,at('Zero to four'),at('Zero to one'),'read');const b=at('Zero to one');c.sub(1,b,'let s = &hello[0..1];');c.hi(1,b+.1,INF,'accent');
  const W=[...'Здравствуйте'],draw=()=>{if(X.up)for(const r of[0,1]){W.slice(r*6,r*6+6).forEach((ch,i)=>X.box(i*168,470+r*250,158,96,{a:.5,name:ch,size:54,mono:false,tone:'second'}));X.heap(by(W.slice(r*6,r*6+6).join('')),{x:0,y:588+r*250,cw:76,ch:76,gap:8,size:36,a:.6,tone:'main'})}else{W.forEach((ch,i)=>X.box(110+i*144,470,136,96,{a:.5,name:ch,size:50,mono:false,tone:'second'}));X.heap(by('Здравствуйте'),{x:110,y:586,cw:64,ch:72,gap:8,size:30,a:.6,tone:'main'})}
  const br=(w,a,b2,t)=>{const e=h('div','',`position:absolute;left:${X.up?-10:100}px;top:456px;width:${w}px;height:${X.up?232:222}px;border:8px solid ${TONES[t]};border-radius:26px`);X.add(e);X.fade(e,a,b2,0)};br(X.up?346:300,at('gives two'),b,'read');br(X.up?96:84,b+.2,INF,'accent')};if(X.up)X.group([-10,456,1020,470],.5,undefined,draw,[110,456]);else draw();X.text('"Зд"',1010,315,{a:at('gives two'),b,size:52,mono:true,tone:'read',w:500});
  X.err(['thread \'main\' panicked: end byte index 1 is not a char boundary'],{y:X.up?980:740,a:at('Then it panics')});X.verdict(false,'Fine with “hello”, fails with “é” or an emoji',110,X.up?1120:880,{a:at('It works in every')});
});
scene('md',{set:'cobalt',sec:S82,head:'Three languages, three ways to count'},`
This matters for Zulip. Its Markdown code exists in Python and in JavaScript, and those two don't even agree on how long a text is. For a thumbs-up emoji, Python says one. JavaScript says two. Rust says four, because it counts bytes.

There's a way around that. First, turn the text into a vector of character numbers. Now one place in the vector is one character, just like in Python.`,(X,at)=>{
  X.text('👍',160,300,{a:at('For a thumbs-up'),size:190,w:300});
  [['Python','the server','exists in Python','Python says'],['JavaScript','the web app','and in JavaScript','JavaScript says']].forEach(([n,q,w,z],i)=>X.box(560+i*425,250,400,290,{a:at(w),b:at(z),name:n,sub:q,mono:false,size:54,ss:42}));
  [['Python','len(s)','1','Python says','sky'],['JavaScript','s.length','2','JavaScript says','main'],['Rust','s.len()','4','Rust says','accent']].forEach(([n,q,v,w,t],i)=>{const x=560+i*425;X.box(x,250,400,290,{a:at(w),name:v,sub:[q,n],size:120,ss:42,tone:t})});
  const c=X.code(['fn numbers(s: &str) -> Vec<u32> {','    s.chars().map(|c| c as u32).collect()','}'],{y:640,size:42,a:at('There\'s a way')});c.hi(1,at('First, turn'),INF,'read');X.heap(['104','105','128077'],{x:1240,y:690,cw:180,ch:100,size:44,gap:10,a:at('Now one place'),step:.2,tone:'read'});['h','i','👍'].forEach((s,i)=>X.text(s,1240+i*190,810,{a:at('Now one place')+i*.2,size:56,w:180,align:'center'}));
});
scene('map',{set:'plum',sec:S83,head:'A hash map finds values by key'},`
A hash map stores pairs: a key, and its value. In Python you'd call it a dict. Insert puts a pair in. Get looks one up. The key might not be there, so get returns an Option.

This line turns that into a plain number. Copied makes a copy of the number behind the reference, and unwrap or says: if there's nothing, take zero. You can loop over a map as well. But the pairs come out in no particular order.`,(X,at)=>{
  const c=X.code(`
use std::collections::HashMap;

let mut scores = HashMap::new();
scores.insert(String::from("Blue"), 10);
scores.insert(String::from("Yellow"), 50);

let score = scores.get("Blue")
    .copied()
    .unwrap_or(0);

for (key, value) in &scores { … }`,{y:230,size:40});c.hi([3,4],at('Insert puts'),at('Get looks'));c.hi(6,at('Get looks'),at('This line'));c.mark(7,'.copied()',at('Copied makes'),at('and unwrap or'));c.mark(8,'.unwrap_or(0)',at('and unwrap or'),at('You can loop'));c.hi(10,at('You can loop'));
  X.frame('scores',['"Blue"','"Yellow"'],{x:1290,y:250,w:520,vw:180,rh:104,size:44,a:at('A hash map stores')+.2}).val(0,'10',at('Insert puts')+.2,{size:46,tone:'main'});X.cell('50',180,84,[[at('Insert puts')+.6,{x:1610,y:416}]],{size:46,tone:'main'});
  X.text('Some(&10)',1290,560,{a:at('so get returns'),mono:true,size:48,w:520});X.text('Some(10)',1290,640,{a:at('Copied makes')+.5,mono:true,size:48,w:520});X.text('10',1290,720,{a:at('and unwrap or')+.5,mono:true,size:48,w:520,tone:'main'});
});
scene('own',{set:'plum',sec:S83,head:'The map owns what you put in'},`
Simple values like numbers are copied into the map. But a String moves in. After the insert, the map owns it, and the old name can't be used.

And each key has just one value. Insert the same key again, and the new value replaces the old one.`,(X,at)=>{
  const z=at('And each key')-.2;
  const c=X.code(['let team = String::from("Blue");','scores.insert(team, 10);','println!("{team}");'],{y:230,size:48,b:z});c.hi(1,at('But a String'),at('and the old name'));c.hi(2,at('and the old name'),INF,'accent');X.err(['error[E0382]: borrow of moved value: `team`'],{y:560,a:at('and the old name')+.3,b:z});
  const d=X.code(['scores.insert(String::from("Blue"), 10);','scores.insert(String::from("Blue"), 25);'],{y:230,size:42,a:z+.3});d.hi(0,at('And each key'),at('Insert the same'));d.hi(1,at('Insert the same'));
  const f=X.frame('scores',[''],{x:1260,y:250,w:550,vw:180,rh:110,size:46,a:.5});const m=at('But a String');X.cell('"Blue"',240,90,[[.6,{x:1290,y:520}],[m,{x:1290,y:315,lift:30},.8]],{size:48,tone:'main'});X.text('team',1290,625,{a:.6,b:m+.4,mono:true,size:44,w:300});const s=f.slot(0),k=X.cell('10',s.w,s.h-6,[[.8,{x:s.x,y:s.y}],[at('and the new value'),{o:0},.25]],{size:48});X.cell('25',s.w,s.h-6,[[at('and the new value')+.2,{x:s.x,y:s.y}]],{size:48,tone:'read'});
});
scene('entry',{set:'plum',sec:S83,head:'entry: is there something here already?'},`
Often you don't want to replace the old value. You want to add to it. That's what entry is for. Entry looks at the place for this key. Or insert puts a value there, but only if it's empty. Either way, you get back a mutable reference to what's in there.

So counting words takes three lines. Hello is new, so it starts at zero, and we add one. World, the same. Then wonderful. And when world comes again, its one becomes a two.`,(X,at)=>{
  const c=X.code(`
let text = "hello world wonderful world";
let mut map = HashMap::new();

for word in text.split_whitespace() {
    let count = map.entry(word).or_insert(0);
    *count += 1;
}`,{y:230,size:37});c.mark(4,'.entry(word)',at('Entry looks'),at('Or insert puts'));c.mark(4,'.or_insert(0)',at('Or insert puts'),at('Either way'));c.mark(4,'count',at('Either way'),at('So counting'));c.hi([3,4,5],at('So counting'));
  const W=['hello','world','wonderful','world'],T=[at('Hello is new'),at('World, the same'),at('Then wonderful'),at('And when world')];let x=110;W.forEach((w,i)=>{const wd=w.length*30+50;X.box(x,720,wd,100,{a:at('So counting')+.2+i*.1,name:w,size:48});const e=h('div','',`position:absolute;left:${x-8}px;top:712px;width:${wd+16}px;height:116px;border:7px solid ${TONES.main};border-radius:30px`);X.add(e);X.fade(e,T[i],T[i+1]??INF,0);x+=wd+22});
  const f=X.frame('map',[['"hello"',T[0]],['"world"',T[1]],['"wonderful"',T[2]]],{x:1330,y:240,w:480,vw:130,rh:104,size:44,a:at('So counting')});const v=(i,s,a,to,t)=>f.val(i,s,a,{to,size:46,tone:t});v(0,'0',T[0]+.4,at('and we add one'));v(0,'1',at('and we add one')+.1,null,'main');v(1,'1',T[1]+.5,at('its one becomes')+.3,'main');v(1,'2',at('its one becomes')+.4,null,'read');v(2,'1',T[2]+.5,null,'main');
});
scene('boq',{set:'plum',sec:'In Zulip’s boq',head:'All the places a user is connected'},`
boq does the same thing with users. You may have Zulip open in two browser tabs, and on your phone. So boq keeps a map, from each user to a set of clients.

When a new client connects, entry finds the set for that user. If there isn't one, or default puts in an empty set. Then the client goes in. A set is a collection where each thing can be in there only once.`,(X,at)=>{
  const c=X.code(`
user_clients: HashMap<UserId, HashSet<ClientKey>>,

self.user_clients
    .entry(user_id)
    .or_default()
    .insert(client_key);`,{y:228,size:38,file:'boq/src/queues.rs'});c.hi(0,at('a map, from each'),at('When a new'));c.hi(3,at('entry finds'),at('If there isn\'t'));c.hi(4,at('or default puts'),at('Then the client'));c.hi(5,at('Then the client'),at('A set is'),'read');
  const y=720,m=at('a map, from each');const R=(i,u,cs,ts)=>{X.box(X.up?0:110,y+i*140,X.up?270:330,108,{a:i?m+.2:at('You may have'),name:u,size:44,tone:'main'});X.arrow([X.up?286:460,y+i*140+54],[X.up?394:560,y+i*140+54],{a:m+.2+i*.2,d:.3});const e=h('div','slot',`position:absolute;left:${X.up?410:580}px;top:${y+i*140}px;width:${X.up?622:1230}px;height:108px;border-radius:26px`);X.add(e);X.fade(e,i?at('puts in an empty'):m+.3);cs.forEach((s,k)=>X.box(X.up?424+k*200:600+k*300,y+i*140+12,X.up?190:280,84,{a:ts[k],name:s,size:40,mono:false,tone:'read'}))};
  const draw=()=>{R(0,'user 10',['tab','tab','phone'],[at('in two browser'),at('in two browser')+.3,at('and on your phone')]);R(1,'user 11',['laptop'],[at('Then the client')])};if(X.up)X.group([0,720,1032,260],at('You may have'),undefined,draw,[110,720]);else draw();
});
scene('quiz',{set:'plum',sec:S83,head:'What does this print?'},`
Your turn. What does this program print? [4]

Two and five. A already has a one. So or insert leaves it alone, and we add one to that. B isn't in the map yet, so it gets the five.`,(X,at)=>{
  const c=X.code(`
let mut h = HashMap::new();
h.insert("a", 1);

*h.entry("a").or_insert(5) += 1;
h.entry("b").or_insert(5);

println!("{} {}", h["a"], h["b"]);`,{y:230,size:46});X.think(at('What does this'),at('Two and five')-.2);
  c.hi([1,3],at('A already has'),at('B isn\'t'));c.hi(4,at('B isn\'t'));X.term(['2 5'],{y:800,size:52,a:at('Two and five'),file:'Output',w:420});const f=X.frame('h',['"a"','"b"'],{x:1330,y:250,w:480,vw:170,rh:110,size:48,a:at('A already has')-.2});f.val(0,'1',at('A already has'),{to:at('and we add one'),size:50});f.val(0,'2',at('and we add one')+.1,{size:50,tone:'main'});f.val(1,'5',at('so it gets'),{size:50,tone:'main'});
});
scene('recap',{set:'plum',sec:'Chapter 8',head:'What to remember',tail:.8},`
That's chapter eight. Brackets panic on a bad index. Get gives you an Option.

You can't grow a vector while something still points into it.

A String is bytes. Ask for bytes or for chars, not for letter zero.

And entry with or insert updates a hash map, whether or not the key is there.`,(X,at)=>{
  X.recap(['v[i] panics on a bad index. v.get(i) gives you an Option.','You can’t grow a vector while something still points into it.','A String is bytes. Ask for bytes or chars, not for s[0].','entry and or_insert update a map, key or no key.'],[at('Brackets panic'),at('You can\'t grow'),at('A String is'),at('And entry')]);
});
})();
