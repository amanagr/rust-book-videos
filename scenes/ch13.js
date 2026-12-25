(()=>{
chapter({num:13,title:'Closures and iterators'});
const S1='13.1  Closures',S2='13.2  Iterators',S3='13.3  Back to the search program',S4='13.4  Performance';
scene('open',{set:'pine',tail:.4},`
Chapter thirteen is about closures and iterators.

A closure is a small function that you write right where you need it. An iterator hands out the items of a list, one by one. Put the two together, and many loops turn into one short line.

You'll see this on almost every page of real Rust. So it's worth learning to read it.`,(X,at)=>{
  X.title('13','Closures and iterators','The Rust Book, Brown University edition');
  [['|x| x + 1','a closure','A closure is'],['list.iter()','an iterator','An iterator hands'],['.filter(…).map(…)','both together','Put the two']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:n,sub:s,size:42}));
});
scene('syntax',{set:'pine',sec:S1,head:'A function without a name'},`
Here's a function that adds one. And here's the same thing as a closure. The parameters go between two bars, and then comes the body.

You can leave the types out. And if the body is one expression, you don't need the braces either. So this is what's left.

You can keep it in a variable, and call it like a function. If you know Python, think of a lambda. But a closure can be as long as you like.`,(X,at)=>{
  const c=X.code(['fn  add_one_v1   (x: u32) -> u32 { x + 1 }','let add_one_v2 = |x: u32| -> u32 { x + 1 };','let add_one_v3 = |x|             { x + 1 };','let add_one_v4 = |x|               x + 1  ;','','let five = add_one_v4(4);'],{y:230,size:48});
  c.show(1,at('as a closure')-.3).show(2,at('leave the types')-.2).show(3,at('you don\'t need the braces')-.2).show(5,at('and call it like')-.3);c.hi(0,at('Here\'s a function'),at('And here\'s the same'));c.mark(1,'|x: u32|',at('between two bars'),at('You can leave'));c.mark(1,'{ x + 1 }',at('and then comes the body'),at('You can leave'),'read');c.mark(2,'|x|',at('leave the types')+.2,at('And if the body'));c.mark(3,'x + 1',at('one expression'),at('You can keep it'),'read');c.hi(3,at('So this is what'),at('You can keep it'));c.mark(5,'add_one_v4(4)',at('and call it like'),INF);
  X.code(['add_one = lambda x: x + 1'],{y:790,size:48,file:'Python',a:at('If you know Python')});
});
scene('env',{set:'pine',sec:S1,head:'It can use what’s around it'},`
But a closure can do something that a function can't. It can use the variables around it.

This shop gives away shirts. If you have a favourite colour, you get it. If you don't, you get the one that they have most of.

{unwrap_or_else|unwrap or else} takes a closure, and only runs it if there is no value. The two bars with nothing between them mean: no parameters.

But inside, the closure uses self. Nobody passed that in. It was right there, so the closure took it along. The book calls this: capturing the environment.`,(X,at)=>{
  const s=at('This shop');const c=X.code(['fn giveaway(&self, user_preference: Option<ShirtColor>) -> ShirtColor {','    user_preference.unwrap_or_else(|| self.most_stocked())','}'],{y:230,size:38,a:s});c.mark(1,'unwrap_or_else',at('unwrap_or_else'),at('The two bars'));c.mark(1,'||',at('The two bars'),at('But inside'));c.mark(1,'self',at('the closure uses self'),INF,'read');c.mark(0,'&self',at('It was right there'),INF,'read');
  X.text('fn',110,300,{a:.5,b:s-.1,size:46,mono:true,bold:500,w:60,tone:'main'});X.text('sees only what you pass in',190,300,{a:.5,b:s-.1,size:46,w:900});X.text('||',110,400,{a:at('It can use the var'),b:s-.1,size:46,mono:true,bold:500,w:60,tone:'main'});X.text('sees everything around it, too',190,400,{a:at('It can use the var'),b:s-.1,size:46,w:900});X.zone(110,520,560,330,'In the shop',s+.4);[['Blue','sky'],['Red','accent'],['Blue','sky']].forEach(([n,t],i)=>X.cell(n,150,150,[[s+.7+i*.15,{x:145+i*170,y:630}]],{size:44,tone:t}));
  const a=at('If you have a fav'),b=at('If you don\'t'),r=at('and only runs it');X.box(800,520,400,140,{a,name:'Some(Red)',sub:'a favourite',size:44});X.arrow([1220,590],[1500,590],{a:a+.6});X.box(1520,520,290,140,{a:a+1,name:'Red',tone:'accent',size:48});
  X.box(800,710,400,140,{a:b,name:'None',sub:'no favourite',size:44});X.arrow([1220,780],[1500,780],{a:b+.6});X.box(1520,710,290,140,{a:b+1,name:'Blue',tone:'sky',size:48});X.text('the closure runs',1210,810,{a:r+.6,size:36,w:330,tone:'lamp'});
  X.text('The closure only looks into the shop when it has to.',110,920,{a:r+1.6,b:at('But inside'),size:42});
});
scene('infer',{set:'pine',sec:S1,head:'The first call decides the types'},`
You didn't write any types, but there still are some. The compiler works them out from the first call.

This closure gives back whatever you give it. First, it gets a String. So from now on, x is a String. Then it gets a number, and that's an error. One closure has one set of types.

With functions, you always write them down, because other people's code depends on them. A closure stays in its own little corner, so Rust doesn't insist.`,(X,at)=>{
  const g=at('This closure gives');const c=X.code(['let example_closure = |x| x;','','let s = example_closure(String::from("hello"));','let n = example_closure(5);'],{y:230,size:46});c.hi(0,at('You didn\'t write'),at('The compiler works'));c.hi(2,at('from the first call'),g);c.hi(2,at('First, it gets'),at('Then it gets'));c.hi(3,at('Then it gets'),at('With functions'),'accent');c.mark(3,'5',at('Then it gets')+.3,at('With functions'),'accent');
  const t=at('So from now on');X.box(1050,238,370,78,{a:t,name:'x: String',tone:'main',size:44});if(!X.up)X.arrow([1040,277],[960,277],{a:t+.2,d:.3});X.err(['error[E0308]: mismatched types','expected `String`, found integer'],{y:590,size:42,a:at('and that\'s an error'),b:at('With functions')});
  const f=at('With functions');X.code(['fn same(x: String) -> String { x }'],{y:640,size:46,a:f,file:'A function: always with types'});X.code(['|x| x'],{x:1240,y:640,size:46,w:570,a:at('A closure stays'),file:'A closure: only if you want'});
});
scene('three',{set:'pine',sec:S1,head:'Three ways to take something along'},`
How does a closure take a variable along? In one of three ways, and you know all three from chapter four.

If it only reads, it borrows. Everyone else can still read, too.

If it changes something, it borrows mutably. Then nobody else can touch the list, until the closure has been used for the last time.

And if it gives the value away, it takes the value itself. After that, the list is gone.

You don't write down which one it is. Rust looks at the body, and picks the smallest one that works.`,(X,at)=>{
  const R=[['let only_borrows = || println!("{list:?}");','R','&list','Everyone else can still read','If it only reads'],['let mut borrows_mutably = || list.push(7);','W','&mut list','Nobody else, until its last call','If it changes'],['let gives_it_away = || drop(list);','O','list','The list is gone','And if it gives']];
  X.tile('R',150,[[at('In one of three')-.4,{x:560,y:420}],[at('If it only reads')-.5,{o:0},.3]]);X.tile('W',150,[[at('In one of three'),{x:885,y:420}],[at('If it only reads')-.5,{o:0},.3]]);X.tile('O',150,[[at('In one of three')+.4,{x:1210,y:420}],[at('If it only reads')-.5,{o:0},.3]]);R.forEach(([c,k,t,n,w],i)=>{const y=236+i*224,a=at(w)-.1;X.code([c],{y,size:42,w:1190,a});X.tile(k,96,[[a+.4,{x:1340,y:y+8}]]);X.text(t,1470,y+24,{a:a+.5,size:46,mono:true,bold:500,w:340});X.text(n,140,y+124,{a:at(['Everyone else can','Then nobody else','After that, the'][i]),size:40,w:1100,tone:['read','main','accent'][i]})});
  X.text('Rust reads the body and picks the smallest one that works.',110,930,{a:at('Rust looks at'),size:46});
});
scene('quiz1',{set:'pine',sec:S1,head:'Does this compile?'},`
Your turn. This is a question from the book. The closure puts the word world at the end of s. Does this program compile? [7]

It doesn't. The closure borrows s mutably. And that borrow starts where you write the closure, not where you call it. It's still needed in the last line. So the println in the middle isn't allowed to read s.

Swap those two lines, and it works.`,(X,at)=>{
  const y=at('It doesn\'t'),z=at('Swap those');const c=X.code(['fn main() {','    let mut s = String::from("Hello");','    let mut add_suffix = || s.push_str(" world");','    println!("{s}");','    add_suffix();','}'],{y:230,size:44});c.hi(2,at('The closure puts'),at('Does this program'));X.think(at('Does this program'),y-.2,955);
  c.mark(2,'s.push_str(" world")',at('The closure borrows'),at('And that borrow'));c.hi(2,at('where you write the'),z);c.hi(4,at('It\'s still needed'),z);c.hi(3,at('So the println'),z,'accent');X.vbar(1494,c.ly(2)-30,16,c.ly(4)-c.ly(2)+60,{a:at('And that borrow'),b:z,d:1.4});X.text('s is borrowed\nfrom here\nto here',1528,c.ly(3)-82,{a:at('And that borrow')+.3,b:z,size:42,w:280,tone:'main'});
  X.err(['error[E0502]: cannot borrow `s` as immutable','because it is also borrowed as mutable'],{y:760,size:42,a:at('So the println')+.4,b:z});c.sub(3,z,'    add_suffix();').sub(4,z,'    println!("{s}");');c.hi([3,4],z,INF,'read');X.verdict(true,'Hello world',110,770,{a:z+1,size:54});
});
scene('mv',{set:'pine',sec:S1,head:'move: take it with you'},`
Sometimes, the closure should own what it uses, even if it only reads. The usual reason is a thread.

This line starts a thread that prints the list. The thread and main now run side by side. Main might be done first, and then the list is gone, while the thread is still looking at it. So Rust says no. The closure may outlive the current function.

Write move in front of it. Now the list moves into the closure, and goes where the thread goes.`,(X,at)=>{
  const m=at('Write move');const c=X.code(['let list = vec![1, 2, 3];','','thread::spawn(|| println!("From thread: {list:?}"))'],{y:230,size:44,w:1550});c.hi(2,at('This line starts'),at('The thread and main'));c.mark(2,'list:?',at('that prints the list'),at('The thread and main'));c.sub(2,m,'thread::spawn(move || println!("From thread: {list:?}"))');c.mark(2,'move',m+.4,INF,'read');
  const s=at('The thread and main');X.text('main',110,524,{a:s,size:44,w:240});X.bar(360,510,560,80,'runs',{a:s,d:1.8,tone:'main',size:38});X.text('the list',110,634,{a:s,b:m,size:44,w:240});X.bar(360,620,560,80,'[1, 2, 3]',{a:s,d:1.8,b:m,tone:'read',size:38});X.text('the thread',110,744,{a:s,size:44,w:240});X.bar(520,730,1000,80,'runs, and reads the list',{a:s+.4,d:2.6,tone:'sky',size:38});X.verdict(false,'gone',960,624,{a:at('and then the list is gone'),b:m,size:48});
  X.err(['error[E0373]: closure may outlive the current function,','but it borrows `list`, which is owned by the current function'],{y:860,size:38,a:at('So Rust says no'),b:m});X.bar(560,846,920,72,'[1, 2, 3]',{a:at('Now the list moves'),d:1.2,tone:'read',size:38});X.text('the list',110,856,{a:at('Now the list moves'),size:44,w:240});
});
scene('traits',{set:'pine',sec:S1,head:'How often can I call it?'},`
Now the other side. You write a function that takes a closure. So you have to say which closures you accept. There are three traits for that. They're about one question: how often can I call it?

{FnOnce|F N once} means: I will call it once. Every closure can do that.

{FnMut|F N mut} means: I may call it many times, and it may change things.

{Fn|F N} means: I may call it many times, and it changes nothing.

{unwrap_or_else|unwrap or else} asks for {FnOnce|F N once}. It needs the closure one time at most. So it takes any closure at all. Ask for as little as you can, and more closures fit.`,(X,at)=>{
  const up=X.up,z=(x,y,w,hh,t,s,a,tone)=>{const e=h('div','',`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${hh}px;border-radius:34px;background:rgba(18,19,58,.42);border:5px solid ${TONES[tone]};padding:18px 30px`);e.append(h('div','mono',`font-size:50px;font-weight:500;color:${TONES[tone]}`,t),h('div','','font-size:40px;font-weight:600;line-height:1.2',s));X.add(e);X.fade(e,a)};
  const nest=()=>{z(...up?[0,0,1032,520]:[110,226,800,770],'FnOnce','I call it once',at('FnOnce'),'accent');z(...up?[40,140,952,350]:[160,390,700,560],'FnMut','many times, and it may change things',at('FnMut'),'main');z(...up?[80,290,872,170]:[210,610,600,290],'Fn','many times, and it changes nothing',at('Fn',0,3),'read')};if(up)X.group([0,0,1032,520],at('FnOnce'),undefined,nest,[-1000,226]);else nest();
  const u=at('unwrap_or_else');const g=X.code(['fn takes_a_closure<F>(f: F)','where','    F: ???'],{x:950,y:226,size:44,w:860,b:u-.1});g.mark(2,'???',at('So you have to say'),at('FnOnce'));g.sub(2,at('FnOnce'),'    F: FnOnce()');g.sub(2,at('FnMut'),'    F: FnMut()');g.sub(2,at('Fn',0,3),'    F: Fn()');const c=X.code(['fn unwrap_or_else<F>(self, f: F) -> T','where','    F: FnOnce() -> T','{','    match self {','        Some(x) => x,','        None => f(),','    }','}'],{x:950,y:226,size:35,w:860,a:u+.1});c.hi(2,at('asks for'),at('It needs the closure'));c.hi(6,at('It needs the closure'),at('So it takes any'));c.hi(2,at('So it takes any'),INF);X.text('Ask for as little as you can.',960,800,{a:at('Ask for as little'),size:46,w:850,tone:'lamp'});
});
scene('sort',{set:'pine',sec:S1,head:'Sorting calls it many times'},`
{sort_by_key|sort by key} calls your closure again and again, while it puts things in order. So it wants {FnMut|F N mut}.

Say that you want to count those calls. This closure pushes a String into a list each time. The first time, the String moves out of the variable, and into the list. The second time, there's nothing left to move. So this closure only works once. And Rust sees that before you run it.

A counter is fine. Adding one changes something. But it doesn't give anything away.`,(X,at)=>{
  const k=at('A counter is fine');const c=X.code(['list.sort_by_key(|r| {','    sort_operations.push(value);','    r.width','});'],{y:230,size:46});c.mark(0,'sort_by_key',.6,at('Say that you want'));c.hi(1,at('This closure pushes'),k,'accent');c.sub(1,k,'    num_sort_operations += 1;');c.hi(1,k,INF,'read');
  const f=at('The first time'),s=at('The second time');X.zone(1080,230,730,330,'sort_operations',at('This closure pushes'),k);const e=X.cell('closure called',400,96,[[at('This closure pushes')+.5,{x:180,y:650}],[f+.5,{x:1120,y:340,lift:60},.9],[k-.1,{o:0},.3]],{size:44});X.text('value',110,590,{a:at('This closure pushes')+.4,b:k,size:40,mono:true,bold:400,w:300});const q=h('div','slot','position:absolute;left:180px;top:650px;width:400px;height:96px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:600;color:#c9ccf5','moved');X.add(q);X.fade(q,f+1.2,k,0);X.verdict(false,'nothing left to push',640,664,{a:s+.6,b:k,size:46});
  X.err(['error[E0507]: cannot move out of `value`,','a captured variable in an `FnMut` closure'],{y:810,size:42,a:at('And Rust sees'),b:k});X.verdict(true,'FnMut: it changes something, and it can be called again',110,640,{a:k+1,size:46});
});
scene('iter',{set:'plum',sec:S2,head:'An iterator hands out one item at a time'},`
Now the second half: iterators. You get one by calling iter on a list. And then, nothing happens. Iterators are lazy. They don't do any work, until someone asks for an item.

Asking means calling next. You get a one. Then a two. Then a three. And then you get None, and that's the end.

So that's all that an iterator has to have: one method, called next. A for loop calls it for you, until it sees None.`,(X,at)=>{
  const c=X.code(['let v1 = vec![1, 2, 3];','let mut v1_iter = v1.iter();','','v1_iter.next();  // Some(&1)','v1_iter.next();  // Some(&2)','v1_iter.next();  // Some(&3)','v1_iter.next();  // None'],{y:230,size:44});c.hi(1,at('by calling iter'),at('Asking means'));const T=[at('You get a one'),at('Then a two'),at('Then a three'),at('And then you get None')];c.show(3,at('Asking means')).show(4,T[1]-.2).show(5,T[2]-.2).show(6,T[3]-.2);T.forEach((t,i)=>c.hi(3+i,t,T[i+1]??at('So that\'s all'),i<3?'read':'accent'));
  const H=X.heap(['1','2','3'],{x:1130,y:300,cw:170,ch:130,size:60,label:'v1',a:.6});const p=h('div','',`width:0;height:0;border:34px solid transparent;border-bottom:52px solid ${TONES.main};border-top:0`);X.add(p);X.put(p,[[at('by calling iter')+.4,{x:H.cell(0)[0]-34,y:450}],[T[0]+.5,{x:H.cell(1)[0]-34}],[T[1]+.5,{x:H.cell(2)[0]-34}],[T[2]+.5,{x:H.cell(2)[0]+144}]]);X.text('v1_iter',1130,520,{a:at('by calling iter')+.4,size:40,mono:true,bold:400,w:500,tone:'main'});X.text('It waits.',1130,580,{a:at('And then, nothing'),b:at('Asking means'),size:46,w:600});
  X.code(['for val in v1.iter() {','    println!("Got: {val}");','}'],{y:760,size:44,a:at('A for loop calls'),w:1012}).mark(0,'v1.iter()',at('A for loop calls')+.4);X.text('calls next()\nuntil it sees None',1170,800,{a:at('until it sees None')-.6,size:44,w:640,tone:'main'});
});
scene('kinds',{set:'plum',sec:S2,head:'Three ways to start'},`
There are three ways to start, and again you know them. {iter|iter} lends you each item. {iter_mut|iter mut} lends them, and lets you change them. And {into_iter|into iter} gives them to you for good.

A for loop picks one of them, too. For x in ampersand shoes only borrows. For x in shoes, without the ampersand, uses up the whole list. When Rust says that a value was moved, and you only see a harmless loop above it, that's often why.`,(X,at)=>{
  const F=at('A for loop picks'),up=X.up,draw=()=>{[['shoes.iter()','R','&Shoe','for s in &shoes','iter'],['shoes.iter_mut()','W','&mut Shoe','for s in &mut shoes','iter_mut'],['shoes.into_iter()','O','Shoe','for s in shoes','into_iter']].forEach(([m,k,t,f,w],i)=>{const y=up?60+i*262:300+i*170,a=at(w)-.1;X.code([m],{x:up?0:110,y,size:up?42:46,w:up?520:560,a});X.tile(k,92,[[a+.3,{x:up?560:710,y:y+(up?10:12)}]]);X.text(t,up?680:830,y+(up?26:28),{a:a+.4,size:46,mono:true,bold:500,w:330});X.code([f],{x:up?0:1180,y:up?y+116:y,size:up?42:46,w:up?1032:630,a:[at('For x in ampersand'),F+.5,at('For x in shoes, w')][i]})});
  X.text('the method',up?6:110,up?0:236,{a:.5,size:38,tone:'lamp',w:500});X.text('what you get',up?560:710,up?0:236,{a:at('lends you each'),size:38,tone:'lamp',w:440});if(!up)X.text('the loop that does it',1180,236,{a:F,size:38,tone:'lamp',w:600})};if(up)X.group([0,0,1032,830],.5,undefined,draw,[110,236]);else draw();
  X.err(['error[E0382]: borrow of moved value: `shoes`','`shoes` moved due to this implicit call to `.into_iter()`'],{y:X.up?1040:840,size:40,a:at('When Rust says')});
});
scene('chain',{set:'plum',sec:S2,head:'Build the chain, then ask for the result'},`
Most of the time, you don't call next yourself. You build a chain.

map makes something new out of each item. filter keeps the ones that you want. Each of them gives you another iterator.

So this line adds one to every number. Or does it? Rust gives you a warning: iterators are lazy, and do nothing unless consumed. You built the chain, but nobody asked for anything.

So at the end, somebody has to. collect asks for everything, and puts it into a list. sum adds it all up. You do have to say what collect should make, because it can make many things. Vec of underscore means: a list, and work out the rest.`,(X,at)=>{
  const g=at('So this line'),q=at('So at the end');X.box(110,330,810,170,{a:at('map makes'),b:g-.1,name:'.map(|x| …)',sub:'makes something new out of each',size:48,ss:40});X.box(1000,330,810,170,{a:at('filter keeps'),b:g-.1,name:'.filter(|x| …)',sub:'keeps the ones you want',size:48,ss:40});X.text('Both give you another iterator.',110,590,{a:at('Each of them gives'),b:g-.1,size:48,tone:'lamp'});X.code(['numbers.iter().filter(|x| **x > 2).map(|x| x + 1)'],{y:720,size:46,a:at('You build a chain'),b:g-.1});
  const c=X.code(['let v1 = vec![1, 2, 3];','v1.iter().map(|x| x + 1);'],{y:230,size:46,a:g+.2,b:q-.1,w:900});c.hi(1,g+.4,q,'main');X.err(['warning: unused `Map` that must be used','iterators are lazy and do nothing unless consumed'],{y:470,size:42,a:at('Rust gives you'),b:q-.1});X.heap(['1','2','3'],{x:1130,y:250,cw:130,ch:110,size:54,a:g+.4,b:q-.1});X.text('Nobody asked.',1130,400,{a:at('but nobody asked'),b:q-.1,size:46,w:600,tone:'accent'});
  const d=X.code(['let v1 = vec![1, 2, 3];','let v2: Vec<_> = v1.iter().map(|x| x + 1).collect();','let total: i32 = v1.iter().sum();'],{y:230,size:46,a:q+.2});d.show(2,at('sum adds')-.2);d.mark(1,'.collect()',at('collect asks'),at('sum adds'),'read');d.mark(2,'.sum()',at('sum adds'),at('You do have to'),'read');d.mark(1,'Vec<_>',at('You do have to'),INF);
  X.heap(['1','2','3'],{x:110,y:640,cw:140,ch:120,size:56,label:'v1',a:q+.4});const k=at('collect asks');X.arrow([590,700],[810,700],{a:k});X.text('+ 1',660,622,{a:k,size:44,w:200,tone:'main'});X.heap(['2','3','4'],{x:840,y:640,cw:140,ch:120,size:56,label:'v2',tone:'read',a:k+.4,step:.25});X.box(1420,640,390,120,{a:at('sum adds')+.3,name:'total = 6',size:46,tone:'sky'});
});
scene('flow',{set:'plum',sec:S2,head:'The items go through one by one'},`
Here's a chain from the book. You have some shoes, and you want the ones in your size. The filter asks the closure about each shoe. And the closure uses {shoe_size|shoe size}, from outside. A plain function couldn't do that.

Now watch how it runs. It doesn't take the whole list through one step, and then through the next. The first shoe goes all the way through. Then the second one comes. It's too big, so it drops out. And then the third.`,(X,at)=>{
  const c=X.code(['fn shoes_in_size(shoes: Vec<Shoe>, shoe_size: u32) -> Vec<Shoe> {','    shoes.into_iter().filter(|s| s.size == shoe_size).collect()','}'],{y:230,size:41});c.mark(1,'.filter(|s| s.size == shoe_size)',at('The filter asks'),at('And the closure uses'));c.mark(1,'shoe_size',at('And the closure uses'),at('Now watch'),'read');c.mark(0,'shoe_size: u32',at('from outside'),at('Now watch'),'read');
  const w=at('Now watch')-.1;X.zone(110,530,560,250,'shoes',at('You have some')+.1);X.zone(1250,530,560,250,'the result',w);const G=h('div','',`position:absolute;left:880px;top:530px;width:160px;height:250px;border-radius:24px;border:8px solid ${TONES.main};display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:700`,'10?');X.add(G);X.fade(G,at('The filter asks'));
  const a=at('You have some')+.4,T=[at('The first shoe'),at('Then the second'),at('And then the third')];[['10','sneaker',1],['13','sandal',0],['10','boot',2]].forEach(([n,s,p],i)=>{const e=h('div','cellv',`width:150px;height:140px;background:${TONES.second};box-shadow:0 8px 0 ${SHADE.second};flex-direction:column;line-height:1.15;font-size:52px`);e.append(h('div','',"",n),h('div','','font-size:30px;font-weight:600',s));X.add(e);const t=T[i];X.put(e,[[a+i*.15,{x:140+i*170,y:612}],[t+.1,{x:884,y:585,lift:30},.8],p?[t+1.1,{x:1110+p*170,y:612,lift:30},.8]:[t+1.3,{x:884,y:850,o:.35,g:1},.7]])});X.verdict(false,'13 isn’t 10',1070,870,{a:T[1]+1.5,size:44});
});
scene('quiz2',{set:'plum',sec:S2,head:'What does it print?'},`
Your turn. Both lines have a filter that keeps the even numbers, and a map that doubles them. Only the order is different. What do we get for the first item of each? [8]

Four, and two. The first line throws out the odd numbers. What's left is two and four, and then it doubles them. The second line doubles first. After that, every number is even. So the filter keeps them all.

Read a chain from left to right, like a pipe.`,(X,at)=>{
  const y=at('Four, and two');const c=X.code(['let v = vec![1, 2, 3, 4];','let a: Vec<_> = v.iter().filter(|x| *x % 2 == 0).map(|x| x * 2).collect();','let b: Vec<_> = v.iter().map(|x| x * 2).filter(|x| x % 2 == 0).collect();','println!("{} {}", a[0], b[0]);'],{y:230,size:37});c.mark(1,'filter(|x| *x % 2 == 0)',at('Both lines have'),at('Only the order'));c.mark(2,'filter(|x| x % 2 == 0)',at('Both lines have'),at('Only the order'));c.mark(1,'map(|x| x * 2)',at('and a map'),at('Only the order'),'read');c.mark(2,'map(|x| x * 2)',at('and a map'),at('Only the order'),'read');X.think(at('What do we get'),y-.2,955);
  c.sub(3,y,'println!("{} {}", a[0], b[0]);  // 4 2');c.hi(3,y,at('The first line'),'read');const A=at('The first line'),B=at('The second line');c.hi(1,A,B);c.hi(2,B,at('Read a chain'));
  const[x0,step,cw,ch,gap,x1]=X.up?[62,352,62,84,6,0]:[210,560,104,96,8,110];
  const row=(yy,n,s,t)=>{X.text(n,x1,yy+(X.up?16:26),{a:s[0][1],size:48,mono:true,bold:500,w:X.up?50:100});s.forEach(([cells,a],i)=>{const x=x0+i*step,m=yy+ch/2;X.heap(cells,{x,y:yy,cw,ch,gap,size:46,a,tone:i===2?'read':'second'});if(i<2)X.arrow([x+cells.length*(cw+gap)+12,m],[x+step-15,m],{a:s[i+1][1]-.3,d:.3})})};
  const both=(ya,yb)=>{row(ya,'a',[[['1','2','3','4'],A],[['2','4'],A+.8],[['4','8'],at('and then it doubles')]]);row(yb,'b',[[['1','2','3','4'],B],[['2','4','6','8'],B+.8],[['2','4','6','8'],at('So the filter keeps')]])};if(X.up)X.group([0,0,1032,280],A,undefined,()=>both(0,180),[110,560]);else both(560,750);
});
scene('project',{set:'cobalt',sec:S3,head:'The search, as a chain'},`
Back to the search program from the last chapter. Search had an empty list, a loop, an if, and a push.

Now it says what it wants. Take the lines, keep those that contain the query, and collect them. No list that changes along the way.

And do you remember the two clones in config build? It only had a borrowed list of arguments, so it had to copy the Strings. Now it takes the iterator itself. Each call of next gives it one String, to keep. So the clones are gone.`,(X,at)=>{
  const n=at('Now it says'),q=at('And do you remember'),k=at('Now it takes');const c=X.code(['pub fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {','    let mut results = Vec::new();','','    for line in contents.lines() {','        if line.contains(query) {','            results.push(line);','        }','    }','','    results','}'],{y:226,size:40,b:n-.1});c.hi(1,at('an empty list'),at('a loop, an if'));c.hi(3,at('a loop, an if'),n);c.hi(4,at('an if, and'),n);c.hi(5,at('and a push'),n);
  const d=X.code(['pub fn search<\'a>(query: &str, contents: &\'a str) -> Vec<&\'a str> {','    contents','        .lines()','        .filter(|line| line.contains(query))','        .collect()','}'],{y:226,size:40,a:n+.1,b:q-.1});d.hi(2,at('Take the lines'),at('keep those that'),'read');d.hi(3,at('keep those that'),at('and collect them'),'read');d.hi(4,at('and collect them'),at('No list that'),'read');
  const e=X.code(['fn build(args: &[String]) -> Result<Config, &\'static str> {','    let query = args[1].clone();','    let file_path = args[2].clone();'],{y:226,size:40,a:q+.1,file:'Chapter 12'});e.mark(1,'.clone()',at('the two clones'),INF,'accent');e.mark(2,'.clone()',at('the two clones'),INF,'accent');e.mark(0,'&[String]',at('It only had'),k,'accent');
  const f=X.code(['fn build(mut args: impl Iterator<Item = String>) -> Result<Config, &\'static str> {','    args.next();  // the name of the program','    let query = match args.next() {','        Some(arg) => arg,','        None => return Err("Didn\'t get a query string"),','    };'],{y:560,size:33,a:k,file:'Now'});f.mark(0,'impl Iterator<Item = String>',k+.3,at('Each call of next'),'read');f.mark(2,'args.next()',at('Each call of next'),INF,'read');f.hi(3,at('to keep. So')-.3,INF,'read');
});
scene('speed',{set:'cobalt',sec:S4,head:'Is it slower than a loop?'},`
Isn't all of this slower than a plain loop? The book measured it. It searched the whole text of a Sherlock Holmes book, for the word the.

The loop took nineteen point six milliseconds. The chain took nineteen point two. That's the same, really.

The compiler takes the chain apart, and builds nearly the same machine code that you'd write by hand. In Rust, you'll hear this called: a zero cost abstraction. So write whichever one is easier to read.`,(X,at)=>{
  const l=at('The loop took'),k=at('The chain took');X.text('for loop',110,276,{a:.5,size:48,mono:true,bold:500,w:400});X.text('iterators',110,456,{a:.5,size:48,mono:true,bold:500,w:400});X.bar(480,250,1177,120,'19.6 ms',{a:l,d:1.6,tone:'sky',size:50});X.bar(480,430,1154,120,'19.2 ms',{a:k,d:1.6,tone:'read',size:50});X.text('Searching “The Adventures of Sherlock Holmes” for “the” (13.4)',480,590,{a:at('It searched'),size:38,w:1330,tone:'lamp'});
  X.box(110,730,700,150,{a:at('The compiler takes'),name:'.lines().filter(…)',sub:'what you write',size:46,ss:40});X.arrow([830,805],[1090,805],{a:at('and builds nearly')});X.box(1110,730,700,150,{a:at('and builds nearly')+.4,name:'a tight loop',sub:'what the machine runs',mono:false,size:48,ss:40,tone:'read'});
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'Are you away from Zulip?'},`
boq is full of these chains. Here, it has to find out if you're away from Zulip. If you are, it may send you a notification.

Start on the inside. It goes through the clients that you have open, and asks each one: can you take messages? {any|any} stops at the first yes.

One line up, {is_some_and|is some and} is for when you have no clients at all. Then the answer is false, and the closure never runs.

And now look at the very front. There's an exclamation mark, and it turns everything around. So it reads: you're away, if none of your clients can take messages. In a long chain, look for that one first.`,(X,at)=>{
  const c=X.code(['fn receiver_is_off_zulip(queues: &Queues, user_id: UserId) -> bool {','    !queues.for_user(user_id).is_some_and(|client_keys| {','        client_keys','            .iter()','            .any(|&client_key| queues.get(client_key).accepts_messages())','    })','}'],{y:230,size:36,file:'boq/src/notice.rs'});c.hi([2,3,4],at('Start on the inside'),at('One line up'),'read');c.mark(4,'.any(',at('stops at the first')-.4,at('One line up'));c.mark(1,'.is_some_and(',at('One line up'),at('And now look'));c.mark(1,'!',at('There\'s an excl'),INF,'accent');
  const s=at('Start on the inside'),v=at('And now look');[['phone','no'],['desktop','yes'],['browser','']].forEach(([n,r],i)=>{X.box(110+i*430,730,400,120,{a:s+.6+i*.2,b:v-.1,name:n,mono:false,size:46});if(r)X.verdict(r==='yes',r,140+i*430,870,{a:at('can you take')+.4+i*.8,b:v-.1,size:44})});X.text('any stops here',1000,885,{a:at('stops at the first'),b:v-.1,size:42,w:600,tone:'main'});
  X.box(110,740,700,150,{a:at('you\'re away, if'),name:'no client takes messages',sub:'any is false, ! makes it true',mono:false,size:46,ss:40,tone:'accent'});X.arrow([830,815],[1010,815],{a:at('you\'re away, if')+.4,d:.3});X.box(1030,740,780,150,{a:at('you\'re away, if')+.6,name:'you’re away',sub:'boq may send a notification',mono:false,size:46,ss:40,tone:'main'});
});
scene('recap',{set:'cobalt',sec:'Chapter 13',head:'What to remember',tail:.8},`
That's chapter thirteen. A closure can use what's around it. Usually it borrows, and move makes it take things along.

When you take a closure, ask for as little as you can. {FnOnce|F N once} accepts them all.

Iterators are lazy. collect, sum, or a for loop makes them run.

And iter lends, iter mut lends for changes, and into iter gives the items away.`,(X,at)=>{
  X.recap(['A closure can use what’s around it. move makes it take things along.','FnOnce: called once. FnMut: many times. Fn: many times, no changes.','Iterators are lazy. collect, sum or a for loop makes them run.','iter() lends, iter_mut() lends for changes, into_iter() gives away.'],[at('A closure can use'),at('When you take'),at('Iterators are lazy'),at('And iter lends')]);
});
})();
