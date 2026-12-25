(()=>{
chapter({num:20,title:'Advanced features'});
const S1='20.1  Unsafe Rust',S2='20.2  Advanced traits',S3='20.3  Advanced types',S4='20.4  Functions and closures',S5='20.5  Macros',B='In Zulip’s boq';
scene('open',{set:'cobalt',tail:.4},`
Chapter twenty is a drawer full of special tools. Unsafe code, extra things about traits and types, and macros.

The book says it openly: you won't need most of this very often. But you'll run into it, in other people's code, and in error messages. So let's see what's in there.`,(X,at)=>{
  X.title('20','Advanced features','The Rust Book, Brown University edition');const t=[at('Unsafe code'),at('extra things')-.1,at('about traits')+.3,at('and types'),at('and macros')];
  ['unsafe','traits','types','functions','macros'].forEach((n,i)=>X.box(110+i*343,800,328,120,{a:[t[0],t[1],t[3],t[3]+.4,t[4]][i],name:n,size:44}));
});
scene('unsafe',{set:'cobalt',sec:S1,head:'unsafe means: trust me here'},`
Rust is careful. If it can't prove that your code is fine, it says no, even when you know better. With the word unsafe, you tell it: trust me here.

But it doesn't turn the checks off. The borrow checker still looks at every reference. unsafe only allows five more things. These are the two that you'll see most: following a raw pointer, and calling a function that is marked as unsafe.

And if your program ever breaks its memory, you know where to look. It has to be one of those blocks.`,(X,at)=>{
  const f=at('five more things');const c=X.code(['unsafe {','    // trust me here','}'],{y:240,size:52,a:at('With the word unsafe')-.4});X.box(110,240,790,150,{a:.6,b:at('With the word unsafe')-.5,name:'I can’t prove it, so: no.',mono:false,size:52,tone:'accent'});
  X.box(930,240,880,150,{a:at('But it doesn'),name:'The borrow checker is still on',sub:'every reference gets checked',mono:false,size:50,ss:40,tone:'read'});
  [['follow a raw pointer','*ptr'],['call an unsafe function','unsafe fn']].forEach(([n,s],i)=>X.box(110+i*860,540,840,150,{a:f+i*.25,name:n,sub:s,mono:false,size:52,ss:42,tone:'second'}));[at('following a raw'),at('and calling a')].forEach((t,i)=>X.box(110+i*860,540,840,150,{a:t,name:['follow a raw pointer','call an unsafe function'][i],sub:['*ptr','unsafe fn'][i],mono:false,size:52,ss:42,tone:'main'}));
  ['change a static mut','implement an unsafe trait','read a field of a union'].forEach((n,i)=>X.box(110+i*573,710,554,110,{a:f+.5+i*.25,name:n,mono:false,size:40}));
  X.text('Memory broken? Look inside of the unsafe blocks.',110,880,{a:at('you know where'),size:54,w:1700,bold:600,tone:'lamp'});
});
scene('raw',{set:'cobalt',sec:S1,head:'A raw pointer is only an address'},`
What's a raw pointer? It's an address, and nothing else. No lifetime, no promise. It can point to memory that's gone. It can be null. And there can be two of them that write to the same place.

You make one like this: and, raw, const or mut. Making it is harmless, so you can do that anywhere. Following it is not. That's why the star has to be inside of an unsafe block.`,(X,at)=>{
  const m=at('You make one');const c=X.code(['let mut num = 5;','','let r1 = &raw const num;','let r2 = &raw mut num;','','unsafe {','    println!("r1 is: {}", *r1);','    println!("r2 is: {}", *r2);','}'],{y:230,size:46});c.hi([2,3],m,at('Following it is not'),'read');c.mark(2,'&raw const',at('and, raw'),INF);c.mark(3,'&raw mut',at('or mut')-.1,INF);c.hi([5,6,7,8],at('That\'s why the star'),INF);c.mark(6,'*r1',at('Following it is not'),INF,'accent');c.mark(7,'*r2',at('Following it is not')+.2,INF,'accent');
  const mem=()=>{X.cell('5',170,130,[[.6,{x:1500,y:240}]],{size:70,tone:'main'});X.text('num',1380,280,{a:.6,size:44,mono:true,w:110});X.cell('r1',120,90,[[.9,{x:1360,y:470}]],{size:42});X.cell('r2',120,90,[[1.1,{x:1690,y:470}]],{size:42});X.arrow([1430,466],[1550,376],{a:1.1,tone:'sky',vert:true});X.arrow([1740,466],[1620,376],{a:1.3,tone:'sky',vert:true})};if(X.up)X.group([1360,240,450,330],.6,undefined,mem);else mem();
  [['the memory may be gone','It can point to'],['it may be null','It can be null'],['two may write at once','And there can be two']].forEach(([n,t],i)=>X.box(1180,630+i*108,630,92,{a:at(t),name:n,mono:false,size:44,tone:'accent'}));
});
scene('quizvec',{set:'cobalt',sec:S1,head:'What does this print?'},`
Your turn. The vector has room for four, and there are three numbers in it. n is a raw pointer to the first one. Then we push another one. Does this compile? And what does it print? [6]

It compiles, and prints zero. But that's only luck. There was still room, so nothing moved.

Now make it room for three. The vector has to move to a bigger place. n still points to the old one, and that's been freed.

With a normal reference, the borrow checker would've said no. You've seen that in chapter four. Here, nobody does. But there's a tool that finds it: Miri. It runs your program, and watches every pointer.`,(X,at)=>{
  const y=at('It compiles, and prints'),k=at('Now make it'),mv=at('has to move'),mi=at('But there\'s a tool');const c=X.code(['let mut v = Vec::with_capacity(4);','for i in 0..3 {','    v.push(i);','}','let n = &raw const v[0];','v.push(4);','println!("{}", unsafe { *n });'],{y:230,size:44});c.mark(0,'4',at('The vector has room'),at('and there are three'));c.sub(0,k,'let mut v = Vec::with_capacity(3);');c.mark(0,'3',k,INF,'accent');c.hi([1,2,3],at('and there are three'),at('n is a raw'));c.hi(4,at('n is a raw'),at('Then we push'));c.hi(5,at('Then we push'),at('Does this compile'));X.think(at('Does this compile'),y-.2,955);c.hi(5,mv,at('n still points'),'accent');c.mark(6,'*n',at('n still points'),INF,'accent');
  const cw=X.up?108:150,ch=X.up?100:120,mx=X.up?1740:1180,my=X.up?290:700,ny=X.up?478:520,draw=()=>{const H=X.heap(['0','1','2',''],{x:1180,y:290,cw,ch,b:k-.05,size:56,label:'v',tone:'second'});H.set(3,at('Then we push')+.4,'4');const G=X.heap(['0','1','2'],{x:1180,y:290,cw,ch,a:k,size:56,label:'v',tone:'second'});G.free(mv+.7);X.heap(['0','1','2','4'],{x:mx,y:my,cw,ch,a:mv,size:56,label:'v, moved',tone:'second'});
  const nx=X.up?1234:1300;X.cell('n',110,90,[[at('n is a raw'),{x:nx-55,y:ny}]],{size:48,tone:'sky'});X.arrow([nx,ny-4],[nx,ny-104],{a:at('n is a raw')+.3,b:at('n still points'),tone:'sky',vert:true});X.arrow([nx,ny-4],[nx,ny-104],{a:at('n still points'),tone:'accent',vert:true,dash:true})};if(X.up)X.group([1160,236,1032,340],.3,undefined,draw);else draw();
  X.term(['0'],{x:110,y:768,w:300,size:46,a:y,b:mi-.1});X.err(['error: Undefined Behavior: memory access failed:','alloc315 has been freed, so this pointer is dangling'],{x:110,y:860,size:40,a:at('It runs your program'),w:1330});X.text('cargo miri run',110,776,{a:mi,size:46,mono:true,bold:500,w:900,tone:'lamp'});
});
scene('split',{set:'cobalt',sec:S1,head:'Two halves of one slice'},`
So how do you use unsafe well? You keep it small, and you put a safe function around it.

Here's the best known example. You have a slice, and you'd like to have two halves of it, both mutable. The halves don't overlap, so what could go wrong? But the borrow checker only sees this: you borrow values as mutable, and then you do it again. So it says no.`,(X,at)=>{
  const h=at('You have a slice'),q=at('But the borrow checker');X.box(110,250,1700,150,{a:at('You keep it small'),b:h-.1,name:'a small unsafe block, inside of a safe function',mono:false,size:56,tone:'read'});
  for(let i=0;i<6;i++)X.cell(String(i+1),150,120,[[h+i*.08,{x:480+i*158,y:260}],[at('two halves of it')+.1,{x:480+i*158+(i>2?70:-70),y:260},.7]],{size:56,tone:i>2?'second':'main'});X.text('&mut',410,410,{a:at('both mutable'),size:44,mono:true,w:466,align:'center',tone:'lamp'});X.text('&mut',1024,410,{a:at('both mutable'),size:44,mono:true,w:466,align:'center',tone:'lamp'});
  const c=X.code(['fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {','    let len = values.len();','    assert!(mid <= len);','    (&mut values[..mid], &mut values[mid..])','}'],{y:500,size:34,a:q-.6});c.mark(3,'&mut values[..mid]',at('you borrow values'),INF);c.mark(3,'&mut values[mid..]',at('and then you do it'),INF,'accent');X.err(['error[E0499]: cannot borrow `*values` as mutable more than once at a time'],{y:860,size:36,a:at('So it says no')});
});
scene('split2',{set:'cobalt',sec:S1,head:'A safe function around it'},`
We know better. So we go through a raw pointer. From raw parts mut makes a slice out of an address and a length. It has to trust us that both are right. That's why it's unsafe.

But look at this line: mid can't be bigger than the slice. If it is, the program stops, before anything bad can happen. So nobody can use this function in a wrong way. And it doesn't say unsafe on the outside.

That's how the standard library does it. Vec, Rc, Mutex: they all have some unsafe code inside, and on the outside, you never see it.`,(X,at)=>{
  const c=X.code(['fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {','    let len = values.len();','    let ptr = values.as_mut_ptr();','    assert!(mid <= len);','','    unsafe {','        (','            slice::from_raw_parts_mut(ptr, mid),','            slice::from_raw_parts_mut(ptr.add(mid), len - mid),','        )','    }','}'],{y:230,size:35});c.hi(2,at('So we go through'),at('From raw parts'));c.hi([7,8],at('From raw parts'),at('That\'s why it\'s unsafe'));c.hi([5,6,7,8,9,10],at('That\'s why it\'s unsafe'),at('But look at this'));c.hi(3,at('But look at this'),at('So nobody can'),'read');c.hi(0,at('And it doesn\'t say'),INF,'read');
});
scene('proto',{set:'clay',sec:S1,head:'Where Rust meets another language'},`
So who needs this? Mostly code that talks to another language. Say that a web page calls this function. JavaScript can't hand over a string slice, so it hands over an address, and a length. {extern C|extern C} means: other languages can call this. And here's from raw parts again. Rust can't check what JavaScript does, so this has to be unsafe.

For Python, there's a library, {PyO3|pie O three}. You write a normal function, and put {pyfunction|pie function} on top. That's a macro, and it writes the unsafe part for you. We'll get to macros in a minute.`,(X,at)=>{
  const z=at('Say that a web')-.4;['JavaScript','Rust','Python'].forEach((n,i)=>X.box(110+i*620,250,460,170,{a:i===1?.6:at('Mostly code that')+i*.2,b:z,name:n,mono:false,size:58,tone:i===1?'main':undefined}));X.arrow([590,335],[710,335],{a:at('Mostly code that')+.3,b:z,d:.4,tone:'read'});X.arrow([1330,335],[1210,335],{a:at('Mostly code that')+.6,b:z,d:.4,tone:'read'});
  const P=X.up?2:1,c=X.code(['#[unsafe(no_mangle)]',...X.up?['pub unsafe extern "C" fn count_words(','    p: *const u8, n: usize',') -> usize {']:['pub unsafe extern "C" fn count_words(p: *const u8, n: usize) -> usize {'],'    let bytes = unsafe { std::slice::from_raw_parts(p, n) };','    std::str::from_utf8(bytes).unwrap_or("").split_whitespace().count()','}'],{y:230,size:38,a:at('Say that a web')-.3});c.mark(P,'p: *const u8',at('an address, and'),INF);c.mark(P,'n: usize',at('and a length'),INF);c.mark(1,'extern "C"',at('extern C means'),INF,'read');c.mark(X.up?4:2,'from_raw_parts(p, n)',at('from raw parts again'),INF);c.mark(1,'unsafe',at('so this has to be'),INF,'accent');
  const d=X.code(['#[pyfunction]','fn count_words(text: &str) -> usize {','    text.split_whitespace().count()','}'],{y:X.up?900:640,size:38,a:at('For Python')});d.mark(0,'#[pyfunction]',at('on top. That'),INF);d.hi([1,2,3],at('You write a normal'),at('on top. That'),'read');X.box(1500,X.up?960:700,310,150,{a:at('That\'s a macro'),name:'no unsafe',sub:'in your code',mono:false,size:46,ss:38,tone:'read'});
});
scene('boqforbid',{set:'clay',sec:B,head:'boq says no to all of it'},`
And boq? The very first line of main.rs forbids unsafe. If someone writes an unsafe block, the compiler stops.

This counts for boq's own code. The libraries that it uses can still have some inside. But you'll never have to review any in a boq pull request. And if one ever takes this line out, that's a good question to ask.`.replace('main.rs','{main.rs|main dot R S}'),(X,at)=>{
  const c=X.code(['#![forbid(unsafe_code)]'],{y:240,size:76,file:'boq/src/main.rs, line 1'});c.mark(0,'forbid',at('forbids unsafe'),INF);X.err(['error: usage of an `unsafe` block'],{y:540,size:52,a:at('the compiler stops')});X.box(110,730,840,170,{a:at('This counts for'),name:'boq’s own code',sub:'no unsafe',mono:false,size:54,ss:44,tone:'read'});X.box(970,730,840,170,{a:at('The libraries that'),name:'its libraries',sub:'can have some inside',mono:false,size:54,ss:44});
});
scene('assoc',{set:'plum',sec:S2,head:'type Item: a blank to fill in'},`
On to traits. You've seen this one: Iterator. And inside, there's type Item. That's an associated type. Think of a blank in a form. Whoever implements the trait fills it in. Counter says: my items are of type {u32|U thirty two}.

Why isn't it a generic, with angle brackets? Because then, Counter could implement it twice: once for numbers, and once for strings. And whenever you call next, you'd have to say which one you mean. With a blank, there's one answer, and that's it.`,(X,at)=>{
  const w=at('Why isn');const c=X.code(['pub trait Iterator {','    type Item;','','    fn next(&mut self) -> Option<Self::Item>;','}'],{y:230,size:42});c.mark(1,'type Item;',at('there\'s type Item'),w);c.mark(3,'Self::Item',at('Think of a blank'),w,'read');const d=X.code(['impl Iterator for Counter {','    type Item = u32;','    // …','}'],{y:640,size:42,a:at('Whoever implements'),b:w});d.mark(1,'u32',at('my items are'),w,'read');X.box(1010,700,800,150,{a:at('Whoever implements'),b:w,name:'Item = u32',size:64,tone:'main'});
  const e=X.code(['pub trait Iterator<T> {','    fn next(&mut self) -> Option<T>;','}'],{y:614,size:42,a:w+.4});e.mark(0,'<T>',at('with angle brackets'),INF,'accent');X.box(1100,622,710,100,{a:at('once for numbers'),name:'Iterator<u32> for Counter',size:38,tone:'main'});X.box(1100,738,710,100,{a:at('and once for strings'),name:'Iterator<String> for Counter',size:38,tone:'sky'});X.err(['error[E0283]: type annotations needed'],{y:880,size:46,a:at('you\'d have to say')});
});
scene('add',{set:'plum',sec:S2,head:'Your own plus'},`
With traits, you can also give your types a plus. Plus is a trait, too. It's called Add. Implement it, and then point plus point works.

And you choose what's on the right side. Here, that's meters. Millimeters plus meters, and out come millimeters. The factor of one thousand sits in one place, and nobody can forget it.

And see how the two fit together: what's on the right side is a generic, because you can add different things. The Output is a blank, because for each pair, there's only one result.`,(X,at)=>{
  const m=at('And you choose'),i=at('Implement it');X.box(110,250,760,170,{a:.6,b:i-.1,name:'a + b',sub:'what you write',size:58,ss:42});X.arrow([890,335],[1030,335],{a:at('Plus is a trait'),b:i-.1,d:.4,tone:'main'});X.box(1050,250,760,170,{a:at('Plus is a trait')+.2,b:i-.1,name:'a.add(b)',sub:'a method of the trait Add',size:58,ss:42,tone:'main'});X.code(['Point { x: 1, y: 0 } + Point { x: 2, y: 3 }'],{y:240,size:52,a:at('Implement it'),b:m-.1});X.box(110,400,760,120,{a:at('point plus point')+.6,b:m-.1,name:'Point { x: 3, y: 3 }',size:52,tone:'read'});
  const c=X.code(['impl Add<Meters> for Millimeters {','    type Output = Millimeters;','','    fn add(self, other: Meters) -> Millimeters {','        Millimeters(self.0 + (other.0 * 1000))','    }','}'],{y:230,size:46,a:m});c.mark(0,'<Meters>',at('Here, that\'s meters'),INF);c.mark(1,'Output = Millimeters',at('and out come'),INF,'read');c.mark(4,'* 1000',at('The factor of'),at('And see how the two'),'accent');
  const k=at('And see how the two');X.code(['Millimeters(5) + Meters(2)'],{y:820,size:46,a:at('Millimeters plus meters'),b:k-.1});X.box(930,820,520,112,{a:at('and out come'),b:k-.1,name:'2005 mm',size:52,tone:'read'});X.box(110,800,835,150,{a:at('what\'s on the right side is'),name:'Add<Meters>',sub:'a generic: there can be several',size:50,ss:40,tone:'main'});X.box(975,800,835,150,{a:at('The Output is a'),name:'type Output',sub:'a blank: there’s only one',size:50,ss:40,tone:'read'});
});
scene('fly',{set:'plum',sec:S2,head:'Three ways to fly'},`
What if two traits have a method with the same name? This person can fly like a pilot, and like a wizard. And they've got a fly of their own.

person.fly takes their own. For the others, you put the trait in front. Pilot fly. Wizard fly.

But sometimes, there's no self, and so nothing tells Rust which type you mean. Then you write it in full: Dog, as Animal. It looks strange, but now you can read it. And you'll see this form in many error messages.`.replace('person.fly takes','{person.fly|person dot fly} takes'),(X,at)=>{
  const t=[at('person.fly takes'),at('Pilot fly'),at('Wizard fly')],k=at('But sometimes');const c=X.code(['let person = Human;','','person.fly();','Pilot::fly(&person);','Wizard::fly(&person);'],{y:230,size:50});t.forEach((a,i)=>c.hi(2+i,a,[t[1],t[2],k][i],['read','main','main'][i]));c.mark(3,'Pilot::',at('For the others'),k);c.mark(4,'Wizard::',at('For the others')+.2,k);
  X.box(870,240,300,110,{a:at('like a pilot'),name:'Pilot',size:48});X.box(1190,240,300,110,{a:at('and like a wizard'),name:'Wizard',size:48});X.box(1510,240,300,110,{a:at('a fly of their own'),name:'Human',size:48,tone:'read'});['*waving arms furiously*','This is your captain speaking.','Up!'].forEach((s,i)=>X.bar(870,420+i*84,940,70,s,{a:t[i]+.3,size:40,tone:['read','main','main'][i]}));
  const d=X.code(['Dog::baby_name()','<Dog as Animal>::baby_name()'],{y:760,size:48,a:k});d.hi(1,at('Then you write it'),INF);d.mark(1,'<Dog as Animal>',at('Dog, as Animal'),INF);X.bar(1060,790,380,66,'"Spot"',{a:k+.8,size:42,tone:'second'});X.bar(1060,866,380,66,'"puppy"',{a:at('Dog, as Animal')+.6,size:42,tone:'main'});
});
scene('quizscope',{set:'plum',sec:S2,head:'Zero or one?'},`
Your turn. Both traits have an f. A's f gives zero, and B's f gives one. P has both of them. What does this print? [6]

One. Look at the use line. It brings in P and B, but not A. And a trait that isn't in scope isn't there for Rust. So there's only one f left. If you bring in both, you get an error: multiple applicable items in scope.`,(X,at)=>{
  const y=at('One. Look at');const c=X.code(['mod inner {','    pub trait A { fn f(&self) -> usize { 0 } }','    pub trait B { fn f(&self) -> usize { 1 } }','    pub struct P;','    impl A for P {}','    impl B for P {}','}','','use inner::{P, B};','println!("{}", P.f());'],{y:230,size:42});c.hi(1,at('A\'s f gives'),at('and B\'s f'));c.hi(2,at('and B\'s f'),at('P has both'));c.hi([4,5],at('P has both'),at('What does this'));X.think(at('What does this'),y-.2,960);X.cell('1',240,240,[[y,{x:1500,y:300}]],{size:150,tone:'read'});c.mark(8,'{P, B}',at('It brings in'),at('If you bring in'));c.only([0,2,3,5,6,7,8,9],at('isn\'t there for Rust'),at('If you bring in'));c.sub(8,at('If you bring in'),'use inner::{P, A, B};');X.err(['error[E0034]: multiple applicable items in scope'],{y:930,size:42,a:at('you get an error')});
});
scene('super',{set:'plum',sec:S2,head:'A trait can ask for another one'},`
A trait can also ask for another trait. The colon says: if you want OutlinePrint, you need Display first. So inside, it can use to string, because everything with Display has that. And if a type doesn't have it, Rust tells you what's missing.`,(X,at)=>{
  const c=X.code(['trait OutlinePrint: fmt::Display {','    fn outline_print(&self) {','        let output = self.to_string();','        // … a frame of stars around it','    }','}'],{y:230,size:42});c.mark(0,': fmt::Display',at('The colon says'),at('So inside'));c.mark(2,'self.to_string()',at('So inside'),INF,'read');X.code(['impl OutlinePrint for Point {}'],{y:690,size:46,a:at('And if a type')});X.err(['error[E0277]: `Point` doesn\'t implement `std::fmt::Display`'],{y:836,size:44,a:at('Rust tells you')});
  X.term(['**********','*        *','* (1, 3) *','*        *','**********'],{x:1290,y:230,w:420,size:44,a:at('it can use to string'),step:.1});
});
scene('boqnew',{set:'clay',sec:B,head:'A thin wrapper'},`
Remember the orphan rule from chapter ten? You can't implement someone else's trait for someone else's type. But what if you have to?

Here's how boq does it. The web library axum wants to know how to turn an error into a response. That's a trait of axum. The error comes from the library anyhow. Both are foreign. So boq puts the error into a struct of its own, with just one field. Now the type is boq's, and the rule is happy. This trick is called a newtype.`,(X,at)=>{
  const h=at('Here\'s how boq');const o=X.code(['impl TheirTrait for TheirType { … }'],{y:240,size:60,a:.5,b:h-.1});o.mark(0,'TheirTrait',at('someone else\'s trait'),h-.1,'accent');o.mark(0,'TheirType',at('for someone else\'s type'),h-.1,'accent');X.err(['error[E0117]: only traits defined in the current crate can be implemented','for types defined outside of the crate'],{y:430,size:38,a:at('You can\'t implement')+2.2,b:h-.1});
  const c=X.code(['pub struct AppError(anyhow::Error);','','impl IntoResponse for AppError {','    fn into_response(self) -> Response {','        (','            StatusCode::INTERNAL_SERVER_ERROR,','            format!("Internal server error: {}", self.0),','        )','            .into_response()','    }','}'],{y:230,size:34,file:'boq/src/app_error.rs',a:h});c.mark(2,'IntoResponse',at('That\'s a trait of'),INF);c.mark(0,'anyhow::Error',at('The error comes'),INF);c.mark(0,'AppError',at('So boq puts'),INF,'read');c.mark(6,'self.0',at('with just one field'),INF,'read');
  X.box(1370,300,440,130,{a:at('That\'s a trait of'),name:'from axum',mono:false,size:46,tone:'main'});X.box(1370,450,440,130,{a:at('The error comes'),name:'from anyhow',mono:false,size:46,tone:'main'});X.box(1370,600,440,130,{a:at('Now the type is'),name:'AppError: ours',mono:false,size:46,tone:'read'});
});
scene('alias',{set:'clay',sec:B,head:'An alias is only a second name'},`
But don't mix this up with an alias. boq has a file full of them. type UserId equals {i32|I thirty two}. That's no new type. It's a second name for the same one. It helps you when you read, but it doesn't protect you. Swap a realm ID and a user ID, and it still compiles.

ClientKey is different. That's a struct, so it's a type of its own. Hand over a plain number, and Rust stops you. So in a review, when two IDs stand next to each other in a call, look twice at the order.`,(X,at)=>{
  const k=at('ClientKey is different');const c=X.code(['pub type RealmId = i32;','pub type UserId = i32;','pub type UserGroupId = i32;','pub type MessageId = i64;'],{y:230,size:42,file:'boq/src/types.rs'});c.hi(1,at('type UserId equals'),at('It helps you'));c.mark(0,'i32',at('for the same one'),k);c.mark(1,'i32',at('for the same one')+.15,k);
  const d=X.code(['fn find(realm: RealmId, user: UserId)','','find(user, realm);'],{x:906,y:230,size:36,a:at('Swap a realm')-.4,w:904});d.mark(2,'user, realm',at('Swap a realm'),INF,'accent');X.verdict(true,'compiles',930,480,{a:at('and it still compiles'),size:54});
  const e=X.code(['pub struct ClientKey(usize);'],{y:680,size:50,file:'boq/src/queues.rs',a:k});e.hi(0,k+.3,at('Hand over a plain'),'read');X.err(['error[E0308]: mismatched types'],{x:1044,y:720,size:38,a:at('and Rust stops you')});X.text('Two IDs side by side? Look twice at the order.',110,910,{a:at('So in a review'),size:52,w:1700,bold:600,tone:'lamp'});
});
scene('never',{set:'pine',sec:S3,head:'The type with no values'},`
This exclamation mark is a type, too. It's called never. No value has this type. It's for code that never comes back with anything: panic, continue, or a loop without an end.

And it explains something. This is a piece of the book's guessing game. One arm of this match gives you a number. The other one says continue. How can that fit together? Because continue has the type never, and never fits everywhere. There'll be no value, so there's nothing that could be wrong.`,(X,at)=>{
  X.cell('!',210,210,[[.4,{x:110,y:240}]],{size:150,tone:'main'});['panic!("…")','continue','loop { … }'].forEach((n,i)=>X.box(360+i*490,280,470,130,{a:[at('panic, continue'),at('continue, or a loop'),at('or a loop without')][i],name:n,size:48}));
  const c=X.code(['let guess: u32 = match guess.trim().parse() {','    Ok(num) => num,','    Err(_) => continue,','};'],{y:530,size:48,a:at('And it explains')});c.hi(1,at('One arm of this'),at('The other one says'),'read');c.hi(2,at('The other one says'),INF);X.box(1520,620,290,100,{a:at('gives you a number'),name:'u32',size:50,tone:'read'});X.box(1520,734,290,100,{a:at('has the type never'),name:'!',size:56,tone:'main'});
});
scene('boqnever',{set:'clay',sec:B,head:'It can only end with an error'},`
And here's a real one. This function in boq reads messages from RabbitMQ, on and on, until something fails. So its type is Result of never. An Ok can't exist, because it would have to hold a value of type never.

And now look at the place that calls it. let Err of error, and no else! In the last chapter, a let needed a pattern that always fits. This one does. Rust knows that there can't be an Ok. A comment could say that as well. But here, the compiler checks it.`,(X,at)=>{
  const c=X.code(['async fn consume_until_failure(mut self, state: Arc<AppState>) -> Result<!> {','    while let Some(delivery) = self.consumer.next().await {','        self.handle_delivery(&state, delivery?).await?;','    }','    anyhow::bail!("RabbitMQ consumer was canceled");','}'],{y:226,size:34,file:'boq/src/rabbitmq.rs'});c.hi([1,2,3],at('on and on'),at('So its type'));c.hi(4,at('until something fails'),at('So its type'),'accent');c.mark(0,'Result<!>',at('So its type'),INF);
  const d=X.code(['let Err(error) = consumer.consume_until_failure(Arc::clone(&state)).await;'],{y:690,size:36,a:at('And now look')});d.mark(0,'let Err(error)',at('let Err of error'),INF,'read');X.box(110,850,835,130,{a:at('An Ok can'),name:'Ok(!)',sub:'can’t exist',size:48,ss:38,tone:'accent'});X.box(975,850,835,130,{a:at('This one does'),name:'Err(error)',sub:'always fits',size:48,ss:38,tone:'read'});
});
scene('sized',{set:'pine',sec:S3,head:'How long is a str?'},`
Strings again. A {str|string slice} can be five letters long, or five million. Rust can't know that when it compiles. That's why it's always behind a pointer: a reference, or a box. The pointer has a fixed size, and it carries the length.

Sometimes, this comes back as an error. This function takes two references to a T, and we give it two strings. So T is str. But a generic T always has to have a known size, if you don't say anything else. So this doesn't compile.

The fix looks odd: question mark Sized. Read it as: the size may be unknown. That works, because we only hold references to it.`,(X,at)=>{
  const k=at('Sometimes, this comes');X.box(110,240,520,130,{a:at('can be five letters'),b:k-.1,name:'"Hello"',size:52});X.box(650,240,1160,130,{a:at('or five million'),b:k-.1,name:'"Once upon a time, there was a …"',size:50});X.box(110,440,550,150,{a:at('a reference, or a'),b:k-.1,name:'&str',sub:'address and length',size:58,ss:42,tone:'main'});X.box(690,440,550,150,{a:at('or a box. The'),b:k-.1,name:'Box<str>',sub:'address and length',size:58,ss:42,tone:'main'});
  const c=X.code(['fn is_equal<T: Eq>(t1: &T, t2: &T) -> bool {','    t1 == t2','}','','is_equal("Hello", "world")'],{y:230,size:48,a:k,w:1600});c.hi(4,at('and we give it'),at('So T is str'));c.mark(0,'T: Eq',at('So T is str'),at('The fix looks'));c.sub(0,at('question mark Sized'),'fn is_equal<T: Eq + ?Sized>(t1: &T, t2: &T) -> bool {');c.mark(0,'?Sized',at('Read it as'),INF,'read');X.err(['error[E0277]: the size for values of type `str` cannot be known','at compilation time'],{y:710,size:42,a:at('So this doesn'),b:at('That works, because')});X.verdict(true,'compiles',110,740,{a:at('That works, because')+.1,size:56});
});
scene('fnptr',{set:'pine',sec:S4,head:'Functions are values, too'},`
You can hand a closure to a function. You can hand over a normal function as well. Its type is {fn|F N}, with a small f. do twice calls add one two times with five. Six plus six is twelve.

That's handy with map. You don't need a closure if there's already a function that does the job. Even the name of an enum variant works, because it's a function, too.

And if you want to hand out closures? Each one has its own type. So two of them don't fit into one vector. Put them into a box with dyn, and they do.`,(X,at)=>{
  const m=at('That\'s handy'),k=at('And if you want');const c=X.code(['fn do_twice(f: fn(i32) -> i32, arg: i32) -> i32 {','    f(arg) + f(arg)','}','','do_twice(add_one, 5)'],{y:230,size:48,b:m-.1});c.mark(0,'fn(i32) -> i32',at('Its type is fn'),at('do twice calls'));c.hi(4,at('do twice calls'),INF);X.box(110,690,560,130,{a:at('Six plus six'),b:m-.1,name:'6 + 6 = 12',size:60,tone:'read'});
  const d=X.code(['list_of_numbers.iter().map(|i| i.to_string())','list_of_numbers.iter().map(ToString::to_string)','(0u32..20).map(Status::Value)'],{y:230,size:46,a:m});d.show(1,at('if there\'s already'));d.mark(1,'ToString::to_string',at('if there\'s already')+.4,k);d.show(2,at('Even the name'));d.mark(2,'Status::Value',at('Even the name')+.4,k);
  const e=X.code(['vec![returns_closure(), returns_initialized_closure(123)]'],{y:570,size:44,a:k+.6});X.err(['error[E0308]: expected opaque type, found a different opaque type'],{y:720,size:40,a:at('So two of them'),b:at('Put them into')});X.box(110,720,1200,130,{a:at('Put them into')+.1,name:'Box<dyn Fn(i32) -> i32>',size:56,tone:'read'});X.verdict(true,'one type for both',110,900,{a:at('and they do'),size:52});
});
scene('macro',{set:'cobalt',sec:S5,head:'A macro writes code for you'},`
And now, macros. Everything with an exclamation mark behind its name. A macro writes code for you, before the compiler looks at it. That's why it can do things that a function can't, like taking any number of arguments.

Here's vec, a bit shorter than the real one. It's like a match, but on code. This part says: one expression, call it x. And the star says: as many as you like, with commas between them. Below, there's a star as well. So this line is written once for each of them.

vec with one, two, three turns into this. No magic. Just a lot less typing.`,(X,at)=>{
  const c=X.code(['macro_rules! vec {','    ( $( $x:expr ),* ) => {','        {','            let mut temp_vec = Vec::new();','            $(','                temp_vec.push($x);','            )*','            temp_vec','        }','    };','}'],{y:226,size:36,a:at('Here\'s vec')-.4});c.hi(1,at('It\'s like a match'),at('This part says'));c.mark(1,'$x:expr',at('one expression'),at('Below, there'));c.mark(1,'),*',at('And the star says'),at('Below, there'),'read');c.mark(6,')*',at('Below, there'),at('vec with one'),'read');c.hi(5,at('So this line'),INF);
  X.box(110,240,1700,130,{a:at('Everything with an'),b:at('Here\'s vec')-.5,name:X.up?'println!  vec!  panic!\nassert_eq!  json!':'println!   vec!   panic!   assert_eq!   json!',size:52});const v=at('vec with one');X.code(['vec![1, 2, 3]'],{x:1104,y:226,size:40,w:706,a:v});const d=X.code(['{','    let mut temp_vec = Vec::new();','    temp_vec.push(1);','    temp_vec.push(2);','    temp_vec.push(3);','    temp_vec','}'],{x:1104,y:420,size:31,w:706,a:at('turns into this')-.2});d.hi([2,3,4],at('turns into this')+.4,INF);X.arrow([1450,342],[1450,412],{a:at('turns into this')-.2,tone:'main',vert:true});
});
scene('proc',{set:'cobalt',sec:S5,head:'And some are small programs'},`
The other kind is a small program of its own. It gets your code, reads it, and gives back new code. The book builds one. It's a derive, and it writes this impl for your struct. So every type that asks for it can say its name.

You'll probably never write one of these. But you use them every day. There are three forms. derive, on top of a struct. In boq, it writes all the code that reads JSON. An attribute, like {tokio::main|tokio main}, on top of a function. And one that looks like a call. The book's example is {sql|S Q L}. A macro like that can check your query, while your program compiles.`.replace(/([^{|])JSON/g,'$1{JSON|jason}'),(X,at)=>{
  const k=at('derive, on top'),z=at('The book builds')-.1;X.box(110,260,480,130,{a:at('It gets your code'),b:z,name:'your code',mono:false,size:52});X.box(720,260,480,130,{a:.4,b:z,name:'the macro',sub:'a program',mono:false,size:52,ss:38,tone:'main'});X.box(1330,260,480,130,{a:at('and gives back'),b:z,name:'new code',mono:false,size:52,tone:'read'});X.arrow([600,325],[710,325],{a:at('It gets your code')+.2,b:z,tone:'main'});X.arrow([1210,325],[1320,325],{a:at('and gives back')-.1,b:z,tone:'main'});
  X.code(['#[derive(HelloMacro)]','struct Pancakes;'],{y:240,size:44,a:at('The book builds'),b:k-.1});const g=X.code(['impl HelloMacro for Pancakes {','    fn hello_macro() {','        println!("Hello, Macro! My name is {}!", stringify!(Pancakes));','    }','}'],{y:490,size:36,a:at('and it writes this'),b:k-.1});X.arrow([400,430],[400,484],{a:at('and it writes this')-.1,b:k-.1,tone:'main',vert:true});X.term(['Hello, Macro! My name is Pancakes!'],{y:828,size:42,a:at('can say its name'),b:k-.1});g.hi([0,1,2,3,4],at('and it writes this')+.3,at('So every type'));
  const t=[at('derive, on top'),at('An attribute, like'),at('And one that looks')];X.code(['#[derive(Debug, Deserialize)]','struct MessageUser { … }'],{y:240,size:44,a:t[0]});X.code(['#[tokio::main]','async fn main() -> Result<()> {'],{y:470,size:44,a:t[1]});X.code(['let sql = sql!(SELECT * FROM posts WHERE id=1);'],{y:700,size:40,a:t[2]});[['derive','writes an impl'],['attribute','rewrites the function'],['like a call','any grammar inside']].forEach(([n,s],i)=>X.box(1330,[250,480,690][i],480,130,{a:t[i]+.3,name:n,sub:s,mono:false,size:46,ss:38,tone:['main','sky','read'][i]}));
});
scene('recap',{set:'cobalt',sec:'Chapter 20',head:'What to remember',tail:.8},`
That's chapter twenty. unsafe doesn't turn the checks off. It allows five more things. So keep it small, with a safe function around it.

An alias is only a second name. A newtype is a type of its own.

Never is the type for code that doesn't come back.

And a macro writes code, before the compiler looks at it.`,(X,at)=>{
  X.recap(['unsafe allows five more things. Keep it small, and wrap it.','An alias is only a second name. A newtype is a type of its own.','Never is the type for code that doesn’t come back.','A macro writes code before the compiler looks at it.'],[at('unsafe doesn'),at('An alias is'),at('Never is the'),at('And a macro')]);
});
})();
