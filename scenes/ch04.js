(()=>{
chapter({num:4,title:'Understanding ownership'});
const S41='4.1  What is ownership?',S42='4.2  References and borrowing',S43='4.3  Fixing ownership errors',S44='4.4  The slice type';
scene('open',{set:'cobalt',tail:.4},`
Chapter four is about ownership. It's the idea that lets Rust keep memory safe without a garbage collector, and it's what feels newest when you start.

We'll look at what ownership is, how borrowing works, how to fix the errors everyone hits, and finally, slices.`,(X,at)=>{
  X.title('4','Understanding ownership','The Rust Book, Brown University edition');
  [['4.1','Ownership','what ownership is'],['4.2','Borrowing','how borrowing'],['4.3','Fixing errors','how to fix'],['4.4','Slices','finally, slices']].forEach(([n,s,w],i)=>X.box(110+i*430,800,408,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('safe',{set:'cobalt',sec:S41,head:'Safe means: no undefined behavior'},`
Start with the word safe. In Rust it has an exact meaning. A safe program never has undefined behavior.

Here's a tiny example. This program calls read before x has a value. If that were allowed to run, read would pick up whatever happened to be sitting in the machine, and nobody can say what happens next. It might seem to work. It might crash. It might be the hole an attacker needs.

Python would notice this while the program runs, and raise an error. Rust refuses to compile it at all. So the bug never ships, and the running program doesn't spend time checking.`,(X,at)=>{
  const c=X.code(`
fn read(y: bool) {
    if y { println!("y is true!"); }
}

fn main() {
    read(x);      // x has no value yet
    let x = true;
}`,{y:230,size:38,a:at('Here\'s a tiny')});
  c.hi(5,at('calls read'),at('Python would'));c.hi(6,at('before x has'),at('If that were'),'read');
  X.box(110,300,1000,240,{a:.8,b:at('Here\'s a tiny')-.3,name:'safe',sub:'never has undefined behavior',mono:false,size:96,ss:52,tone:'read'});
  const b=X.box(1240,240,560,170,{a:at('whatever happened'),name:'y = ?',sub:'some leftover value',size:56});
  [['It might seem to work','seem to work'],['It might crash','might crash'],['It might be a security hole','the hole an']].forEach(([s,w],i)=>X.box(1240,440+i*108,560,90,{a:at(w),name:s,mono:false,size:38}));
  X.err(['error[E0425]: cannot find value `x` in this scope'],{y:800,a:at('refuses to compile')});
  X.verdict(true,'Caught early',1340,808,{a:at('the bug never')});
});
scene('stack',{set:'cobalt',sec:S41,head:'Variables live on the stack'},`
To see what ownership protects, we need a picture of memory. Every function call gets a frame, which holds that function's variables. Main starts, and its frame holds n, which is five.

Now main calls plus one. A new frame goes onto the stack, and the value of n is copied into x. The function returns six, its frame disappears, and six lands in y.

So frames come and go by themselves, and reading a simple value just copies it.`,(X,at)=>{
  const c=X.code(`
fn main() {
    let n = 5;
    let y = plus_one(n);
    println!("The value of y is: {y}");
}

fn plus_one(x: i32) -> i32 {
    x + 1
}`,{y:240,size:38});
  X.zone(1180,240,630,640,'Stack',at('a picture of memory'));
  const m=X.frame('main',['n',['y',at('six lands')]],{x:1230,y:310,w:530,a:at('Every function call')});
  c.hi(1,at('Main starts'),at('Now main'));m.val(0,'5',at('which is five'));
  const d=at('its frame disappears');
  c.hi(2,at('Now main'),at('A new frame'));c.hi([6,7],at('A new frame'),d,'read');
  const p=X.frame('plus_one',['x'],{x:1230,y:600,w:530,a:at('A new frame'),b:d});
  const s0=m.slot(0),s1=p.slot(0),s2=m.slot(1);
  p.val(0,'5',at('the value of n'),{from:s0,tone:'read'});
  X.cell('6',s2.w,s2.h-6,[[at('returns six'),{x:s1.x,y:s1.y}],[at('six lands')-.2,{x:s2.x,y:s2.y,lift:30},.8]],{size:36,tone:'main'});
  c.hi(2,at('six lands'),at('So frames'));
});
scene('heap',{set:'cobalt',sec:S41,head:'Big data lives on the heap'},`
Copying is fine for one number. But this array holds a million of them, and with plain variables, let b equal a copies them all.

So for large data, or data that can grow, Rust uses a second region, the heap, and passes a pointer around instead. {Box::new|Box new} puts the array on the heap. Now, let b equal a copies only the pointer. There's still just one array.`,(X,at)=>{
  const sw=at('puts the array');
  const c=X.code(['let a = [0; 1_000_000];','let b = a;'],{y:240,size:42,w:1000});
  c.sub(0,sw,'let a = Box::new([0; 1_000_000]);');c.hi(0,at('this array'),at('let b equal'));c.hi(1,at('let b equal'),at('So for large'));c.hi(0,sw,at('Now, let b'));c.hi(1,at('Now, let b'));
  const sp=at('So for large')-.1;
  const many=X.up?10:18;
  const row=(y,n,a)=>{X.text(n,150,y+22,{mono:true,size:44,a,b:sp,w:80});for(let i=0;i<many;i++)X.cell(i==many-2?'…':'0',72,76,[[a+.05*i,{x:230+i*84,y}],[sp,{o:0},.3]],{size:36})};
  const copies=()=>{X.zone(110,460,X.up?980:1700,400,'Stack',.6,sp);row(550,'a',at('this array'));row(700,'b',at('copies them all'))};if(X.up)X.group([110,460,980,400],.6,sp,copies);else copies();
  X.text('1,000,000 numbers, twice',X.up?570:1290,390,{a:at('copies them all')+.6,b:sp,size:40,w:520,tone:'main',align:'right'});
  X.zone(110,460,560,400,'Stack',sp+.4);X.zone(760,460,1050,400,'Heap',at('a second region'));
  const f=X.frame('main',['a','b'],{x:150,y:530,w:480,a:sp+.5});
  const o=X.heap(['0','0','0','0','0','0','0','0','…','0'],{x:860,y:640,cw:78,ch:86,a:sw+.3,step:.05,label:'one array, 1,000,000 numbers'});
  f.ptr(0,o.left,{a:sw+.7,bow:-10});const mv=at('copies only the pointer');
  f.ptr(1,[o.x-14,o.y+66],{a:mv,bow:20});
});
scene('free',{set:'cobalt',sec:S41,head:'Who frees the heap?'},`
Stack frames clean up after themselves. But when should heap memory be freed? In C, you call free yourself, and that's easy to get wrong. Free too early, and a pointer is left aiming at memory that's gone.

Rust doesn't let you free by hand. A first idea for a rule would be: when a variable goes away, free the box it points to. But here a and b point to the same box. We'd free it twice, and that's undefined behavior too.

So Rust adds one idea. Every box has exactly one owner. Let b equal a moves ownership from a to b. At the end, only the owner, b, frees the box. Once.`,(X,at)=>{
  const p2=at('Rust doesn\'t let')-.2,p3=at('So Rust adds');
  const c=X.code(['let b = Box::new([0; 100]);','free(b);','assert!(b[0] == 0);'],{y:240,size:42,a:at('In C, you'),b:p2,file:'If Rust had free()'});
  c.hi(1,at('Free too early'),at('and a pointer'));c.hi(2,at('and a pointer is'),INF,'accent');
  X.zone(110,580,520,300,'Stack',.5,p2);X.zone(740,580,1070,300,'Heap',at('But when should'),p2);
  const f=X.frame('main',['b'],{x:150,y:680,w:440,a:.9,b:p2});const o=X.heap(['0','0','0','0','0','…','0'],{x:900,y:700,cw:86,ch:86,a:at('In C, you')+.2,b:p2});o.free(at('Free too early')+.4);
  f.ptr(0,o.left,{a:at('In C, you')+.5,dead:at('a pointer is left'),b:p2});
  const q=p2+.4;const d=X.code(['let a = Box::new([0; 1_000_000]);','let b = a;'],{y:240,size:42,a:q});
  X.zone(110,500,560,380,'Stack',q);X.zone(780,500,1030,380,'Heap',q);
  const g=X.frame('main',['a','b'],{x:150,y:570,w:480,a:q});const o2=X.heap(['0','0','0','0','0','…','0'],{x:900,y:660,cw:86,ch:90,a:q+.2,label:'the box'});
  const mv=at('moves ownership');
  g.ptr(0,[o2.x-14,o2.y+30],{a:q+.4,b:mv+.4,bow:-6});g.ptr(1,[o2.x-14,o2.y+62],{a:q+.6,bow:10});
  X.text('free',1440,560,{a:at('We\'d free it'),b:p3,size:46,tone:'accent',w:200});X.text('free again!',1440,612,{a:at('We\'d free it')+.7,b:p3,size:46,tone:'accent',w:400});
  c.on;d.hi(1,mv,at('At the end'));
  X.tile('O',92,[[at('exactly one owner'),{x:690,y:560}],[mv,{x:690,y:690,lift:60},.9]]);
  g.gone(0,mv+.4);X.verdict(true,'Freed once, by its owner',1130,260,{a:at('frees the box. Once')});
});
scene('move',{set:'cobalt',sec:S41,head:'Moving a String'},`
The same goes for every type that keeps data on the heap, like String, Vec and HashMap. Follow this string. First owns the letters Ferris, on the heap.

Calling add suffix moves ownership into the parameter, name. The new text doesn't fit, so push str gets a bigger piece of heap, copies the letters over, and frees the old piece. Then name is returned, and full is the owner.

And first? It would still point at the old memory, which is gone. So if you use first now, Rust stops you. Borrow of moved value, error {E0382|E zero three eight two}. After a move, the old name can't be used.`,(X,at)=>{
  const c=X.code(`
fn main() {
    let first = String::from("Ferris");
    let full = add_suffix(first);
    println!("{full}, was {first}");
}

fn add_suffix(mut name: String) -> String {
    name.push_str(" Jr.");
    name
}`,{y:220,size:34});
  c.hi(1,at('First owns'),at('Calling add'));c.hi(2,at('Calling add'),at('The new text'));c.hi(7,at('The new text'),at('Then name is'));c.hi(8,at('Then name is'),at('and full is'));c.hi(2,at('and full is'),at('And first?'));c.hi(3,at('if you use first'),INF,'accent');
  const rt=at('and full is');
  X.zone(1080,220,730,290,'Heap',at('Follow this'));X.zone(1080,530,730,420,'Stack',at('Follow this'));
  const o=X.heap('Ferris',{x:1130,y:290,cw:50,ch:60,gap:5,size:34,a:at('the letters Ferris')});
  const n=X.heap('Ferris Jr.',{x:1130,y:400,cw:50,ch:60,gap:5,size:34,a:at('gets a bigger'),step:.05,tone:'read'});
  o.freeAt=at('frees the old');X.text('freed',1470,300,{a:o.freeAt+.1,size:34,tone:'accent',w:200});
  const f=X.frame('main',['first',['full',rt]],{x:1105,y:590,w:320,vw:110,a:at('Follow this')});
  const g=X.frame('add_suffix',['name'],{x:1445,y:590,w:340,vw:110,a:at('moves ownership'),b:rt-.1});
  const mv=at('moves ownership'),nt=at('copies the letters');
  X.arrow(f.mid(0),[1118,322],{a:at('the letters Ferris')+.2,b:mv+.3,vert:true,bow:-60});f.gone(0,mv+.3,'moved',at('It would still')-.3);
  X.arrow(g.mid(0),[1430,362],{a:mv+.5,b:nt,vert:true,bow:40});X.arrow(g.mid(0),[1560,470],{a:nt+.1,b:rt-.1,vert:true});
  X.arrow(f.mid(1),[1300,470],{a:rt+.2,vert:true});
  X.arrow(f.mid(0),[1118,322],{a:at('It would still'),tone:'accent',dash:true,vert:true,bow:-60});
  X.err(['error[E0382]: borrow of moved value: `first`'],{y:X.up?980:830,size:35,a:at('Rust stops you')});
});
scene('clone',{set:'cobalt',sec:S41,head:'clone makes a second copy'},`
If you really need both, clone it. Clone copies the letters into a new piece of heap, so there are two strings with two owners. One can be moved away, and the other stays usable.

It costs time and memory, though. So clone on purpose, not just to make an error go away.`,(X,at)=>{
  const c=X.code(`
let first = String::from("Ferris");
let first_clone = first.clone();
let full = add_suffix(first_clone);
println!("{full}, originally {first}");`,{y:240,size:42});
  c.hi(1,at('Clone copies'),at('One can be'));c.hi(2,at('One can be'),at('and the other'));c.hi(3,at('and the other'));
  X.zone(110,590,740,340,'Stack',.4);X.zone(930,590,880,340,'Heap',.4);
  const f=X.frame('main',['first',['first_clone',at('Clone copies')]],{x:150,y:660,w:660,a:.5});
  const o=X.heap('Ferris',{x:1100,y:660,cw:78,ch:78,a:.6}),n=X.heap('Ferris',{x:1100,y:800,cw:78,ch:78,a:at('into a new piece'),step:.08,tone:'read'});
  f.ptr(0,o.left,{a:.9});f.ptr(1,n.left,{a:at('into a new piece')+.5,b:at('moved away')});f.gone(1,at('moved away'));
  X.verdict(true,'Compiles',1330,260,{a:at('stays usable')});
});
scene('refs',{set:'plum',sec:S42,head:'Lend it, don’t give it away'},`
Moving everything around gets tiresome. This greet function takes two strings and prints them, and now main can't use them anymore.

So instead of giving the strings away, we lend them. The ampersand makes a reference: a pointer that doesn't own what it points to. {g1|g one} points to {m1|m one}, and {m1|m one} still owns the letters.

When greet ends, its references go away, and nothing on the heap is freed, because greet never owned anything. Main can keep using both strings. Making a reference is called borrowing.`,(X,at)=>{
  const sw=at('The ampersand');
  const c=X.code(`
fn main() {
    let m1 = String::from("Hello");
    let m2 = String::from("world");
    greet(m1, m2);
    let s = format!("{m1} {m2}");
}

fn greet(g1: String, g2: String) {
    println!("{g1} {g2}!");
}`,{y:220,size:34});
  c.hi(3,at('takes two'),at('So instead'));c.hi(4,at('and now main'),at('So instead'),'accent');c.sub(3,sw,'    greet(&m1, &m2);');c.sub(7,sw,'fn greet(g1: &String, g2: &String) {');c.hi([3,7],sw,at('When greet ends'));c.hi(4,at('Main can keep'),INF,'read');
  X.err(['error[E0382]: borrow of moved value: `m1`'],{y:810,size:36,a:at('main can\'t use'),b:sw-.2});
  const z=at('a pointer that');
  X.zone(900,220,480,560,'Stack',z);X.zone(1420,220,390,300,'Heap',z);
  const f=X.frame('main',['m1','m2'],{x:930,y:290,w:420,a:z}),o=X.heap('Hello',{x:1450,y:300,cw:56,ch:64,gap:6,a:z+.2}),o2=X.heap('world',{x:1450,y:410,cw:56,ch:64,gap:6,a:z+.3});
  f.ptr(0,o.left,{a:z+.5,d:.4});f.ptr(1,o2.left,{a:z+.6,d:.4});const e=at('its references go');
  const g=X.frame('greet',['g1','g2'],{x:930,y:550,w:420,a:z+.5,b:e});
  const p=g.mid(0),q=g.mid(1);X.arrow([p[0]-20,p[1]],[f.x+92,f.slot(0).y+52],{a:at('points to m1'),b:e,tone:'read',hv:true});X.arrow([q[0]-20,q[1]],[f.x+92,f.slot(1).y+52],{a:at('points to m1')+.4,b:e,tone:'read',hv:true});
  X.tile('O',56,[[at('still owns')+.1,{x:1094,y:f.slot(0).y+2}]]);
  X.verdict(true,'Nothing freed. main goes on.',110,820,{a:at('because greet never')});
});
scene('deref',{set:'plum',sec:S42,head:'* follows a pointer to its data'},`
To follow a pointer to its data, you write a star. Star x reads the number in the box. Star x plus equals one changes it. And through a reference to the box, it takes two stars to reach the number.

You won't write the star that often. When you call a method with a dot, Rust follows the pointers for you.`,(X,at)=>{
  const c=X.code(`
let mut x: Box<i32> = Box::new(1);
let a = *x;       // a is 1
*x += 1;          // the box holds 2
let r = &x;
let b = **r;      // b is 2`,{y:240,size:42});
  const d=at('You won\'t write');
  c.hi(1,at('Star x reads'),at('Star x plus'));c.hi(2,at('Star x plus'),at('And through'));c.hi([3,4],at('And through'),d);
  X.zone(1130,240,360,400,'Stack',.4);X.zone(1540,240,270,300,'Heap',.4);
  const f=X.frame('main',['x',['r',at('And through')]],{x:1155,y:320,w:310,vw:120,rh:110,a:.4});const o=X.heap(['1'],{x:1640,y:350,cw:100,ch:90,size:48,a:.6});f.ptr(0,o.left,{a:.8});o.set(0,at('changes it'),'2');
  const p=f.mid(1);X.arrow([p[0]-30,p[1]],[f.x+90,f.slot(0).y+66],{a:at('And through')+.4,tone:'read'});
  const e=X.code(['x.abs()          // the same as i32::abs(*x)'],{y:720,size:42,a:d});e.hi(0,at('a method with'));
});
scene('alias',{set:'plum',sec:S42,head:'The danger: sharing plus changing'},`
Now the heart of the chapter. Two names for the same data is fine. Changing data is fine. Doing both at once is where things break.

Here's a vector with three numbers, and it's full. Num points at the third one. Then we push a four. There's no room, so the vector moves to a bigger place, and frees the old one. But num still points to the old place. Reading it now would be undefined behavior.

So Rust follows one principle. Data can be shared, or it can be changed, but never both at the same time.`,(X,at)=>{
  const z=at('Here\'s a vector'),pr=at('So Rust follows');
  X.box(110,250,820,150,{a:at('Two names'),b:z-.2,name:'shared',sub:'two names, one piece of data',mono:false,size:56});X.box(990,250,820,150,{a:at('Changing data is'),b:z-.2,name:'changed',sub:'written to while the program runs',mono:false,size:56});X.box(550,470,820,150,{a:at('Doing both'),b:z-.2,name:'shared and changed',sub:'where things break',mono:false,size:56,tone:'accent'});
  const c=X.code(['let mut v = vec![1, 2, 3];','let num = &v[2];','v.push(4);','println!("{}", *num);'],{y:230,size:42,a:z,b:pr-.2});
  c.hi(0,z+.3,at('Num points'));c.hi(1,at('Num points'),at('Then we push'));c.hi(2,at('Then we push'),at('But num still'));c.hi(3,at('Reading it now'),INF,'accent');
  X.zone(110,580,470,340,'Stack',z,pr-.2);X.zone(660,580,1150,340,'Heap',z,pr-.2);
  const f=X.frame('main',['v',['num',at('Num points')]],{x:140,y:650,w:410,a:z,b:pr-.2});
  const o=X.heap(['1','2','3'],{x:770,y:640,cw:84,ch:78,a:z+.3,b:pr-.2}),nx=at('the vector moves'),n=X.heap(['1','2','3','4','',''],{x:1190,y:800,cw:84,ch:78,a:nx,step:.1,b:pr-.2,tone:'read'});
  o.freeAt=at('frees the old one');X.text('freed',1060,658,{a:o.freeAt+.1,b:pr-.2,tone:'accent',size:36,w:200});
  X.arrow(f.mid(0),o.left,{a:z+.6,b:nx+.6,bow:-20});X.arrow(f.mid(0),n.left,{a:nx+.7,b:pr-.2,bow:30});
  X.arrow(f.mid(1),o.under(2),{a:at('Num points')+.3,b:pr-.2,tone:'main',dead:at('But num still'),hv:true});
  X.box(110,330,770,230,{a:at('Data can be shared'),name:'Shared',sub:'many readers, no changes',mono:false,size:70,ss:42,tone:'read'});X.text('or',890,405,{a:at('or it can be'),size:60,align:'center',w:140});X.box(1040,330,770,230,{a:at('or it can be'),name:'Changed',sub:'one writer, no other readers',mono:false,size:70,ss:42,tone:'main'});
  X.text('Never both at the same time.',110,640,{a:at('but never both'),size:64,align:'center',bold:700});
});
scene('perms',{set:'plum',sec:S42,head:'Three permissions: read, write, own'},`
The Brown edition of the book explains Rust's check with three permissions. Read means the data can be copied out. Write means it can be changed. Own means it can be moved or dropped. They exist only inside the compiler, while it checks your code.

Walk through these lines. Let mut v gives v all three. Without mut, it wouldn't get write.

Then num borrows an item from v. While num is in use, v keeps read, but it loses write and own. And star num, the data behind the reference, can only be read.

After the last use of num, the borrow is over, and v gets write and own back. So this push is fine.`,(X,at)=>{
  const w=at('Walk through')-.2;
  [['R','Read','copy the data out','Read means'],['W','Write','change it','Write means'],['O','Own','move it or drop it','Own means']].forEach(([l,n,s,p],i)=>{const y=250+i*200;X.tile(l,150,[[at('three permissions')+i*.2,{x:220,y}],[w,{o:0,s:.8},.3]]);X.text(n,430,y+8,{a:at(p)+.1,b:w,size:66,bold:700,w:500});X.text(s,430,y+86,{a:at(p)+.3,b:w,size:46,bold:400,w:900})});
  X.text('Only in the compiler.\nNothing at run time.',1250,420,{a:at('They exist only'),b:w,size:48,w:560,tone:'main'});
  const c=X.code(`
let mut v = vec![1, 2, 3];
let num = &v[2];
println!("Third: {}", *num);
v.push(4);`,{y:290,size:42,a:w+.3});
  const p=X.perms(['v','*num'],{x:1130,y:290,s:104,nw:190,gap:44,a:w+.3});
  const t0=at('Let mut v gives'),t1=at('Then num borrows'),t2=at('it loses write'),t3=at('After the last'),t4=at('and v gets');
  c.hi(0,t0,t1);p.set(0,'RWO',t0+.4);c.mark(0,'mut',at('Without mut'),t1);c.hi(1,t1,t3);p.set(0,'R',t2);p.set(1,'R',at('And star num'));c.hi(2,t3,t4);p.set(1,'',t4-.2);p.set(0,'RWO',t4+.1);c.hi(3,at('So this push'),INF,'read');
  X.text('on loan to num',1130,650,{a:t2+.2,b:t4,size:44,tone:'main',w:640});X.verdict(true,'Compiles',110,690,{a:at('So this push')});
});
scene('violate',{set:'plum',sec:S42,head:'When a permission is missing'},`
Now swap the last two lines. Push needs read and write on v. But num is still in use, because we print it on the next line. So write is missing.

That's what the borrow checker does. It compares the permissions each step needs with the ones you have.

The message says: cannot borrow v as mutable, because it is also borrowed as immutable. You can read that as: this line needs write, and somebody is still reading.`,(X,at)=>{
  const c=X.code(`
let mut v = vec![1, 2, 3];
let num = &v[2];
v.push(4);
println!("Third: {}", *num);`,{y:290,size:42});
  const p=X.perms(['v','*num'],{x:1130,y:290,s:104,nw:190,gap:44});p.set(0,'R',.4);p.set(1,'R',.5);
  const t=at('Push needs');c.hi(2,t,INF,'accent');p.need(0,'RW',t+.3);c.hi(3,at('we print it'),at('So write'));c.mark(3,'*num',at('we print it'));
  X.text('needs read and write',1130,650,{a:t+.4,size:44,w:680});
  X.err(['error[E0502]: cannot borrow `v` as mutable because it is','also borrowed as immutable'],{y:760,a:at('The message says'),w:1700});
});
scene('mutref',{set:'plum',sec:S42,head:'&mut lends the right to change'},`
Sometimes you do want to lend the right to change something. That's a mutable reference, written {&mut|ampersand mut}. Now star num has write, so we can add one to it.

In return, v loses everything while num is in use. It can't even be read. So there is still only one way to reach the data, and that's what makes changing it safe. Once num is done, v gets all three back.`,(X,at)=>{
  const c=X.code(`
let mut v = vec![1, 2, 3];
let num = &mut v[2];
*num += 1;
println!("Third: {}", *num);
println!("All: {v:?}");`,{y:290,size:42});
  const p=X.perms(['v','*num'],{x:1130,y:290,s:104,nw:190,gap:44});p.set(0,'RWO',.5);
  const t=at('That\'s a mutable');c.hi(1,t,at('so we can add'));c.mark(1,'&mut',at('written'),at('so we can add'));p.set(0,'',t+.6);p.set(1,'RW',at('Now star num'));c.hi(2,at('so we can add'),at('In return'));
  X.text('nothing, for now',1130,650,{a:at('v loses everything'),b:at('Once num'),size:44,tone:'main',w:640});
  c.hi(3,at('Once num'),at('v gets all'));p.set(1,'',at('v gets all')-.2);p.set(0,'RWO',at('v gets all'));c.hi(4,at('v gets all'),INF,'read');
  X.term(['Third: 4','All: [1, 2, 4]'],{x:110,y:730,a:at('v gets all')+.3,size:40,file:'Output',w:520});
});
scene('quiz',{set:'plum',sec:S42,head:'Does this compile?'},`
Quick check. Does this compile? [3.5]

No. Adding to n needs write. But r is borrowing n, and r is used on the line below. Move the print up by one line, and it compiles.`,(X,at)=>{
  const mv=at('Move the print');
  const c=X.code(['let mut n = 10;','let r = &n;','n += 1;','println!("{r}");'],{y:260,size:54});
  X.think(at('Does this compile'),at('No.')-.2,830);
  c.hi(2,at('Adding to n'),mv,'accent');c.hi(1,at('But r is'),mv);c.hi(3,at('and r is used'),mv);
  const p=X.perms(['n'],{x:1130,y:260,s:120,nw:160,gap:36,a:at('No.')});p.set(0,'R',at('No.')+.1);p.need(0,'W',at('Adding to n'),mv);
  X.err(['error[E0506]: cannot assign to `n` because it is borrowed'],{y:760,a:at('No.'),b:mv});
  c.sub(2,mv+.5,'println!("{r}");');c.sub(3,mv+.5,'n += 1;');p.set(0,'RWO',mv+1);X.verdict(true,'Compiles',110,770,{a:at('and it compiles')});
});
scene('outlive',{set:'plum',sec:S42,head:'Data must outlive its references'},`
One more rule. The data has to live longer than every reference to it. Here we drop s while s ref still points to it. Dropping needs own, and the borrow has taken own away. So it doesn't compile.

Across functions, Rust looks only at the signature. This one returns a reference, but to what? s belongs to this function, and it's gone when the function ends. The error says: missing lifetime specifier. Chapter ten explains lifetimes. For now, read it as: Rust can't tell what this reference points to, or whether it will still be there.`,(X,at)=>{
  const z=at('Across functions')-.2;
  const c=X.code(['let s = String::from("Hello");','let s_ref = &s;','drop(s);','println!("{s_ref}");'],{y:260,size:42,a:.6,b:z});c.hi(2,at('Here we drop'),INF,'accent');c.hi(3,at('while s ref'),at('Dropping needs'));
  const p=X.perms(['s'],{x:1130,y:260,s:120,nw:160,gap:36,a:at('Here we drop'),b:z});p.set(0,'R',at('Here we drop')+.2);p.need(0,'O',at('Dropping needs'),z);
  X.err(['error[E0505]: cannot move out of `s` because it is borrowed'],{y:650,a:at('So it doesn\'t'),b:z});
  const d=X.code(['fn return_a_string() -> &String {','    let s = String::from("Hello");','    &s','}'],{y:260,size:42,a:z+.3});d.mark(0,'&String',at('This one returns'),at('s belongs'));d.hi(1,at('s belongs'),at('and it\'s gone'));d.hi(2,at('and it\'s gone'),INF,'accent');
  const f=X.frame('return_a_string',['s'],{x:1130,y:270,w:420,a:at('s belongs'),b:at('when the function ends')});const o=X.heap('Hello',{x:1400,y:480,cw:62,ch:70,a:at('s belongs')+.2});f.ptr(0,[1550,466],{a:at('s belongs')+.4,b:at('when the function ends'),vert:true});o.free(at('when the function ends'));
  X.err(['error[E0106]: missing lifetime specifier'],{y:650,a:at('The error says')});
});
scene('fix1',{set:'clay',sec:S43,head:'First ask: is it really unsafe?'},`
Section four point three is about fixing these errors. The first question is always the same. Would this program really be unsafe? If yes, change the design. If no, help Rust see that it's fine.

Take the function we just saw. The string dies too early, so ask who should own it. Usually, that's the caller. Return the String itself, and ownership moves out.

If the text never changes, return a string literal, which lives as long as the program. You can also share it with a reference counted pointer, or have the caller pass in a string for you to fill.`,(X,at)=>{
  const z=at('Take the function')-.2;
  [['E0502','borrowed twice'],['E0505','moved while borrowed'],['E0106','a reference to what?']].forEach(([c,s],i)=>X.box(110+i*580,650,540,160,{a:.8+i*.7,b:z,name:c,sub:s,size:56,ss:42}));
  X.box(110,280,820,260,{a:at('If yes'),b:z,name:'Really unsafe',sub:'change the design',mono:false,size:60,ss:46,tone:'accent'});X.box(990,280,820,260,{a:at('If no'),b:z,name:'Fine, but rejected',sub:'help Rust see it',mono:false,size:60,ss:46,tone:'read'});
  const c=X.code(['fn return_a_string() -> &String {','    let s = String::from("Hello");','    &s','}'],{y:240,size:42,a:z+.3});const r=at('Return the String');c.hi(2,at('The string dies'),r,'accent');c.sub(0,r,'fn return_a_string() -> String {');c.sub(2,r,'    s');c.hi([0,2],r,at('If the text'),'read');
  X.verdict(true,'The caller owns it now',1130,300,{a:at('and ownership moves')});
  [['-> String','move it out','Return the String'],["-> &'static str",'return a literal','return a string literal'],['-> Rc<String>','count the users','You can also share'],['out: &mut String','fill a string passed in','or have the caller']].forEach(([n,s,w],i)=>X.box(110+i*430,680,410,170,{a:at(w),name:n,sub:s,size:36,ss:36}));
});
scene('fix2',{set:'clay',sec:S43,head:'Ask for the right permission'},`
Next one. This function should join a name and add a title. It borrows the vector for reading, then tries to push, which needs write.

You could ask for {&mut|ampersand mut}. But then the function changes the caller's list, and its name doesn't warn anybody. You could take the whole vector. But then the caller loses it.

The signature was right, and the body was wrong. Join already builds a new string, so add the title to that one. Ask for what you need, and no more.`,(X,at)=>{
  const f=at('The signature was');
  const c=X.code(['fn with_title(name: &Vec<String>) -> String {','    name.push(String::from("Esq."));','    name.join(" ")','}'],{y:240,size:42,w:1230});
  c.mark(0,'&Vec<String>',at('It borrows the'),at('You could ask'));c.hi(1,at('then tries to'),f,'accent');
  X.err(['error[E0596]: cannot borrow `*name` as mutable, as it is','behind a `&` reference'],{y:640,a:at('which needs write'),b:at('You could ask')-.1,w:1330});
  [['&mut Vec<String>','changes the caller’s list','You could ask'],['Vec<String>','the caller loses the list','You could take'],['&Vec<String>','reads it, and that’s enough','The signature was']].forEach(([n,s,w],i)=>X.box(110+i*575,650,550,180,{a:at(w),name:n,sub:s,size:42,ss:36,tone:i==2?'read':undefined}));
  const j=at('Join already');c.sub(1,j,'    let mut full = name.join(" ");');c.sub(2,j,'    full.push_str(" Esq.");');c.sub(3,j,'    full');c.hi([1,2,3],j,INF,'read');
  X.text('}',142,240+24+4*63,{a:j,mono:true,size:42,bold:400,w:100,lh:1.5});c.box.style.height='344px';
});
scene('fix3',{set:'clay',sec:S43,head:'End the borrow sooner'},`
Here, largest is a reference into dst. Inside the loop, we push to dst while largest is still in use. That could move the vector, and leave largest pointing at freed memory. So this is a real bug, and Rust is right.

The cure is to end the borrow sooner. You could clone largest. But look at what we use. Only its length. So copy out the length. It's a plain number, and it borrows nothing.`,(X,at)=>{
  const c=X.code(`
fn add_big(dst: &mut Vec<String>, src: &[String]) {
    let largest = dst.iter().max_by_key(|s| s.len()).unwrap();
    for s in src {
        if s.len() > largest.len() {
            dst.push(s.clone());
        }
    }
}`,{y:240,size:36,w:1700});const j=at('So copy out');
  c.hi(1,at('largest is a reference'),at('Inside the loop'));c.hi(4,at('we push to'),at('The cure is'),'accent');c.mark(3,'largest',at('while largest'),at('The cure is'));c.mark(3,'largest.len()',at('Only its length'),j-.2);
  c.sub(1,j,'    let largest_len = dst.iter().max_by_key(|s| s.len()).unwrap().len();');c.sub(3,j,'        if s.len() > largest_len {');c.hi([1,3],j,INF,'read');
  X.err(['error[E0502]: cannot borrow `*dst` as mutable because it is','also borrowed as immutable'],{y:760,a:at('So this is a real'),b:at('The cure is')});
  const p=X.perms(['*dst'],{x:110,y:750,s:104,nw:210,gap:30,a:at('The cure is')+.3});p.set(0,'R',at('The cure is')+.4);p.set(0,'RW',j+.6);X.verdict(true,'usize is copied, so nothing is borrowed',790,785,{a:at('It\'s a plain')});
});
scene('fix4',{set:'clay',sec:S43,head:'Copy, or move out?'},`
What about taking a value out of a vector? With numbers it's easy. Star n ref copies the number. With strings, the same line fails. Cannot move out of star s ref.

Here's why. A String is a pointer to the heap. Copying just the pointer would give the same letters two owners, and both would free them.

So types that own heap data aren't copied for you. Types like {i32|i thirty-two} are. Rust says they implement Copy.

For a String, pick one of three. Keep the reference. Clone the string. Or take it out of the vector with remove.`,(X,at)=>{
  const s=at('With strings'),z=at('For a String, pick')-.2;
  const c=X.code(['let v = vec![0, 1, 2];','let n_ref = &v[0];','let n = *n_ref;'],{y:240,size:42,b:s-.1,w:900});c.hi(2,at('Star n ref'),INF,'read');X.verdict(true,'Compiles: i32 is Copy',110,560,{a:at('Star n ref')+.5,b:s-.1});
  const d=X.code(['let v = vec![String::from("Hello")];','let s_ref = &v[0];','let s = *s_ref;'],{y:240,size:42,a:s+.2,b:z,w:970});d.hi(2,s+.5,INF,'accent');
  X.err(['error[E0507]: cannot move out of `*s_ref` which','is behind a shared reference'],{y:800,a:at('Cannot move out'),b:z,w:1120});
  const h=at('Here\'s why');X.zone(1130,240,680,520,'Memory',h,z);const f=X.frame('main',['v',['s',at('two owners')]],{x:1160,y:320,w:300,vw:120,a:h,b:z});const o=X.heap('Hello',{x:1530,y:350,cw:46,ch:62,gap:5,size:32,a:h+.2,b:z});f.ptr(0,[o.x-12,o.y+22],{a:h+.5,b:z});f.ptr(1,[o.x-12,o.y+46],{a:at('two owners')+.2,b:z,tone:'accent'});
  X.text('freed twice!',1530,470,{a:at('both would free'),b:z,tone:'accent',size:44,w:300});
  X.box(110,520,460,180,{a:at('aren\'t copied for'),b:z,name:'String, Vec, Box',sub:'moved, not copied',size:36,ss:34});X.box(610,520,460,180,{a:at('Types like i32'),b:z,name:'i32, bool, &T',sub:'Copy',size:36,ss:34,tone:'read'});
  [['let s = &v[0];','Keep the reference'],['let s = v[0].clone();','Clone the string'],['let s = v.remove(0);','Or take it out']].forEach(([l,w],i)=>{const y=250+i*190;X.code([l],{x:110,y,size:46,a:at(w),w:820});X.text(['only look at it','a second copy, v keeps its own','v gives it up and gets shorter'][i],990,y+26,{a:at(w)+.2,size:46,bold:400,w:820})});
});
scene('fix5',{set:'clay',sec:S43,head:'Safe, but still rejected'},`
Now the other case. Sometimes the program is fine, and Rust still says no.

Borrowing one part of a tuple while changing the other part is allowed, because Rust tracks each field. But put the first step into a function, and it fails. Rust reads only the signature, and that says something in name is borrowed. So it treats all of name as borrowed. Writing the borrow in place, as before, solves it.

Array elements are similar. Rust doesn't track which index is which, so a one and a two count as the same place. For that, the standard library has split at mut. It hands you two halves that can't overlap.`,(X,at)=>{
  const z=at('Array elements')-.2,g=at('But put the first');
  const c=X.code(['let mut name = (first_name, last_name);','let first = &name.0;','name.1.push_str(", Esq.");','println!("{first} {}", name.1);'],{y:240,size:38,a:.8,b:z});
  c.hi(1,at('Borrowing one part'),at('while changing'));c.hi(2,at('while changing'),g,'read');c.sub(1,g,'let first = get_first(&name);');c.hi(1,g,at('Writing the borrow'));c.hi(2,at('and it fails'),at('Writing the borrow'),'accent');
  const p=X.perms(['name.0','name.1'],{x:1190,y:240,s:92,nw:220,gap:36,a:at('Borrowing one part'),b:z});p.set(0,'R',at('Borrowing one part')+.3);p.set(1,'RWO',at('Borrowing one part')+.3);p.set(1,'R',at('So it treats'));
  const e=X.code(['fn get_first(name: &(String, String)) -> &String'],{y:600,size:40,a:at('Rust reads only'),b:z});e.hi(0,at('Rust reads only'),at('Writing the'));
  X.err(['error[E0502]: cannot borrow `name.1` as mutable …'],{y:760,a:at('So it treats'),b:at('Writing the borrow')});
  const w=at('Writing the borrow');c.sub(1,w+.3,'let first = &name.0;');p.set(1,'RWO',w+.8);X.verdict(true,'Compiles again',110,770,{a:w+.8,b:z});
  const s=at('For that, the');const d=X.code(['let mut a = [0, 1, 2, 3];','let x = &mut a[1];','let y = &a[2];','*x += *y;'],{y:240,size:42,a:z+.3,w:1060});d.hi([1,2],at('Rust doesn\'t track'),s,'accent');
  const cs=[0,1,2,3].map(i=>X.cell(i+'',120,110,[[z+.5+i*.08,{x:560+i*150,y:680}],[at('two halves'),{x:560+i*150+(i>1?90:-90)}]],{size:56,tone:i==1?'main':i==2?'read':'second'}));
  X.text('to Rust: one place, a[_]',560,820,{a:at('count as the same'),b:s,size:44,w:800,tone:'main'});
  d.sub(1,s+.4,'let (l, r) = a.split_at_mut(2);');d.sub(2,s+.4,'let (x, y) = (&mut l[1], &r[0]);');d.hi([1,2],s+.4,INF,'read');
  X.text('l',470,820,{a:at('two halves')+.4,size:50,mono:true,w:290,align:'center'});X.text('r',950,820,{a:at('two halves')+.4,size:50,mono:true,w:290,align:'center'});
});
scene('slice1',{set:'pine',sec:S44,head:'An index can go stale'},`
Last topic, slices. We want a function that finds the first word of a string. One idea is to return the position where the word ends. For hello world, that's five.

It compiles, but it's fragile. If the string is cleared later, word is still five, and five means nothing now. Nothing ties the number to the string.`,(X,at)=>{
  const c=X.code(`
fn first_word(s: &String) -> usize { /* … */ }

let mut s = String::from("hello world");
let word = first_word(&s);   // 5
s.clear();                   // word is still 5`,{y:240,size:42});
  c.mark(0,'usize',at('return the position'),at('It compiles'));c.hi(3,at('For hello world'),at('If the string'));c.hi(4,at('If the string'));
  const o=X.heap('hello world',{x:480,y:690,cw:82,ch:88,a:at('We want a function'),size:46,step:.04});o.freeAt=at('is cleared later');
  X.text('s',400,706,{mono:true,size:50,a:at('We want a function'),w:80});
  X.text('5',o.cell(5)[0]-60,800,{a:at('that\'s five'),size:56,mono:true,align:'center',w:120,tone:'main'});X.arrow([o.cell(5)[0],880],[o.cell(5)[0],880],{a:1e8});
  X.text('word = 5',1430,800,{a:at('word is still'),size:50,mono:true,w:380,tone:'accent'});
});
scene('slice2',{set:'pine',sec:S44,head:'A slice borrows a stretch of the string'},`
A slice is a reference to one stretch of a string. This one goes from zero up to five, and five itself isn't included. It holds two things: where the stretch starts, and how long it is.

Now first word returns a slice, written {&str|ampersand stir}. And because a slice is a reference, it borrows s. While word is in use, s has no write permission. So clearing it doesn't compile. The bug turned into an error you see right away.`,(X,at)=>{
  const z=at('Now first word')-.2;
  const a=X.code(['let word = &s[0..5];'],{y:240,size:50});a.mark(0,'0..5',at('This one goes'),at('It holds'));
  const o=X.heap('hello world',{x:560,y:760,cw:82,ch:88,a:.5,size:46});X.text('s',480,776,{mono:true,size:50,a:.5,w:70});
  X.on((()=>{const e=h('div','',`position:absolute;left:${o.x-12}px;top:${o.y-12}px;width:${5*90+16}px;height:120px;border:7px solid #FFC933;border-radius:22px`);X.raw(e,at('to one stretch'));return t=>{const k=eio(seg(t,at('to one stretch'),at('to one stretch')+.6));vis(e,k);e.style.clipPath=k<1?`inset(0 ${N(100-100*k)}% 0 0)`:'none'}})());
  const f=X.frame('word: &str',['start','length'],{x:1130,y:240,w:560,vw:200,a:at('It holds')});f.val(1,'5',at('how long'));X.arrow(f.mid(0),[o.x+36,o.y-26],{a:at('where the stretch'),tone:'main',vert:true,b:z+.2});X.arrow(f.mid(0),[o.x+36,o.y-26],{a:z+.2,d:.01,tone:'main',vert:true});
  const c=X.code(['fn first_word(s: &String) -> &str { … }','','let word = first_word(&s);','s.clear();','println!("{word}");'],{y:240,size:38,a:z+.1});a.box.style.zIndex=0;
  X.on((()=>{return t=>{if(t>z+.1)a.box.style.opacity=1-seg(t,z+.1,z+.35)}})());
  c.mark(0,'&str',at('written'),at('And because'));c.hi(2,at('it borrows s'),at('So clearing'));c.hi(3,at('So clearing'),INF,'accent');
  X.err(['error[E0502]: cannot borrow `s` as mutable …'],{y:900,a:at('So clearing')});
});
scene('slice3',{set:'pine',sec:S44,head:'Take &str, and accept both'},`
Two last details. A string literal is already a slice. It points into your program's own binary. And if your function takes {&str|ampersand stir} instead of {&String|ampersand String}, it accepts literals and Strings alike. Slices work on arrays and vectors too. That's a type like this one.`,(X,at)=>{
  X.code(['let s = "Hello, world!";      // s is a &str'],{y:240,size:44,a:at('A string literal')});
  const c=X.code(['fn first_word(s: &String) -> &str','','first_word("hello world")','first_word(&my_string)'],{y:410,size:44,a:at('And if your')});c.sub(0,at('takes &str')+.1,'fn first_word(s: &str) -> &str');c.hi(0,at('takes &str')+.1,at('it accepts'));c.hi(2,at('it accepts'),INF,'read');c.hi(3,at('and Strings'),INF,'read');
  const d=X.code(['let part: &[i32] = &a[1..3];'],{y:780,size:44,a:at('Slices work')});d.mark(0,'&[i32]',at('That\'s a type'));
});
scene('recap',{set:'pine',sec:'Chapter 4',head:'What to remember',tail:.8},`
That's chapter four. Each piece of heap data has one owner, and the owner frees it.

A move hands over ownership, and the old name is done.

References borrow. Data is either shared or changed, never both at once.

And when the compiler complains, ask which permission the line needs, and who still holds it.`,(X,at)=>{
  X.recap(['Each piece of heap data has one owner, and the owner frees it.','A move hands over ownership. The old name can’t be used.','References borrow. Data is shared or changed, never both at once.','On an error, ask which permission is needed, and who holds it.'],[at('Each piece'),at('A move'),at('References borrow'),at('And when the')]);
});
})();
