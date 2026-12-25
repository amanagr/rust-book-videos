(()=>{
chapter({num:16,title:'Fearless concurrency'});
const S1='16.1  Threads',S2='16.2  Sending messages',S3='16.3  Sharing a value',S4='16.4  Send and Sync';
scene('open',{set:'cobalt',tail:.4},`
Chapter sixteen is about doing several things at the same time.

Programs like that are hard to get right. Two threads change the same thing at once. Or each one waits for the other, forever. And often, it goes wrong only once in a thousand runs.

But the rules about ownership and types catch many of these mistakes, too. And they do it before your program runs. The book calls that fearless concurrency.`,(X,at)=>{
  X.title('16','Fearless concurrency','The Rust Book, Brown University edition');
  [['Two threads change','one value at once','Two threads change'],['Each one waits','for the other','Or each one waits'],['It only fails','once in a thousand runs','And often']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,150,{a:at(w),name:n,sub:s,size:46,ss:40,mono:false}));
});
scene('spawn',{set:'cobalt',sec:S1,head:'A new thread'},`
thread spawn starts a new thread. You give it a closure, and that's what the thread does. Main doesn't wait for it. It goes on with its own loop.

Both loops print something, and sleep a little. So the lines get mixed, and the order can change from run to run. These lines come from a real run.

But something's missing. The thread wanted to count to nine, and it only got to three. When main is done, the whole program ends. And all the other threads end with it.`,(X,at)=>{
  const c=X.code(['thread::spawn(|| {','    for i in 1..10 {','        println!("hi {i} from the thread");','        thread::sleep(Duration::from_millis(1));','    }','});','for i in 1..5 {','    println!("hi {i} from the main thread");','    thread::sleep(Duration::from_millis(1));','}'],{y:230,size:36});c.hi([0,1,2,3,4,5],at('You give it a closure'),at('Main doesn'),'read');c.hi([6,7,8,9],at('It goes on with'),at('Both loops'));
  const s=at('So the lines get'),t=X.term(['hi 1 from the main thread','hi 2 from the main thread','hi 1 from the thread','hi 3 from the main thread','hi 2 from the thread','hi 4 from the main thread','hi 3 from the thread'],{x:1240,y:230,w:570,size:33,a:s,step:.4});t.hi([2,4,6],at('But something'),INF,'read');
  const m=at('But something'),e=at('When main is done');X.text('the thread',110,X.up?868:888,{a:m,size:44,w:260});for(let i=1;i<10;i++)X.cell(''+i,X.up?100:120,96,[[m+.2+i*.08,X.up?{x:110+(i-1)*114,y:950}:{x:370+(i-1)*138,y:868}],...(i>3?[[e+.1,{o:.3,g:1},.5]]:[])],{size:48,tone:i<4?'read':'second'});
});
scene('join',{set:'cobalt',sec:S1,head:'join waits for a thread'},`
spawn gives you back a handle. Call join on it, and main waits until that thread is done. Now, the thread gets to nine.

It matters where you write that line. With join at the end, both loops run at the same time. With join before the loop, main waits first. Then the two run one after the other, and the thread was no help at all.`,(X,at)=>{
  const w=at('With join before');const c=X.code(['let handle = thread::spawn(|| { … });','','for i in 1..5 { … }','','handle.join().unwrap();'],{y:230,size:48});c.mark(0,'handle',at('gives you back'),at('Call join'));c.hi(4,at('Call join'),at('It matters'));c.hi(4,at('With join at'),w);c.sub(2,w,'handle.join().unwrap();');c.sub(4,w,'for i in 1..5 { … }');c.hi(2,w+.2,INF);
  const j=at('Call join'),m=w-.1,M=[700,840];X.text('main',110,M[0]+22,{a:j,size:46,w:200,bold:700});X.text('thread',110,M[1]+22,{a:j,size:46,w:200,bold:700});
  X.bar(330,M[0],500,104,'counts to 4',{a:j+.3,b:m,tone:'main',size:42});X.bar(840,M[0],600,104,'waits',{a:at('main waits until'),b:m,tone:'sky',size:42});X.bar(330,M[1],1110,104,'counts to 9',{a:j+.3,d:2,b:m,tone:'read',size:42});
  X.bar(330,M[1],1000,104,'counts to 9',{a:w+.5,d:1.2,tone:'read',size:42});X.bar(330,M[0],1000,104,'waits',{a:at('main waits first'),tone:'sky',size:42});X.bar(1340,M[0],470,104,'counts to 4',{a:at('Then the two run'),tone:'main',size:42});
});
scene('move',{set:'cobalt',sec:S1,head:'A thread must own its things'},`
Now the thread should print a vector that main made. This doesn't compile. Closure may outlive the current function, but it borrows v.

Rust doesn't know how long the thread will run. Main could be finished, and v gone, while the thread still wants to read it. So a borrow isn't good enough here.

You know the fix from the chapter on closures. Write move, and the vector goes to the thread. And if main tries to drop it after that? Use of moved value. It isn't main's vector any more.`,(X,at)=>{
  const d=at('And if main tries'),g=at('Write move');const c=X.code(['let v = vec![1, 2, 3];','','let handle = thread::spawn(|| {','    println!("Here\'s a vector: {v:?}");','});','drop(v);'],{y:230,size:42,w:1053});c.show(5,d);c.mark(3,'{v:?}',at('This doesn'),at('You know the fix'),'accent');c.sub(2,g,'let handle = thread::spawn(move || {');c.mark(2,'move',g+.3,d,'read');c.hi(5,d+.3,INF,'accent');
  X.err(['error[E0373]: closure may outlive the current function, but it borrows `v`'],{y:800,size:36,a:at('Closure may outlive'),b:g-.1});X.err(['error[E0382]: use of moved value: `v`'],{y:800,size:42,a:at('Use of moved'),});
  X.zone(1210,240,600,200,'main',.6);X.zone(1210,500,600,200,'the thread',at('This doesn'));X.cell('v',150,100,[[.9,{x:1435,y:310}],[g+.4,{y:575,lift:0},.8]],{size:52,tone:'main'});X.arrow([1510,620],[1510,432],{a:at('but it borrows'),b:g,dash:true,tone:'accent',vert:true});X.text('borrows',1544,596,{a:at('but it borrows')+.3,b:g,size:40,w:300,tone:'accent'});X.verdict(true,'compiles',110,800,{a:g+.6,b:d-.1,size:50});
});
scene('quiz1',{set:'cobalt',sec:S1,head:'What does it print?'},`
Your turn. n starts as one. The thread gets it with move, and adds one. Main adds one, too, and then waits for the thread. What does it print? [6]

Two. A number isn't moved, it's copied. So the thread has an n of its own, and that's the one it changes. The n in main went from one to two, and it never sees what the thread did.

So if threads should work together, they have to send something, or share something. Let's look at both.`,(X,at)=>{
  const y=at('Two. A number');const c=X.code(['let mut n = 1;','let t = thread::spawn(move || {','    n = n + 1;','});','n = n + 1;','t.join().unwrap();','println!("{n}");'],{y:230,size:46});c.hi(0,at('n starts as'),at('The thread gets'));c.hi([1,2,3],at('The thread gets'),at('Main adds'),'read');c.hi(4,at('Main adds'),at('and then waits'));c.hi(5,at('and then waits'),at('What does it print'),'sky');X.think(at('What does it print'),y-.2,955);
  X.zone(1080,230,730,190,'main',y);X.zone(1080,450,730,190,'the thread',at('So the thread has'));X.text('n',1290,300,{a:y+.2,size:60,mono:true,bold:500,w:80});const A=X.heap(['1'],{x:1380,y:282,cw:130,ch:104,size:60,a:y+.2,tone:'main'});X.text('n',1290,520,{a:at('So the thread has')+.2,size:60,mono:true,bold:500,w:80});const B=X.heap(['1'],{x:1380,y:502,cw:130,ch:104,size:60,a:at('So the thread has')+.2,tone:'read'});B.set(0,at('and that\'s the one'),'2');A.set(0,at('The n in main'),'2');X.box(1080,670,730,120,{a:at('and it never sees'),name:'prints 2',size:56,tone:'main'});
  X.box(110,850,835,130,{a:at('they have to send'),name:'send something',mono:false,size:52,tone:'read'});X.box(975,850,835,130,{a:at('or share something'),name:'share something',mono:false,size:52,tone:'accent'});
});
scene('channel',{set:'pine',sec:S2,head:'A channel has two ends'},`
Let's send something first. A channel has two ends. You send into {tx|T X}, and you receive from {rx|R X}. There can be many senders, but only one receiver. That's what mpsc stands for: multiple producer, single consumer.

The thread takes the sending end, and sends a string. And main calls {recv|receive}. If nothing has come yet, it waits. Then it has the string.

And when there's no sender left, {recv|receive} gives you an error. That's how main knows that nothing more will come.`,(X,at)=>{
  const c=X.code(['let (tx, rx) = mpsc::channel();','','thread::spawn(move || {','    let val = String::from("hi");','    tx.send(val).unwrap();','});','','let received = rx.recv().unwrap();'],{y:230,size:42});const r=at('And main calls'),s=at('and sends a string'),q=at('And when there');
  c.mark(0,'tx',at('You send into'),at('That\'s what mpsc'));c.mark(0,'rx',at('and you receive'),at('That\'s what mpsc'),'read');c.mark(0,'mpsc',at('That\'s what mpsc'),at('The thread takes'));c.mark(2,'move',at('The thread takes'),s);c.hi(4,s,r);c.hi(7,r,q,'read');
  X.box(1140,232,670,130,{a:at('You send into'),name:'thread',mono:false,size:52,tone:'main'});X.box(1140,770,670,130,{a:at('and you receive'),name:'main',mono:false,size:52,tone:'read'});const z=h('div','',`position:absolute;left:1330px;top:384px;width:290px;height:364px;background:rgba(18,19,58,.5);border-left:8px solid ${TONES.second};border-right:8px solid ${TONES.second}`);X.add(z);X.fade(z,at('A channel has two'));X.text('tx',1220,396,{a:at('You send into')+.2,size:48,mono:true,bold:500,w:90,tone:'main'});X.text('rx',1660,680,{a:at('and you receive')+.2,size:48,mono:true,bold:500,w:90,tone:'read'});
  X.cell('"hi"',190,96,[[s,{x:1380,y:250}],[s+.7,{y:512},1],[at('Then it has'),{x:1590,y:786},.9]],{size:46});X.box(110,850,926,130,{a:q+.3,name:'Err(RecvError)',sub:'no sender left, so nothing more will come',size:46,ss:38,tone:'accent'});
});
scene('sent',{set:'pine',sec:S2,head:'What you send is gone'},`
What if the thread sends a string, and then goes on using it? Main has it now. It could have changed it already, or thrown it away. In many languages, that's a bug that you find much later.

Here, it doesn't compile. Borrow of moved value. send takes the string, and from then on it belongs to the other side. It's the same rule as for every other function.`,(X,at)=>{
  const c=X.code(['thread::spawn(move || {','    let val = String::from("hi");','    tx.send(val).unwrap();','    println!("val is {val}");','});'],{y:230,size:46});c.hi(2,at('sends a string'),at('and then goes'));c.hi(3,at('and then goes'),at('Main has it'));c.hi(3,at('Here, it doesn'),INF,'accent');c.mark(2,'val',at('send takes'),INF,'read');
  X.zone(1150,236,660,180,'thread',.5);X.zone(1150,450,660,180,'main',.7);const s=at('sends a string');X.cell('"hi"',190,96,[[.9,{x:1385,y:286}],[s+.3,{y:500},.9]],{size:46,tone:'main'});X.err(['error[E0382]: borrow of moved value: `val`'],{y:700,size:46,a:at('Borrow of moved')});X.box(110,850,1246,130,{a:at('It\'s the same rule'),name:'send(val) takes val, like any function would',mono:false,size:46,tone:'read'});
});
scene('many',{set:'pine',sec:S2,head:'Many senders'},`
Several threads can send into one channel. Clone {tx|T X}, and give each thread its own. On the other side, just loop over {rx|R X}. The loop runs once for every message that comes in.

And when does it end? When every sender is gone. So if a loop like this never stops, something in your program still holds a {tx|T X}. That's a good thing to know when you look for a bug.`,(X,at)=>{
  const c=X.code(['let tx1 = tx.clone();','thread::spawn(move || tx1.send("hi").unwrap());','thread::spawn(move || tx.send("more").unwrap());','','for received in rx {','    println!("Got: {received}");','}'],{y:230,size:42});const g=at('and give each'),l=at('On the other side'),e=at('When every sender');c.hi(0,at('Clone tx'),g);c.hi([1,2],g,l);c.hi([4,5,6],l,at('And when does'),'read');
  X.term(['Got: hi','Got: more'],{x:1430,y:230,w:380,size:42,a:at('The loop runs'),step:.9});
  X.box(110,750,330,110,{a:g,name:'tx1',size:50,tone:'main'});X.box(110,890,330,110,{a:g+.2,name:'tx',size:50,tone:'main'});X.box(1010,800,380,150,{a:l,name:'rx',sub:'one receiver',size:54,ss:38,tone:'read'});X.arrow([460,805],[990,860],{a:l+.3,b:e});X.arrow([460,945],[990,890],{a:l+.5,b:e+.4});
  X.text('gone',500,775,{a:e+.2,size:46,w:200,tone:'accent'});X.text('gone',500,915,{a:e+.6,size:46,w:200,tone:'accent'});X.text('the loop ends',1430,845,{a:e+1,size:48,w:380,tone:'lamp'});
});
scene('quiz2',{set:'pine',sec:S2,head:'Does it compile?'},`
Your turn. This thread sends a string, and then the length of that string. Main receives both. Does it compile? [6]

No. The first send decides what kind of channel this is. It's a channel for strings, so a number doesn't fit.

If you want to send different things, make an enum. That's one type, with a variant for each kind of message.`,(X,at)=>{
  const y=at('No. The first');const c=X.code(['let (tx, rx) = mpsc::channel();','thread::spawn(move || {','    let s = String::from("Hello world");','    tx.send(s.clone()).unwrap();','    tx.send(s.len()).unwrap();','});','let s = rx.recv().unwrap();','let n = rx.recv().unwrap();'],{y:230,size:42});c.hi(3,at('This thread sends'),at('and then the length'));c.hi(4,at('and then the length'),at('Main receives'));c.hi([6,7],at('Main receives'),at('Does it compile'),'read');X.think(at('Does it compile'),y-.2,955);c.hi(3,y+.6,at('so a number'),'read');c.hi(4,at('so a number'),INF,'accent');
  X.err(['error[E0308]: mismatched types'],{y:830,size:42,a:at('so a number')});const e=at('make an enum');X.code(['enum Message {','    Text(String),','    Length(usize),','}'],{x:1230,y:230,w:580,size:44,a:e});X.box(1230,580,580,150,{a:e+1,name:'one type',sub:'two kinds of message',mono:false,size:50,ss:42,tone:'read'});
});
scene('mutex',{set:'plum',sec:S3,head:'One at a time'},`
And now, sharing. For that, there's Mutex. Think of a room with only one microphone. If you want to say something, you wait until you get it. And when you're done, you hand it on.

In code, lock is the waiting. What you get is a guard. Through it, you can change the value. And where do we unlock? Nowhere. When the guard goes away, the lock opens again. That's Drop, from the last chapter.

And look where the five is. It's inside of the mutex. There's no way to get to it without lock. So nobody can forget it.`,(X,at)=>{
  const k=at('In code, lock'),t=at('Think of a room'),w=at('And when you\'re done');['Ann','Ben','Cleo'].forEach((n,i)=>X.box(260+i*500,560,400,180,{a:t+i*.2,b:k-.1,name:n,mono:false,size:60}));X.cell('mic',150,100,[[t+.7,{x:385,y:420}],[w+.4,{x:885,lift:30},.8],[k-.35,{o:0},.3]],{size:46,tone:'main'});X.text('waits',760,770,{a:at('you wait until'),b:w+.3,size:46,w:400,align:'center',tone:'lamp'});X.text('waits',1260,770,{a:at('you wait until')+.2,b:k-.1,size:46,w:400,align:'center',tone:'lamp'});
  const c=X.code(['let m = Mutex::new(5);','{','    let mut num = m.lock().unwrap();','    *num = 6;','}','println!("m = {m:?}");'],{y:230,size:44,a:k});const g=at('When the guard goes');c.mark(2,'m.lock()',k+.4,at('What you get'));c.mark(2,'num',at('What you get'),at('Through it'));c.hi(3,at('Through it'),at('And where do we'));c.hi(4,g,at('And look where'),'read');c.mark(0,'5',at('And look where'),INF);
  const z=X.box(1200,234,610,440,{a:k+.2,name:''});X.text('Mutex',1240,256,{a:k+.2,size:44,mono:true,bold:500,w:300,tone:'lamp'});const v=X.heap(['5'],{x:1420,y:350,cw:170,ch:140,size:80,a:k+.4,tone:'main'});v.set(0,at('Through it')+.4,'6');X.text('locked',1240,560,{a:k+.9,b:g,size:50,w:530,align:'center',tone:'accent'});X.text('open',1240,560,{a:g+.2,size:50,w:530,align:'center',tone:'read'});
  X.term(['m = Mutex { data: 6, poisoned: false, .. }'],{y:740,size:42,a:g+1.4});
});
scene('rc',{set:'plum',sec:S3,head:'Ten threads, one number'},`
Now ten threads should add one to the same number. Each of them has to own the mutex. So we need several owners, and that was Rc.

But Rust says no. This Rc cannot be sent between threads safely. That's a strong thing to say. So what would go wrong?`,(X,at)=>{
  const c=X.code(['let counter = Rc::new(Mutex::new(0));','','for _ in 0..10 {','    let counter = Rc::clone(&counter);','    thread::spawn(move || { *counter.lock().unwrap() += 1; });','}'],{y:230,size:44});c.mark(4,'+= 1',at('should add one'),at('Each of them'));c.mark(0,'Rc::new(',at('and that was Rc'),at('But Rust says'));c.mark(3,'Rc::clone(',at('and that was Rc')+.2,at('But Rust says'));c.mark(4,'counter',at('This Rc'),INF,'accent');X.err(['error[E0277]: `Rc<std::sync::Mutex<i32>>`','cannot be sent between threads safely'],{y:760,size:46,a:at('This Rc')});
});
scene('lost',{set:'plum',sec:S3,head:'Why Rc can’t do it'},`
Rc counts its owners with a normal plus one. Say that there are two owners, and now two threads make a clone at the same moment. Both of them read two. Both add one. And both write three. But there are four owners now. One got lost.

So later, the count is zero one owner too early. The value is freed, and somebody still uses it.`,(X,at)=>{
  const s=at('Say that there'),r=at('Both of them read'),w=at('And both write'),f=at('But there are four');const H=X.heap(['2'],{x:850,y:330,cw:220,ch:180,size:110,a:s,tone:'main'});H.set(0,w+.7,'3');X.text('count',760,248,{a:s,size:46,w:400,align:'center',tone:'lamp'});
  [['thread 1',110,330,830],['thread 2',1390,1590,1090]].forEach(([n,x,ax,cx],i)=>{X.box(x,320,420,210,{a:at('and now two threads')+i*.2,name:n,mono:false,size:54});const p=i?[1370,380]:[550,380],q=[cx,380],p2=i?[1370,470]:[550,470],q2=[cx,470];X.arrow(q,p,{a:r,tone:'read',d:.5});X.arrow(p2,q2,{a:w,tone:'accent',d:.5});X.text('reads 2',x,570,{a:r+.2,size:46,w:420,align:'center',tone:'read'});X.text('2 + 1 = 3',x,636,{a:at('Both add one'),size:46,w:420,align:'center'});X.text('writes 3',x,702,{a:w+.2,size:46,w:420,align:'center',tone:'accent'})});
  X.box(610,600,700,150,{a:f,name:'but there are 4 owners',mono:false,size:52,tone:'accent'});X.verdict(false,'freed while somebody still uses it',110,880,{a:at('The value is freed'),size:54});
});
scene('arc',{set:'plum',sec:S3,head:'Arc counts in one step'},`
Arc does the same job as Rc. But it counts in one single step, and no other thread can get in between. That's called atomic, and that's what the a stands for. It costs a little more time. So Rust has both, and you choose.

With the mutex inside of an Arc, this compiles. Ten threads, plus one each, and the result is ten. Every time.

So you'll see this pair a lot: Arc, so that everybody can own it. And Mutex, so that only one changes it at a time.`,(X,at)=>{
  const w=at('With the mutex');const c=X.code(['let counter = Rc::new(Mutex::new(0));','','for _ in 0..10 {','    let counter = Rc::clone(&counter);','    thread::spawn(move || { *counter.lock().unwrap() += 1; });','}'],{y:230,size:44});c.sub(0,.9,'let counter = Arc::new(Mutex::new(0));');c.sub(3,.9,'    let counter = Arc::clone(&counter);');c.mark(0,'Arc::new(',1.2,at('It costs a little'),'read');c.mark(3,'Arc::clone(',1.4,at('It costs a little'),'read');
  X.box(110,730,835,150,{a:at('It costs a little'),b:at('So you\'ll see')-.1,name:'Rc',sub:'faster, one thread only',size:52,ss:42});X.box(975,730,835,150,{a:at('It costs a little')+.3,b:at('So you\'ll see')-.1,name:'Arc',sub:'a little slower, any number of threads',size:52,ss:42,tone:'read'});X.verdict(true,'Result: 10, every time',110,920,{a:at('and the result is'),b:at('So you\'ll see')-.1,size:50});
  const p=at('So you\'ll see');X.box(110,730,835,190,{a:p+.6,name:'Arc<',sub:'everybody can own it',size:60,ss:46,tone:'read'});X.box(975,730,835,190,{a:at('And Mutex, so'),name:'Mutex<T>>',sub:'one at a time changes it',size:60,ss:46,tone:'main'});
});
scene('dead',{set:'plum',sec:S3,head:'What Rust doesn’t catch'},`
There's one mistake that still compiles. This thread holds lock a, and wants lock b. The other one holds b, and wants a. So both of them wait, and neither will ever let go. It's called a deadlock.

Two habits help. If you need more than one lock, always take them in the same order. And never hold a lock longer than you have to.`,(X,at)=>{
  const h1=at('This thread holds'),w1=at('and wants lock b'),h2=at('The other one holds'),w2=at('and wants a'),q=at('Two habits');X.box(110,270,440,170,{a:h1,name:'thread 1',mono:false,size:54});X.box(110,560,440,170,{a:h2,name:'thread 2',mono:false,size:54});X.box(1210,270,440,170,{a:h1,name:'lock a',mono:false,size:54,tone:'main'});X.box(1210,560,440,170,{a:w1,name:'lock b',mono:false,size:54,tone:'main'});
  X.arrow([570,330],[1190,330],{a:h1+.5,tone:'read'});X.text('holds',780,262,{a:h1+.7,size:42,w:200,align:'center',tone:'read'});X.arrow([570,400],[1190,610],{a:w1,tone:'accent',dash:true});X.arrow([570,680],[1190,680],{a:h2+.4,tone:'read'});X.text('holds',780,700,{a:h2+.6,size:42,w:200,align:'center',tone:'read'});X.arrow([570,600],[1190,390],{a:w2,tone:'accent',dash:true});X.text('wants',990,446,{a:w2+.2,size:42,w:200,align:'center',tone:'accent'});X.verdict(false,'both wait forever',110,810,{a:at('So both of them'),b:q-.1,size:52});
  X.box(110,810,835,150,{a:at('always take them'),name:'Always the same order',sub:'first a, then b, everywhere',mono:false,size:50,ss:42,tone:'read'});X.box(975,810,835,150,{a:at('And never hold'),name:'Let go early',sub:'hold a lock as short as you can',mono:false,size:50,ss:42,tone:'read'});
});
scene('traits',{set:'cobalt',sec:S4,head:'How Rust knows'},`
And how does Rust know that Rc isn't safe to send, and Arc is? It's two traits. Send means: you can hand this to another thread. Sync means: several threads can use this at the same time.

Almost everything is both. A {RefCell|ref cell} is Send, but it isn't Sync. Its checks don't work with several threads. And Rc is neither.

You almost never write these two yourself. If all the parts of your struct are Send, then the struct is Send, too. And if there's one Rc somewhere deep inside, then it isn't. And Rust will tell you.`,(X,at)=>{
  const a=at('Send means'),b=at('Sync means');X.box(760,232,510,160,{a,name:'Send',sub:'can go to another thread',size:54,ss:38,tone:'main'});X.box(1300,232,510,160,{a:b,name:'Sync',sub:'several can use it at once',size:54,ss:38,tone:'sky'});
  [['i32, String, Vec<T>',1,1,'Almost everything',0],['Mutex<T>, Arc<T>',1,1,'Almost everything',.5],['RefCell<T>',1,0,'A RefCell',0],['Rc<T>',0,0,'And Rc is',0]].forEach(([n,s,y,w,o],i)=>{const t=at(w)+o,Y=430+i*118;X.box(110,Y,620,98,{a:t,name:n,size:42});X.verdict(!!s,s?'yes':'no',930,Y+18,{a:t+.3,size:46});X.verdict(!!y,y?'yes':'no',1470,Y+18,{a:t+.5,size:46})});
  X.box(110,916,1700,110,{a:at('If all the parts'),name:'All parts are Send, so your struct is Send. One Rc inside, and it isn’t.',mono:false,size:46,tone:'read'});
});
scene('boq',{set:'clay',sec:'In Zulip’s boq',head:'One state for every request'},`
boq, Zulip's new server for events, uses all of this. There's one app state, and every request gets it in an Arc. Most of it never changes after the start.

One part does: the queues with the events. So only that part is behind a Mutex. This code puts a new message into the queues. It takes the lock, does its work, and then drops the guard by hand. And only after that, it wakes the requests that are waiting. Each of them takes the lock right away. So if the lock was still closed, they would all wake up just to wait again.`,(X,at)=>{
  const c=X.code(['pub struct AppState {','    pub secret_key: String,','    pub db_pool: deadpool_postgres::Pool,','    pub queues: Mutex<Queues>,','    // …','}'],{y:230,size:38,file:'boq/src/app_state.rs (shortened)'});c.mark(3,'Mutex<Queues>',at('So only that part'),INF);X.box(1140,270,670,150,{a:at('and every request'),name:'Arc<AppState>',sub:'one for all requests',size:52,ss:42,tone:'read'});
  const k=at('This code puts');const n=X.code(['let mut queues = state.queues.lock().unwrap();','// … put the message into the queues …','drop(queues);','wake_polls(polls_to_wake);'],{y:690,size:40,w:1700,a:k,file:'boq/src/notice.rs (shortened)'});n.hi(0,at('It takes the lock'),at('does its work'));n.hi(1,at('does its work'),at('and then drops'));n.hi(2,at('and then drops'),at('And only after'),'read');n.hi(3,at('And only after'),INF);
});
scene('boqchan',{set:'clay',sec:'In Zulip’s boq',head:'A channel for slow work'},`
And there's a channel, too. Somebody gets a message while they're away. So a notification has to go to their phone. The code that handles the message doesn't wait for that. It puts a notification into the channel, and goes on. At the other end, one task takes them out, one by one, and passes them on.

If the channel is ever full, boq drops the notification, and counts it. That counter is an atomic number. So any thread can add one to it, and it doesn't need a Mutex.

It's a channel from tokio, because boq is async. And that's the next chapter.`,(X,at)=>{
  const p=at('It puts a notification');X.box(110,240,480,170,{a:at('Somebody gets'),name:'new message',sub:'Somebody is away',mono:false,size:50,ss:40,tone:'main'});X.zone(680,240,560,170,'channel',at('And there'));X.arrow([610,325],[664,325],{a:p,d:.3});[0,1,2].forEach(i=>X.cell('',100,64,[[p+.3+i*.35,{x:704,y:318}],[p+.6+i*.35,{x:1098-i*130},.7],[at('one by one')+i*.45,{x:1300,o:0},.6]],{tone:'sky'}));X.arrow([1258,325],[1312,325],{a:at('At the other end'),d:.3});X.box(1330,240,480,170,{a:at('At the other end'),name:'one task',sub:'passes them on',mono:false,size:50,ss:40,tone:'read'});
  const c=X.code(['pub struct NotificationSender {','    tx: mpsc::Sender<Notification>,','    dropped_count: AtomicU64,','}'],{y:480,size:44,file:'boq/src/notification_sender.rs',a:p});c.hi(1,p+.4,at('If the channel is'));c.hi(2,at('and counts it'),at('It\'s a channel from'),'read');X.box(1130,560,680,190,{a:at('That counter is'),name:'an atomic number',sub:'one step, no Mutex needed',mono:false,size:52,ss:42,tone:'read'});X.code(['use tokio::sync::mpsc;'],{y:860,size:44,a:at('It\'s a channel from')});
});
scene('recap',{set:'cobalt',sec:'Chapter 16',head:'What to remember',tail:.8},`
That's chapter sixteen. spawn starts a thread, and join waits for it. With move, the thread owns what it uses.

A channel hands a value over. After send, it isn't yours any more.

An Arc with a Mutex inside is for sharing. Many owners, but only one at a time.

And Rust checks what's safe to hand over. But it can't see a deadlock.`,(X,at)=>{
  X.recap(['spawn starts a thread, join waits for it, move hands it its values.','A channel hands a value over. After send, it isn’t yours any more.','Arc<Mutex<T>> shares a value: many owners, but only one at a time.','Rust checks Send and Sync for you. It can’t see a deadlock.'],[at('spawn starts a'),at('A channel hands'),at('An Arc with'),at('And Rust checks')]);
});
})();
