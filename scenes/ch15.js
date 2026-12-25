(()=>{
chapter({num:15,title:'Smart pointers'});
const S1='15.1  Box',S2='15.2  Deref',S3='15.3  Drop',S4='15.4  Rc',S5='15.5  RefCell',S6='15.6  Cycles and Weak';
scene('open',{set:'plum',tail:.4},`
Chapter fifteen is about smart pointers.

A reference points at a value, and borrows it. A smart pointer points at a value, too. But usually it owns the value, and it can do a little more. You already know two of them: String, and Vec.

Here come three new ones. Box puts a value on the heap. Rc lets several owners share a value. And {RefCell|ref cell} lets you change something, even if it looks like you can't.`,(X,at)=>{
  X.title('15','Smart pointers','The Rust Book, Brown University edition');
  [['Box<T>','one owner, on the heap','Box puts'],['Rc<T>','several owners','Rc lets'],['RefCell<T>','change it from inside','RefCell']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:n,sub:s,size:44}));
});
scene('box',{set:'plum',sec:S1,head:'A box puts a value on the heap'},`
Box is the simplest one. Box new five puts the five on the heap. All that's left on the stack is a pointer to it. When b goes away, the five on the heap goes, too.

For one small number, nobody does that. But there are times when it helps. When a value is big, and you want to hand it on without copying all of it. And when Rust can't know how big a value is. Let's look at that one.`,(X,at)=>{
  const p=at('Box new five'),g=at('When b goes'),n=at('For one small');X.code(['let b = Box::new(5);'],{y:230,size:50}).mark(0,'Box::new(5)',p,at('All that\'s left'));
  X.zone(110,390,620,300,'Stack',p);X.zone(1010,390,800,300,'Heap',p);const f=X.frame('main',[['b',at('All that\'s left')]],{x:150,y:470,w:540,a:p,b:g+1.2});const H=X.heap(['5'],{x:1330,y:510,cw:130,ch:110,size:56,a:p+.5});f.ptr(0,H.left,{a:at('All that\'s left')+.3,b:g+1});H.free(g+1);
  X.box(110,750,830,150,{a:at('When a value is big'),name:'It’s big',sub:'hand it on without copying it',mono:false,size:50,ss:42});X.box(980,750,830,150,{a:at('And when Rust can'),name:'Its size isn’t known',sub:'a pointer always has the same size',mono:false,size:50,ss:42,tone:'main'});
});
scene('list',{set:'plum',sec:S1,head:'How big is a list?'},`
Let's build a list. It's either empty, or it's a number, and the rest of the list. And the rest is a list, too.

Now Rust wants to know how much space that takes. A number and a list. So that's a number, and a number, and a list. And so on. It never ends. That's this error: recursive type List has infinite size.

And look at the help below it: insert some indirection. That means, don't put the rest inside. Put it somewhere else, and point to it. That's what a box does. And a pointer always has the same size. So now, a list is a number and a pointer. That's all Rust needs to know.`,(X,at)=>{
  const q=at('And look at the help'),w=at('That\'s what a box');const c=X.code(['enum List {','    Cons(i32, List),','    Nil,','}'],{y:230,size:42,w:700});c.hi(2,at('It\'s either empty'),at('or it\'s a number'));c.hi(1,at('or it\'s a number'),at('Now Rust wants'));c.sub(1,w,'    Cons(i32, Box<List>),');c.mark(1,'Box<List>',w+.3,INF,'read');
  const s=at('A number and a list'),T=[s,s+.9,s+1.8,s+2.6,s+3.3],b=q-.1,up=X.up,[bx,by,bw,bh,bz,bs]=up?[0,0,1032,400,0,40]:[860,240,950,380,34,38],nest=()=>T.forEach((t,i)=>{const e=h('div','',`position:absolute;left:${bx+i*150}px;top:${by+i*(up?36:34)}px;width:${bw-i*170}px;height:${bh-i*(up?72:68)}px;border-radius:20px;border:5px solid ${TONES.accent};background:rgba(18,19,58,.35)`);e.append(h('div','mono',`position:absolute;left:16px;top:${up?14:i<4?10:4}px;font-size:${up?40:bs-i*4}px;line-height:1.2;white-space:pre`,i<4?'i32':'…'));X.add(e);X.fade(e,t,b)});if(up)X.group([0,0,1032,400],s,b,nest,[860,240]);else nest();
  X.err(['error[E0072]: recursive type `List` has infinite size'],{y:640,size:42,a:at('That\'s this error'),b:w-.1});X.code(['help: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle'],{y:760,size:35,a:q,b:w-.1}).mark(0,'indirection',q+.6);
  const L=['1','2','3'],[lx,ly,st,cw]=up?[0,0,290,102]:[110,680,470,130],chain=()=>{L.forEach((n,i)=>{X.heap([n,''],{x:lx+i*st,y:ly,cw,ch:120,size:52,a:w+.6+i*.5});X.arrow([lx+i*st+cw*1.5+8,ly+60],[lx+i*st+st-16,ly+60],{a:w+.9+i*.5,tone:'read',d:.4})});X.box(up?870:1520,ly,up?150:180,120,{a:w+2.4,name:'Nil',size:48});X.text('i32',up?0:146,ly+140,{a:at('So now, a list'),size:40,mono:true,bold:400,w:up?102:120,align:up?'center':'left',tone:'lamp'});X.text('Box',up?110:282,ly+140,{a:at('and a pointer. That')-.4,size:40,mono:true,bold:400,w:up?102:120,align:up?'center':'left',tone:'read'})};if(up)X.group([0,0,1024,196],w+.6,undefined,chain,[110,680]);else chain();
});
scene('quiz1',{set:'plum',sec:S1,head:'How many bytes?'},`
Your turn. This is a question from the book. Here's an array with four boxes in it. How many bytes does it take on the stack, on a normal computer with 64 bits? [6]

Thirty-two. A box is one pointer, and that's eight bytes. Four of them make thirty-two. What's inside of the boxes doesn't matter. That's on the heap.`,(X,at)=>{
  const y=at('Thirty-two. A box');X.code(['let x: [Box<(usize, usize)>; 4] = /* … */;'],{y:240,size:50});X.think(at('How many bytes'),y-.2,955);X.zone(110,390,860,220,'Stack',.6);X.zone(110,740,860,190,'Heap',at('What\'s inside'));
  const S=X.heap(['','','',''],{x:190,y:450,cw:170,ch:96,size:36,a:.8});[0,1,2,3].forEach(i=>{S.set(i,at('and that\'s eight')+i*.25,'8 bytes');X.arrow([275+i*178,566],[275+i*178,802],{a:at('What\'s inside')+.2+i*.1,tone:'read',vert:true});X.heap(['a, b'],{x:200+i*178,y:816,cw:150,ch:84,size:36,a:at('What\'s inside'),tone:'read'})});X.box(1040,420,770,160,{a:at('Four of them'),name:'4 × 8 = 32 bytes',size:54,tone:'main'});
});
scene('deref',{set:'cobalt',sec:S2,head:'The star follows the pointer'},`
You know the star from references. y points at x, and star y is the value itself. If y is a box, that same line works. How does Rust know what to do?

There's a trait for it, called Deref. It has one method, and that gives back a reference to what's inside. Here it is, for a box of our own. It's just a struct with one value in it.

When you write star y, Rust turns it into this. It calls deref, and follows the reference that comes back.`,(X,at)=>{
  const c=X.code(['let x = 5;','let y = &x;','assert_eq!(5, *y);'],{y:230,size:48,w:760});c.mark(1,'&x',at('y points at x'),at('and star y'));c.mark(2,'*y',at('and star y'),at('If y is a box'),'read');c.sub(1,at('If y is a box'),'let y = Box::new(x);');c.hi(2,at('that same line'),at('There\'s a trait'),'read');c.sub(1,at('for a box of our'),'let y = MyBox::new(x);');
  const d=X.code(['struct MyBox<T>(T);','','impl<T> Deref for MyBox<T> {','    type Target = T;','    fn deref(&self) -> &T {','        &self.0','    }','}'],{x:930,y:230,size:42,w:880,a:at('There\'s a trait')});d.mark(2,'Deref',at('called Deref'),at('It has one method'));d.hi([4,5,6],at('It has one method'),at('Here it is, for'),'read');d.hi(0,at('It\'s just a struct'),at('When you write'));
  const w=at('When you write');X.box(110,850,330,130,{a:w,name:'*y',size:60,tone:'main'});X.arrow([460,915],[640,915],{a:w+.8,d:.3});X.box(660,850,620,130,{a:w+1,name:'*(y.deref())',size:60,tone:'read'});
});
scene('coerce',{set:'cobalt',sec:S2,head:'Rust calls deref for you'},`
Deref also explains something that you've used all along. hello wants a string slice. We give it a reference to our own box, with a String inside. And it compiles.

Rust sees that the types don't match. So it calls deref, and has a reference to the String. That's still not right. So it calls deref again, and a String turns into a string slice. Now it fits.

This is called deref coercion. It happens while your program is compiled, so it costs nothing when it runs. Without it, the call would look like this.`,(X,at)=>{
  const c=X.code(['fn hello(name: &str) { … }','','let m = MyBox::new(String::from("Rust"));','hello(&m);'],{y:230,size:46});c.mark(0,'&str',at('hello wants'),at('We give it'));c.mark(3,'&m',at('We give it'),at('This is called'),'read');X.verdict(true,'compiles',1440,c.ly(3)-34,{a:at('And it compiles'),size:46});
  const s=at('Rust sees that'),a=at('So it calls deref, and has'),b=at('So it calls deref again');X.box(110,620,540,140,{a:s,name:'&MyBox<String>',size:46});X.arrow([665,690],[785,690],{a:a+.4,d:.3});X.text('deref',660,622,{a:a+.4,size:38,mono:true,bold:400,w:140,tone:'main'});X.box(800,620,400,140,{a:a+.7,name:'&String',size:46});X.arrow([1215,690],[1335,690],{a:b+.4,d:.3});X.text('deref',1210,622,{a:b+.4,size:38,mono:true,bold:400,w:140,tone:'main'});X.box(1350,620,400,140,{a:b+.7,name:'&str',size:46,tone:'read'});
  X.code(['hello(&(*m)[..]);'],{y:840,size:50,a:at('Without it, the call')}).hi(0,at('would look like'),INF,'accent');X.text('without deref coercion',740,870,{a:at('Without it, the call')+.3,size:42,w:700,tone:'lamp'});
});
scene('drop',{set:'cobalt',sec:S3,head:'Drop: what happens at the end'},`
The other important trait is Drop. You write down what should happen when a value goes away, and Rust calls it for you. That's at the end of the scope, and in reverse order. What was made last goes first. That's how a file gets closed, and how a lock gets unlocked. Nobody has to remember it.

You can't call it yourself. Rust would still call it at the end, so it would happen twice. If something should go earlier, give it to the function called drop. That one takes the value, and then does nothing with it. So the value is gone.`,(X,at)=>{
  const y=at('You can\'t call');const c=X.code(['impl Drop for CustomSmartPointer {','    fn drop(&mut self) {','        println!("Dropping `{}`!", self.data);','    }','}'],{y:226,size:36,b:y-.1});c.hi([1,2,3],at('You write down'),at('and Rust calls'));
  const m=X.code(['let c = CustomSmartPointer { data: String::from("my stuff") };','let d = CustomSmartPointer { data: String::from("other stuff") };','println!("CustomSmartPointers created");'],{y:566,size:36,a:.8,b:y-.1});m.hi(1,at('What was made last'),at('That\'s how a file'),'read');X.term(['CustomSmartPointers created','Dropping `other stuff`!','Dropping `my stuff`!'],{y:798,size:34,a:at('That\'s at the end'),step:.8,b:y-.1});
  const e=X.code(['let c = CustomSmartPointer { data: String::from("some data") };','c.drop();'],{y:230,size:40,a:y+.1});e.hi(1,y+.5,at('If something should'),'accent');X.err(['error[E0040]: explicit use of destructor method'],{y:440,size:42,a:y+.7});X.text('Rust would drop it again at the end.',110,574,{a:at('Rust would still'),size:46,tone:'lamp'});
  const g=at('give it to the');X.code(['drop(c);'],{y:680,size:50,a:g,w:420}).hi(0,g+.3,INF,'read');X.code(['pub fn drop<T>(_x: T) {}'],{x:600,y:680,size:50,a:at('That one takes'),file:'The whole function'});
});
scene('rc',{set:'pine',sec:S4,head:'Rc: more than one owner'},`
So far, every value had one owner. Sometimes, that isn't enough. Several parts of your program need the same thing, and nobody knows who will be done last.

The book compares it to a TV in the family room. The first one who comes in turns it on. The last one who leaves turns it off.

Here, B and C should both end in list A. With a box, that doesn't work. B takes A, and then A is gone. With Rc, they share it. Rc clone doesn't copy the list. It makes one more pointer, and counts one up.`,(X,at)=>{
  const h0=at('Here, B and C'),r=at('With Rc, they');const c=X.code(['let a = Cons(5, Box::new(Cons(10, Box::new(Nil))));','let b = Cons(3, Box::new(a));','let c = Cons(4, Box::new(a));'],{y:230,size:42,a:h0,w:1560});c.hi(1,at('B takes A'),r);c.hi(2,at('and then A is gone'),r,'accent');c.sub(0,r,'let a = Rc::new(Cons(5, Rc::new(Cons(10, Rc::new(Nil)))));').sub(1,r,'let b = Cons(3, Rc::clone(&a));').sub(2,r,'let c = Cons(4, Rc::clone(&a));');c.mark(1,'Rc::clone(&a)',at('Rc clone doesn'),INF,'read');c.mark(2,'Rc::clone(&a)',at('Rc clone doesn'),INF,'read');
  const t=at('The book compares');X.box(620,300,680,330,{a:t,b:h0-.1,name:'TV',sub:'on while someone is watching',mono:false,size:120,ss:42,tone:'sky'});[['first one in','turns it on','The first one'],['last one out','turns it off','The last one']].forEach(([n,s,w],i)=>X.box(110+i*1250,680,450,150,{a:at(w),b:h0-.1,name:n,sub:s,mono:false,size:46,ss:42,tone:['read','accent'][i]}));
  X.box(310,300,560,140,{a:at('Several parts'),b:t-.1,name:'one part',mono:false,size:46});X.box(310,480,560,140,{a:at('Several parts')+.3,b:t-.1,name:'another part',mono:false,size:46});X.box(1150,390,450,140,{a:at('Several parts')+.6,b:t-.1,name:'the same thing',mono:false,size:46,tone:'main'});X.arrow([890,370],[1135,440],{a:at('Several parts')+.8,b:t-.1});X.arrow([890,550],[1135,480],{a:at('Several parts')+.8,b:t-.1});
  const y=560;X.text('a',900,y+112,{a:h0+.4,size:44,mono:true,bold:500,w:60});X.heap(['5'],{x:960,y:y+90,cw:110,ch:100,size:50,a:h0+.4});X.arrow([1090,y+140],[1190,y+140],{a:h0+.5,d:.3});X.heap(['10'],{x:1205,y:y+90,cw:110,ch:100,size:50,a:h0+.6});X.arrow([1335,y+140],[1435,y+140],{a:h0+.7,d:.3});X.box(1450,y+90,150,100,{a:h0+.8,name:'Nil',size:42});
  [['b','3',0],['c','4',180]].forEach(([n,v,dy],i)=>{X.text(n,300,y+22+dy,{a:h0+1+i*.3,size:44,mono:true,bold:500,w:60});X.heap([v],{x:360,y:y+dy,cw:110,ch:100,size:50,a:h0+1+i*.3});X.arrow([490,y+50+dy],[850,y+140],{a:r+.8+i*.4,tone:'read'})});X.err(['error[E0382]: use of moved value: `a`'],{y:890,size:42,a:at('and then A is gone'),b:r-.1});
});
scene('count',{set:'pine',sec:S4,head:'It counts its owners'},`
Watch the count. A is made, and the count is one. B makes it two. C makes it three. Then C goes out of scope, and it's back to two. When it gets to zero, the list is freed.

One thing, though. Everyone may read, but nobody may change it. Otherwise, one owner could change it, while another one is reading. That's the old problem from chapter four.

And Rc is only for a single thread. For several threads, there's Arc. That's in the next chapter.`,(X,at)=>{
  const T=[at('A is made'),at('B makes it'),at('C makes it'),at('Then C goes'),at('When it gets to zero')],o=at('One thing, though');const c=X.code(['let a = Rc::new(Cons(5, …));','let b = Cons(3, Rc::clone(&a));','{','    let c = Cons(4, Rc::clone(&a));','}'],{y:230,size:46});[0,1,3,4].forEach((l,i)=>c.hi(l,T[i],T[i+1]));
  const B=h('div','tile',`width:250px;height:250px;font-size:150px;background:linear-gradient(160deg,#ffdf80,#FFC933 55%);box-shadow:0 22px 0 #a17c12`,'1');X.add(B);X.put(B,[[T[0]+.2,{x:1300,y:270}]]);let now='';X.on(t=>{const v=t<T[1]+.3?'1':t<T[2]+.3?'2':t<T[3]+.6?'3':t<T[4]+.3?'2':t<T[4]+.9?'1':'0';if(v!==now){now=v;B.textContent=v}});X.text('Rc::strong_count(&a)',1180,560,{a:T[0]+.4,size:38,mono:true,bold:400,w:640,tone:'lamp'});
  X.err(['error[E0594]: cannot assign to data in an `Rc`'],{y:680,size:42,a:at('but nobody may')});X.box(110,830,560,130,{a:at('And Rc is only'),name:'Rc',sub:'one thread',size:50,ss:40});X.box(700,830,560,130,{a:at('there\'s Arc'),name:'Arc',sub:'many threads: chapter 16',size:50,ss:40,tone:'read'});
});
scene('quiz2',{set:'pine',sec:S4,head:'When does it say drop?'},`
Your turn. x and y share one value, and it says drop when it goes away. In which order do these lines come out? [9]

A, B, drop, C. The first drop only takes away one owner. y is still there. The second one takes away the last owner. So now the value itself goes. And that only happens once.`,(X,at)=>{
  const y=at('A, B, drop, C');const c=X.code(['struct Example;','impl Drop for Example {','    fn drop(&mut self) { println!("drop"); }','}','','let x = Rc::new(Example);','let y = Rc::clone(&x);','println!("A");','drop(x);','println!("B");','drop(y);','println!("C");'],{y:226,size:39});c.hi([5,6],at('x and y share'),at('and it says drop'));c.hi(2,at('and it says drop'),at('In which order'));X.think(at('In which order'),y-.2,1000);
  c.hi(8,at('The first drop'),at('The second one'));c.hi(10,at('The second one'),INF,'accent');X.term(['A','B','drop','C'],{x:1230,y:226,size:50,w:580,a:y,step:.55});X.box(1230,660,580,120,{a:at('The first drop')+.3,b:at('The second one'),name:'count: 1',sub:'y is still there',size:46,ss:38});X.box(1230,660,580,120,{a:at('The second one')+.2,name:'count: 0',sub:'now the value goes',size:46,ss:38,tone:'accent'});
});
scene('refcell',{set:'clay',sec:S5,head:'RefCell: change it from inside'},`
Now a puzzle. Here's a trait for sending messages. Its method takes ampersand self, so it may only read. In a test, you don't want to send anything. You want to write down what would have been sent. But for that, you'd have to change self.

With a {RefCell|ref cell}, you can. You put the list inside of it, and ask for access when you need it. {borrow_mut|borrow mut} lets you change what's inside, even though self is only borrowed. This is called interior mutability.

The rules haven't changed. It's still one writer, or many readers. But now they're checked while the program runs, and not by the compiler.`,(X,at)=>{
  const w=at('With a RefCell');X.code(['trait Messenger { fn send(&self, msg: &str); }'],{y:226,size:40}).mark(0,'&self',at('takes ampersand'),at('In a test'));
  const c=X.code(['struct MockMessenger { sent_messages: Vec<String> }','','impl Messenger for MockMessenger {','    fn send(&self, msg: &str) {','        self.sent_messages.push(String::from(msg));','    }','}'],{y:356,size:38,w:1560,a:at('In a test')});c.hi(4,at('But for that'),w,'accent');c.sub(0,w+.8,'struct MockMessenger { sent_messages: RefCell<Vec<String>> }');c.mark(0,'RefCell<Vec<String>>',w+1.2,at('borrow_mut'));c.sub(4,at('and ask for access'),'        self.sent_messages.borrow_mut().push(String::from(msg));');c.mark(4,'.borrow_mut()',at('borrow_mut'),INF,'read');c.mark(3,'&self',at('even though self'),at('The rules haven'));
  X.err(['error[E0596]: cannot borrow `self.sent_messages` as mutable,','as it is behind a `&` reference'],{y:846,size:38,a:at('But for that')+.6,b:w-.1});X.box(110,846,820,150,{a:at('The rules haven'),name:'one writer, or many readers',sub:'the same rules as always',mono:false,size:46,ss:40});X.box(960,846,850,150,{a:at('But now they'),name:'checked while it runs',sub:'not by the compiler',mono:false,size:46,ss:40,tone:'main'});
});
scene('panic',{set:'clay',sec:S5,head:'The rules still count'},`
So what happens if you break them? This asks for two writers at the same time. The compiler doesn't say a word. But when it runs, it panics: {RefCell|ref cell} already borrowed.

So a mistake that the compiler would have caught now shows up later, maybe in front of a user. That's the price. Use a {RefCell|ref cell} when you're sure that the rules are kept, but the compiler can't see it.`,(X,at)=>{
  const c=X.code(['let mut one = self.sent_messages.borrow_mut();','let mut two = self.sent_messages.borrow_mut();','','one.push(String::from(msg));','two.push(String::from(msg));'],{y:230,size:46});c.hi([0,1],at('two writers'),at('But when it runs'));c.hi(1,at('But when it runs'),INF,'accent');X.verdict(true,'cargo build: not a word',110,690,{a:at('The compiler doesn'),size:48});X.err(['thread \'main\' panicked at src/main.rs:3:29:','RefCell already borrowed'],{y:800,size:42,a:at('it panics')});
});
scene('both',{set:'clay',sec:'15.5  Rc and RefCell together',head:'Several owners, and they can change it'},`
Put the two together, and you get this type. You'll see it a lot in programs with a single thread. Read it from the outside in. Rc: it has several owners. {RefCell|ref cell}: they can change it. And {i32|I thirty two}: it's a number.

Here, three lists end in the same five. We add ten to it, in one place. And all three of them see fifteen.`,(X,at)=>{
  const c=X.code(['let value: Rc<RefCell<i32>> = Rc::new(RefCell::new(5));'],{y:230,size:46});c.mark(0,'Rc<',at('Rc: it has'),at('RefCell'));c.mark(0,'RefCell<',at('RefCell'),at('i32'));c.mark(0,'i32',at('i32'),at('Here, three'),'read');[['Rc','several owners','Rc: it has'],['RefCell','they can change it','RefCell'],['i32','a number','i32']].forEach(([n,s,w],i)=>X.box(110+i*575,390,550,130,{a:at(w),b:at('Here, three')-.1,name:n,sub:s,size:48,ss:40}));
  const s=at('Here, three'),t=at('We add ten');X.code(['*value.borrow_mut() += 10;'],{y:390,size:46,a:t});const up=X.up,[ax,ay,hx,hy]=up?[0,0,770,130]:[250,570,1300,640],draw=()=>{const H=X.heap(['5'],{x:hx,y:hy,cw:190,ch:160,size:80,a:s+.3,tone:'main'});H.set(0,t+1,'15');[['a','',0],['b','3',130],['c','4',260]].forEach(([n,v,dy],i)=>{X.text(n,ax,ay+26+dy,{a:s+.2+i*.2,size:46,mono:true,bold:500,w:60});X.heap([v],{x:ax+70,y:ay+dy,cw:120,ch:100,size:48,a:s+.2+i*.2});X.arrow([ax+210,ay+50+dy],[hx-20,hy+80],{a:s+.5+i*.2,tone:'read'})})};if(up)X.group([0,0,970,370],s+.2,undefined,draw,[250,570]);else draw();X.text('All three see 15.',up?250:1230,up?980:840,{a:at('And all three'),size:48,w:580,tone:'lamp'});
});
scene('cycle',{set:'clay',sec:S6,head:'Two that hold each other'},`
Rc has a weak spot. Say that A points at B, and B points at A. Then each one keeps the other alive. Even when nobody else can reach them any more, their counts never get to zero. So that memory is never freed. And Rust doesn't stop you.

So decide who owns whom. In a tree, a parent owns its children. But a child only wants to know who its parent is. For that, there's Weak. A weak pointer doesn't count as an owner, so the parent may go away at any time. That's why you have to ask first. {upgrade|upgrade} gives you the parent, if it's still there. If not, you get None.`,(X,at)=>{
  const d=at('So decide who');X.box(260,330,420,200,{a:at('Say that A'),b:d-.1,name:'a',sub:'count: 1',size:70,ss:44,tone:'main'});X.box(1240,330,420,200,{a:at('Say that A')+.3,b:d-.1,name:'b',sub:'count: 1',size:70,ss:44,tone:'sky'});X.arrow([700,380],[1220,380],{a:at('Say that A')+.7,b:d-.1,bow:-60});X.arrow([1220,480],[700,480],{a:at('and B points at A'),b:d-.1,bow:60});X.text('Nobody else can reach them, but neither count gets to 0.',110,640,{a:at('Even when nobody'),b:d-.1,size:46});X.verdict(false,'never freed: a memory leak',110,740,{a:at('So that memory'),b:d-.1,size:50});
  const c=X.code(['struct Node {','    value: i32,','    parent: RefCell<Weak<Node>>,','    children: RefCell<Vec<Rc<Node>>>,','}'],{y:230,size:41,a:d,w:980});c.mark(3,'Rc<Node>',at('a parent owns'),INF,'read');c.mark(2,'Weak<Node>',at('there\'s Weak'),INF);
  X.box(1280,236,420,150,{a:at('In a tree')-.2,name:'parent',mono:false,size:54,tone:'main'});X.box(1280,610,420,150,{a:at('In a tree')+.2,name:'child',mono:false,size:54,tone:'sky'});X.arrow([1390,405],[1390,592],{a:at('a parent owns'),vert:true,tone:'read'});X.text('Rc',1310,470,{a:at('a parent owns')+.3,size:42,mono:true,bold:500,w:80,tone:'read'});X.arrow([1590,592],[1590,405],{a:at('there\'s Weak'),vert:true,dash:true,tone:'main'});X.text('Weak',1620,470,{a:at('there\'s Weak')+.3,size:42,mono:true,bold:500,w:160,tone:'main'});
  X.code(['child.parent.borrow().upgrade()'],{y:620,size:44,w:980,a:at('That\'s why you have')});X.box(110,770,475,130,{a:at('gives you the parent'),name:'Some(parent)',sub:'still there',size:44,ss:38,tone:'read'});X.box(615,770,475,130,{a:at('If not, you'),name:'None',sub:'already gone',size:44,ss:38,tone:'accent'});
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'One message, many queues'},`
Here's how boq uses this. Say that a message goes to a channel with ten thousand people. Each of them has a queue, and the message has to go into every one of them. Ten thousand copies would take a lot of memory.

So boq builds the message once for each kind of client, and puts it into an Arc. That's the Rc for several threads. Each queue only gets a pointer to it. What's different for every person, like the flags, sits next to that pointer.

When the last queue lets go of it, the message is freed. Nobody had to write any code for that.`,(X,at)=>{
  const c=X.code(['let message = Arc::clone(flavor_cache.entry(flavor).or_insert_with_key(|flavor| {','    Arc::new(wide_message.finalize_payload(flavor, …))','}));'],{y:226,size:33,file:'boq/src/notice.rs (shortened)',a:at('So boq builds')});c.hi(1,at('So boq builds')+.2,at('Each queue only'),'main');c.mark(0,'Arc::clone(',at('Each queue only'),INF,'read');
  const l=at('When the last');const M=X.box(1230,600,520,220,{a:at('and the message has'),b:l+1.6,name:'the message',sub:'built once',mono:false,size:54,ss:42,tone:'main'});['queue 1','queue 2','queue 3','… 10,000'].forEach((n,i)=>{const y=500+i*130;X.box(110,y,470,110,{a:at('Each of them has')+i*.2,name:n,sub:'its own flags',mono:false,size:42,ss:34});X.arrow([600,y+55],[1212,710],{a:at('Each queue only')+i*.2,b:l+i*.35,tone:'read'})});X.text('freed',1420,680,{a:l+1.7,size:52,w:400,tone:'lamp'});
});
scene('guard',{set:'cobalt',sec:'In Zulip’s boq',head:'A guard that cleans up'},`
And Drop is at work in there, too. This function asks the database a question. If that gets interrupted, the connection is still busy with the old question, and nobody should use it again.

So boq makes a guard. If the function stops too early, the guard is dropped, and it throws the connection away. If all goes well, {into_inner|into inner} takes the connection back out, and the guard has nothing left to do.

So when you see a value that nobody seems to use, look at what happens when it's dropped.`,(X,at)=>{
  const c=X.code(['let guard = scopeguard::guard(self.0, |object| {','    tracing::warn!("discarding a database connection whose query was interrupted");','    drop(Object::take(object));','});','match timeout(QUERY_TIMEOUT, guard.query_typed_opt(sql, params)).await {','    Ok(result) => {','        let object = ScopeGuard::into_inner(guard);','        Ok((Connection(object), result?))','    }','    Err(_) => anyhow::bail!("database query timed out after {QUERY_TIMEOUT:?}"),','}'],{y:230,size:33,file:'boq/src/db.rs'});c.hi(4,at('This function asks'),at('So boq makes'));c.hi(0,at('So boq makes'),at('If the function'));c.hi([1,2],at('the guard is dropped'),at('If all goes well'),'accent');c.hi(6,at('If all goes well'),at('So when you see'),'read');c.mark(0,'guard',at('So when you see'),INF);
});
scene('recap',{set:'cobalt',sec:'Chapter 15',head:'What to remember',tail:.8},`
That's chapter fifteen. A box has one owner, and keeps its value on the heap.

Rc has several owners, and counts them. The last one turns off the light.

A {RefCell|ref cell} lets you change what's inside, and checks the rules while the program runs.

And if two values point at each other, use Weak for the way back.`,(X,at)=>{
  X.recap(['Box<T>: one owner. The value sits on the heap.','Rc<T>: several owners. It counts them, and the last one frees the value.','RefCell<T>: change it from inside. The rules are checked while it runs.','If two values point at each other, use Weak for the way back.'],[at('A box has'),at('Rc has'),at('A RefCell'),at('And if two')]);
});
})();
