(()=>{
chapter({num:3,title:'The basics'});
const S1='3.1  Variables and mutability',S2='3.2  Data types',S3='3.3  Functions',S4='3.4  Comments',S5='3.5  Control flow';
scene('open',{set:'cobalt',tail:.4},`
Chapter three has the things that every language has. Variables, types, functions, if, and loops.

You know most of this already. So we'll go quickly, and slow down wherever Rust does it in its own way.`,(X,at)=>{
  X.title('3','The basics','The Rust Book, Brown University edition');
  [['3.1','Variables','Variables, types'],['3.2','Data types','types, functions'],['3.3','Functions','functions, if'],['3.5','if, and loops','if, and loops']].forEach(([n,s,w],i)=>X.box(110+i*430,800,408,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('immut',{set:'cobalt',sec:S1,head:'A variable that doesn’t vary'},`
Let's begin with a surprise. Here, x is five. Then we say that x is six. And Rust says no. You can't assign twice to an immutable variable.

In Rust, a variable stays as it is. If you want to change it, you have to say so, with mut.

Why is it so strict? Think of reading code. If there's no mut, the value at the end of a function is the same as at the start. You don't have to check. In Python, you'd have to read every line in between.`,(X,at)=>{
  const c=X.code(['let x = 5;','println!("The value of x is: {x}");','x = 6;','println!("The value of x is: {x}");'],{y:236,size:50});c.hi(0,at('Here, x is five'),at('Then we say'));c.hi(2,at('Then we say'),at('In Rust, a variable'),'accent');const m=at('with mut')-.3;c.sub(0,m,'let mut x = 5;');c.mark(0,'mut',m+.35,at('Why is it so'));
  X.err(['error[E0384]: cannot assign twice to immutable variable `x`'],{y:640,size:44,a:at('And Rust says no'),b:m});X.term(['The value of x is: 5','The value of x is: 6'],{y:630,size:46,w:900,a:m+.4,step:.3});
  X.box(1290,250,520,130,{a:at('If there\'s no mut'),name:'let x',sub:'the same until the end',size:50,ss:40,tone:'read'});X.box(1290,410,520,130,{a:at('If there\'s no mut')+1.6,name:'let mut x',sub:'read every line',size:50,ss:40,tone:'main'});
});
scene('const',{set:'cobalt',sec:S1,head:'Constants'},`
Then there are constants. You write const, and you always have to say the type. A constant can never change, so there's no mut for it.

Its value has to be clear before the program runs. The compiler works it out. So you can write sixty, times sixty, times three, and everybody can see that it's three hours.

And a constant can stand outside of any function. A let can't.

This one is from boq. It's twelve hours. That's how long boq keeps the queue of a phone that has gone quiet.`,(X,at)=>{
  const c=X.code(['const THREE_HOURS_IN_SECONDS: u32 = 60 * 60 * 3;','','fn main() {','    // …','}'],{y:236,size:48});c.mark(0,'const',at('You write const'),at('and you always'));c.mark(0,': u32',at('and you always'),at('A constant can never'),'sky');c.mark(0,'60 * 60 * 3',at('The compiler works'),at('And a constant'));c.hi(0,at('And a constant'),at('This one is'),'read');
  X.box(1010,396,490,96,{a:at('The compiler works'),name:'10800',size:50,tone:'main'});X.text('worked out by the compiler',1010,510,{a:at('The compiler works')+.2,size:38,w:490,align:'center'});
  const d=X.code(['const MOBILE_EVENT_QUEUE_TIMEOUT_SECS: u32 = 12 * 60 * 60;'],{y:690,size:46,file:'boq/src/handlers.rs',a:at('This one is')});d.mark(0,'12 * 60 * 60',at('It\'s twelve hours'));X.text('12 hours: then boq forgets a phone that’s gone quiet',110,880,{a:at('That\'s how long'),size:44,tone:'lamp'});
});
scene('shadow',{set:'cobalt',sec:S1,head:'The same name again'},`
You've seen this in the guessing game. You can say let again, with the same name. That's a new variable, and it hides the old one.

So first, x is five. Then there's a new x, and it's six. Then, inside of these braces, there's one more. That one is twelve. But it only lives in there. After the closing brace, you see the six again.`,(X,at)=>{
  const c=X.code(['let x = 5;','let x = x + 1;','','{','    let x = x * 2;','    println!("inside: {x}");','}','','println!("outside: {x}");'],{y:232,size:44});c.hi(0,at('So first, x is'),at('Then there\'s a new'));c.hi(1,at('Then there\'s a new'),at('Then, inside of'));c.hi([3,4,5,6],at('Then, inside of'),at('After the closing'),'read');c.hi(8,at('After the closing'));
  const n=at('Then there\'s a new'),t=at('That one is twelve'),e=at('After the closing');X.box(1030,250,660,110,{a:at('So first, x is'),name:'x = 5',size:50,tone:'second'});X.text('hidden',1705,284,{a:n+.4,size:34,w:130});X.box(1030,385,660,110,{a:n+.2,name:'x = 6',size:50,tone:'main'});X.box(1090,520,600,110,{a:t,b:e+.2,name:'x = 12',size:50,tone:'read'});X.text('gone',1090,545,{a:e+.4,size:46,w:600,align:'center'});
  X.term(['inside: 12','outside: 6'],{x:1030,y:690,size:48,w:660,a:t+.4,step:0}).show(1,at('you see the six'));
});
scene('retype',{set:'cobalt',sec:S1,head:'let again, or mut?'},`
So how is that different from mut? With let, you get a new variable, and it can have a new type. First, spaces is a text. After that, it's a number.

With mut, it's still the same variable. And a variable can't change its type. So this one doesn't compile.`,(X,at)=>{
  const c=X.code(['let spaces = "   ";','let spaces = spaces.len();'],{y:240,size:50,a:at('With let, you')});c.mark(1,'let',at('With let, you')+.4,at('First, spaces'));c.hi(0,at('First, spaces'),at('After that'));c.hi(1,at('After that'),at('With mut, it'),'read');X.box(1130,256,680,80,{a:at('First, spaces'),name:'a text',mono:false,size:44,tone:'main'});X.box(1130,352,680,80,{a:at('After that'),name:'a number: 3',mono:false,size:44,tone:'read'});
  const d=X.code(['let mut spaces = "   ";','spaces = spaces.len();'],{y:560,size:50,a:at('With mut, it')});d.mark(0,'mut',at('With mut, it')+.3,at('So this one'));d.hi(1,at('So this one'),INF,'accent');X.err(['error[E0308]: mismatched types','  expected `&str`, found `usize`'],{y:800,size:44,a:at('So this one')+.3});
});
scene('types',{set:'plum',sec:S2,head:'Every value has a type'},`
In Rust, every value has a type, and the compiler has to know it before the program runs. But you don't have to write it down very often. Most of the time, the compiler can see it from how you use the value.

Sometimes, it can't. Here, parse could make many different things out of this text. So Rust asks you: type annotations needed. You put the type behind the name. And now it knows what to do.`,(X,at)=>{
  const c=X.code(['let guess = "42".parse().expect("Not a number!");'],{y:240,size:50,w:1700,a:at('Here, parse')-.3});c.mark(0,'.parse()',at('Here, parse'),at('You put the type'));c.sub(0,at('You put the type'),'let guess: u32 = "42".parse().expect("Not a number!");');c.mark(0,': u32',at('You put the type')+.4,INF,'read');
  X.code(['let x = 5;          // an i32','let name = "Ada";   // a &str','let list = vec![1]; // a Vec<i32>'],{y:240,size:46,a:at('But you don\'t have'),b:at('Sometimes, it can')});
  ['a u32?','an i64?','a float?','an address?'].forEach((s,i)=>X.box(110+i*430,420,400,110,{a:at('could make many')+i*.25,name:s,mono:false,size:44,tone:'second'}));X.err(['error[E0284]: type annotations needed'],{y:610,size:46,a:at('type annotations needed'),b:at('And now it knows')});X.verdict(true,'Now it’s clear: a u32.',110,630,{a:at('And now it knows'),size:52});
});
scene('ints',{set:'plum',sec:S2,head:'Whole numbers'},`
Let's look at the whole numbers. The letter tells you if they can be negative. {i|I} can, {u|U} can't. And the number tells you how many bits they take.

An {i8|I eight} goes from minus 128 to 127. A {u8|U eight} goes from zero to 255. If you don't say anything, you get an {i32|I thirty-two}. That's good enough for most things.

usize is a special one. It's as big as an address on your computer. You need it for the length of a list, and for the position of an item in it.

And you can put underscores into a number. They only make it easier to read.`,(X,at)=>{
  const L=['i8','i16','i32','i64','i128','isize'],U=['u8','u16','u32','u64','u128','usize'];const up=X.up,P=(i,u)=>up?[u*526,66+i*100]:[450+i*228,240+u*140],[bw,bh]=up?[506,82]:[208,104],draw=()=>{X.text('can be negative',up?0:110,up?0:262,{a:at('i can'),size:42,w:up?506:330,align:up?'center':'left',tone:'main'});X.text('never negative',up?526:110,up?0:402,{a:at('u can'),size:42,w:up?506:330,align:up?'center':'left',tone:'read'});
  L.forEach((s,i)=>X.box(...P(i,0),bw,bh,{a:at('The letter')-.2+i*.06,name:s,size:46,tone:'main'}));U.forEach((s,i)=>X.box(...P(i,1),bw,bh,{a:at('u can')-.2+i*.06,name:s,size:46,tone:'read'}));
  const o=(i,u,a,b)=>{const[x,y]=P(i,u),e=X.add(h('div','',`position:absolute;left:${x-10}px;top:${y-10}px;width:${bw+20}px;height:${bh+26}px;border:7px solid #fff;border-radius:30px`));X.fade(e,a,b,0)};o(0,0,at('An i8'),at('A u8 goes'));o(0,1,at('A u8 goes'),at('If you don\'t say'));o(2,0,at('If you don\'t say'),at('usize is'));o(5,1,at('usize is'),at('And you can put'))};if(up)X.group([0,0,1032,660],at('The letter')-.2,undefined,draw,[110,-120]);else draw();
  X.bar(450,560,560,74,'−128 to 127',{a:at('An i8')+.4,tone:'main',size:42});X.bar(730,650,560,74,'0 to 255',{a:at('A u8 goes')+.4,tone:'read',size:42});X.text('i8',330,572,{a:at('An i8')+.3,size:44,mono:true,w:100});X.text('u8',330,662,{a:at('A u8 goes')+.3,size:44,mono:true,w:100});
  X.text('usize: for lengths,\nand for positions',1350,580,{a:at('You need it'),size:44,w:460,tone:'lamp'});X.code(['98_222   0xff   0b1111_0000   57u8'],{y:800,size:50,a:at('And you can put')}).mark(0,'98_222',at('And you can put')+.3);
});
scene('overflow',{set:'plum',sec:S2,head:'What comes after 255?'},`
A {u8|U eight} ends at 255. So what's 255 plus one?

In a debug build, the program panics. Attempt to add with overflow. That's good. You notice it while you're testing. In a release build, there's no such check. The number starts again at zero, and nobody tells you.

So if it can really happen, say what you want. {checked_add|checked add} gives you an Option. {saturating_add|saturating add} stays at 255. And {wrapping_add|wrapping add} starts again, on purpose.`,(X,at)=>{
  const p=X.heap(['253','254','255'],{x:110,y:250,cw:170,ch:100,size:52,a:.5,step:.15,tone:'second'});X.arrow([660,300],[790,300],{a:at('So what\'s 255'),d:.4});X.box(810,250,170,100,{a:at('So what\'s 255')+.3,b:at('The number starts'),name:'?',size:56,tone:'main'});X.box(810,250,170,100,{a:at('The number starts'),name:'0',size:56,tone:'accent'});
  X.box(110,430,820,150,{a:at('In a debug build'),name:'debug: it panics',sub:'attempt to add with overflow',mono:false,size:46,ss:40,tone:'read'});X.box(990,430,820,150,{a:at('In a release build'),name:'release: 0',sub:'and nobody tells you',mono:false,size:46,ss:40,tone:'accent'});
  const c=X.code(['255u8.checked_add(1)      // None','255u8.saturating_add(1)   // 255','255u8.wrapping_add(1)     // 0'],{y:660,size:46,a:at('checked_add')-.4});c.show(0,at('checked_add'));c.show(1,at('saturating_add'));c.show(2,at('wrapping_add'));
});
scene('math',{set:'plum',sec:S2,head:'Dividing, and mixing'},`
Two more things about numbers. If you divide a whole number by a whole number, you get a whole number. Seven divided by two is three. With a minus sign, it goes towards zero, so that's minus three. In Python, two slashes would give you minus four. If you want three point five, you need numbers with a point. They're called {f64|F sixty-four}.

And Rust doesn't mix types. One plus two point five doesn't compile. You have to turn the one into an {f64|F sixty-four} first.`,(X,at)=>{
  const c=X.code(['7 / 2          // 3','-7 / 2         // -3','7.0 / 2.0      // 3.5'],{y:236,size:52});c.show(0,at('Seven divided'));c.show(1,at('With a minus'));c.show(2,at('If you want three'));c.hi(0,at('Seven divided'),at('With a minus'));c.hi(1,at('With a minus'),at('If you want three'));c.hi(2,at('If you want three'),at('And Rust doesn\'t'),'read');
  X.box(1010,250,800,110,{a:at('In Python, two'),b:at('And Rust doesn\'t'),name:'Python: -7 // 2 is -4',size:42,tone:'sky'});X.box(1010,390,800,90,{a:at('They\'re called'),name:'f64: a number with a point',size:42,tone:'read'});
  const d=X.code(['1 + 2.5'],{y:560,size:52,w:650,a:at('One plus two')});d.sub(0,at('You have to turn'),'f64::from(1) + 2.5');X.err(['error[E0277]: cannot add a float to an integer'],{y:720,size:46,a:at('One plus two')+.6,b:at('You have to turn')});X.box(110,720,650,100,{a:at('You have to turn')+.4,name:'3.5',size:52,tone:'read'});
});
scene('char',{set:'plum',sec:S2,head:'true, false, and one character'},`
A bool is true or false. That's all.

And a char is one single character. You write it in single quotes. It takes four bytes, so it can be a letter, a Chinese character, or an emoji.

Careful with the quotes. With double quotes, it's a text, even if there's just one letter in it. Python and JavaScript don't care which ones you use. Rust does.`,(X,at)=>{
  const c=X.code(['let done: bool = true;','','let letter: char = \'z\';','let chinese: char = \'中\';','let cat: char = \'😻\';','','let text: &str = "z";'],{y:236,size:48});c.show(0,.4);c.show(2,at('And a char is'));c.show(3,at('a Chinese char'));c.show(4,at('or an emoji'));c.show(6,at('With double quotes'));c.mark(2,'\'z\'',at('You write it in'),at('Careful'));c.hi(6,at('With double quotes'),INF,'accent');
  X.box(1010,390,800,120,{a:at('It takes four'),name:'char: always 4 bytes',mono:false,size:46,tone:'read'});X.box(1010,640,800,120,{a:at('With double quotes')+.4,name:'"z" is a text',mono:false,size:46,tone:'accent'});
});
scene('tuple',{set:'plum',sec:S2,head:'A few values side by side'},`
Now the types that hold more than one value. A tuple is a fixed group of values, and they can have different types.

There are two ways to get them out. You take it apart with a let, and give each part a name. Or you write a dot and a number, and you start counting at zero.

There's also a tuple with nothing in it. It's called unit, and it means: there's nothing to give back. Keep that one in mind. We'll meet it again in a minute.`,(X,at)=>{
  const c=X.code(['let tup: (i32, f64, u8) = (500, 6.4, 1);','','let (x, y, z) = tup;','let first = tup.0;','','let nothing = ();'],{y:236,size:44});c.show(2,at('You take it apart'));c.show(3,at('Or you write a dot'));c.show(5,at('There\'s also a'));c.hi(2,at('You take it apart'),at('Or you write a dot'));c.mark(3,'.0',at('Or you write a dot'),at('There\'s also a'),'read');c.mark(5,'()',at('It\'s called unit'),INF,'accent');
  const p=X.heap(['500','6.4','1'],{x:1290,y:300,cw:160,ch:110,size:50,a:at('A tuple is a fixed'),step:.2,tone:'main'});['x','y','z'].forEach((s,i)=>X.text(s,1290+i*168,430,{a:at('and give each')+i*.2,b:at('Or you write a dot'),size:50,mono:true,w:160,align:'center'}));['.0','.1','.2'].forEach((s,i)=>X.text(s,1290+i*168,430,{a:at('and you start')+i*.2,size:50,mono:true,w:160,align:'center',tone:'read'}));
  X.box(110,790,900,120,{a:at('and it means'),name:'(): nothing to give back',size:48,tone:'accent'});
});
scene('array',{set:'plum',sec:S2,head:'A row of the same thing'},`
In an array, everything has the same type, and there's a fixed number of items. That number is part of the type. Here, it's five times an {i32|I thirty-two}.

There's a short way to write one. Three, semicolon, five. That's not a three and a five. It's five threes.

An array lives on the stack, and it can't grow. For a list that grows, there's Vec. Most of the time, that's the one you want. An array is good for things that never change, like the names of the months.`,(X,at)=>{
  const c=X.code(['let a: [i32; 5] = [1, 2, 3, 4, 5];','let b = [3; 5];'],{y:236,size:50});c.show(1,at('There\'s a short'));c.mark(0,'[i32; 5]',at('That number is'),at('There\'s a short'));c.mark(1,'[3; 5]',at('Three, semicolon'),at('An array lives'));
  X.text('a',110,496,{a:.7,size:46,mono:true,w:60});X.heap(['1','2','3','4','5'],{x:190,y:480,cw:110,ch:90,size:48,a:.7,step:.1,tone:'main'});X.text('b',110,626,{a:at('It\'s five threes'),size:46,mono:true,w:60});X.heap(['3','3','3','3','3'],{x:190,y:610,cw:110,ch:90,size:48,a:at('It\'s five threes'),step:.12,tone:'read'});
  X.box(1010,470,800,120,{a:at('An array lives'),name:'array: on the stack, fixed',mono:false,size:46,tone:'main'});X.box(1010,615,800,120,{a:at('For a list that'),name:'Vec: on the heap, can grow',mono:false,size:46,tone:'sky'});X.code(['let months = ["January", "February", … ];'],{y:800,size:46,a:at('like the names')});
});
scene('bounds',{set:'plum',sec:S2,head:'Too far'},`
Your turn. This array has five items. The program asks for a position, and somebody types ten. What happens? [5]

It compiles, because nobody knows yet what will be typed. But when it runs, Rust looks at the position first. It's too big, so the program panics. It never reads what's behind the array.

In C, it would. You'd get some number that has nothing to do with your list. That's one of the oldest security holes there is. In safe Rust, it can't happen.`,(X,at)=>{
  const a=at('It compiles, because');const c=X.code(['let a = [1, 2, 3, 4, 5];','','let index: usize = // … somebody types 10','','println!("{}", a[index]);'],{y:236,size:46});c.hi(2,at('and somebody'),a);c.mark(4,'a[index]',at('What happens?'),at('But when it runs'));X.think(at('What happens?'),a-.2,955);X.verdict(true,'It compiles.',1330,250,{a,size:46});
  X.err(['index out of bounds: the len is 5 but the index is 10'],{y:662,size:44,a:at('so the program panics')});const p=X.heap(['1','2','3','4','5'],{x:110,y:816,cw:100,ch:84,size:46,a:at('But when it runs'),tone:'main'});X.heap(['?','?','?','?','?','?'],{x:660,y:816,cw:100,ch:84,size:46,a:at('It never reads'),tone:'accent'});X.text('not yours',1330,832,{a:at('It never reads')+.4,size:46,w:480,tone:'accent'});
});
scene('fn',{set:'clay',sec:S3,head:'Functions say what they take'},`
A function starts with {fn|F N}. Its name is in small letters, with underscores between the words.

For each parameter, you have to say the type. You can't leave that out. But you get something for it. The compiler can work out nearly everything else by itself, and it can explain your mistakes much better.

And the order in the file doesn't matter. Here, main calls a function that only comes further down.`,(X,at)=>{
  const c=X.code(`
fn main() {
    print_labeled_measurement(5, 'h');
}

fn print_labeled_measurement(value: i32, unit_label: char) {
    println!("The measurement is: {value}{unit_label}");
}`,{y:236,size:44});c.mark(4,'fn',at('A function starts'),at('Its name is'));c.mark(4,'print_labeled_measurement',at('Its name is'),at('For each param'));c.mark(4,'value: i32',at('For each param'),at('And the order'),'read');c.mark(4,'unit_label: char',at('For each param')+.3,at('And the order'),'read');c.hi(1,at('Here, main calls'),INF);c.hi(4,at('that only comes'),INF,'sky');
  X.term(['The measurement is: 5h'],{y:776,size:46,w:900,a:at('Here, main calls'),step:.1});X.code(['fn f(x) {'],{y:830,size:40,w:300,a:at('You can\'t leave'),b:at('And the order')});X.err(['expected one of `:`, `@`, or `|`, found `)`'],{x:450,y:822,size:40,a:at('You can\'t leave')+.4,b:at('And the order')});
});
scene('expr',{set:'clay',sec:S3,head:'Some lines have a value'},`
Now for something that's really different. In Rust, there are statements, and there are expressions. A statement does something. An expression has a value.

{let y = 6|Let y equals six} is a statement. It doesn't have a value itself. So you can't put it into another let. But five plus six has a value. So has a call to a function.

And even a block in braces has one. Its value is the last line, as long as there's no semicolon after it. So here, y is four.`,(X,at)=>{
  X.box(110,236,820,130,{a:at('A statement does'),name:'a statement',sub:'does something',mono:false,size:46,ss:40,tone:'second'});X.box(990,236,820,130,{a:at('An expression has'),name:'an expression',sub:'has a value',mono:false,size:46,ss:40,tone:'read'});
  X.code(['let y = 6;'],{x:110,y:410,w:820,size:46,a:at('let y = 6')});X.code(['5 + 6      five()'],{x:990,y:410,w:820,size:46,a:at('But five plus')}).show(0,at('But five plus'));
  X.err(['let x = (let y = 6);','error: expected expression, found `let` statement'],{x:110,y:558,size:36,w:1180,a:at('So you can\'t put'),b:at('And even a block')});
  const c=X.code(['let y = {','    let x = 3;','    x + 1','};'],{y:568,size:52,w:820,a:at('And even a block')});c.hi(2,at('Its value is the'),INF,'read');X.arrow([560,c.ly(2)],[985,c.ly(2)],{a:at('So here, y is'),tone:'read',d:.4});X.box(1000,c.ly(2)-60,360,120,{a:at('So here, y is')+.3,name:'y = 4',size:54,tone:'read'});X.text('no semicolon',1400,c.ly(2)-28,{a:at('as long as'),size:44,w:420,tone:'main'});
});
scene('ret',{set:'clay',sec:S3,head:'The last line is the answer'},`
And that's how a function gives something back. The type comes after the arrow. And the last line is the value. There's no semicolon, and no return.

Rust has a return, too. It's for leaving early. But at the end of a function, you just write the value.`,(X,at)=>{
  const c=X.code(['fn plus_one(x: i32) -> i32 {','    x + 1','}'],{y:236,size:54});c.mark(0,'-> i32',at('The type comes'),at('And the last line'));c.hi(1,at('And the last line'),at('Rust has a return'),'read');X.box(1190,318,520,110,{a:at('And the last line'),name:'plus_one(5) is 6',size:42,tone:'read'});
  const d=X.code(['fn half(x: i32) -> Option<i32> {','    if x % 2 != 0 {','        return None;','    }','    Some(x / 2)','}'],{y:560,size:42,a:at('Rust has a return')});d.mark(2,'return',at('It\'s for leaving'),at('But at the end'));d.hi(4,at('But at the end'),INF,'read');
});
scene('semi',{set:'clay',sec:S3,head:'One semicolon too many'},`
Your turn. Somebody adds a semicolon, out of habit. What happens now? [4]

It doesn't compile. With the semicolon, this line has no value any more. So the function gives back nothing. That's unit, the empty pair of brackets from before. But it promised an {i32|I thirty-two}.

You'll see this message a lot: expected {i32|I thirty-two}, found unit. Now you know where to look. And Rust even points at the semicolon for you.`,(X,at)=>{
  const a=at('It doesn\'t compile');const c=X.code(['fn plus_one(x: i32) -> i32 {','    x + 1;','}'],{y:240,size:60});c.mark(1,';',at('Somebody adds'),INF,'accent');c.mark(0,'-> i32',at('But it promised'),INF);X.think(at('What happens now'),a-.2,955);
  X.box(1290,340,520,110,{a:at('So the function'),name:'gives back ()',size:44,tone:'accent'});X.err(['error[E0308]: mismatched types','  expected `i32`, found `()`','  help: remove this semicolon to return this value'],{y:600,size:46,a:a+.3});
});
scene('comment',{set:'clay',sec:S4,head:'Notes for people'},`
Comments are quick. After two slashes, the rest of the line is only for people. Usually, a comment stands above the line that it's about.

This one is from boq. It tells you something that you can't see in the code. The same numbers are also in a Python file. If you change one, you have to change the other.

With three slashes, a comment becomes documentation. That's for chapter fourteen.`,(X,at)=>{
  const c=X.code(['// I\'m feeling lucky today','let lucky_number = 7;'],{y:236,size:48});c.hi(0,at('After two slashes'),at('This one is'));
  const d=X.code(['// Keep these in sync with zerver/tornado/event_queue.py.','const DEFAULT_EVENT_QUEUE_TIMEOUT_SECS: u32 = 60 * 10;','const MOBILE_EVENT_QUEUE_TIMEOUT_SECS: u32 = 12 * 60 * 60;'],{y:462,size:44,file:'boq/src/handlers.rs',a:at('This one is')});d.hi(0,at('It tells you'),INF);
  X.code(['/// Adds one to the number given.'],{y:790,size:48,a:at('With three slashes')}).mark(0,'///',at('With three slashes')+.3,INF,'read');
});
scene('if',{set:'pine',sec:S5,head:'if wants a bool'},`
An if looks almost like in other languages, just without the round brackets. But the condition has to be a bool. In Python or JavaScript, a number can count as true. In Rust, you write down what you mean. Is the number not zero?

And with else if, the first one that's true wins. Six can be divided by three, and also by two. But you only see the three.`,(X,at)=>{
  const w=at('And with else if');const c=X.code(['let number = 3;','if number {','    println!("something");','}'],{y:236,size:46,b:w-.1});c.mark(1,'number',at('But the condition'),at('In Rust, you write'),'accent');c.sub(1,at('In Rust, you write'),'if number != 0 {');c.mark(1,'number != 0',at('In Rust, you write')+.4,w-.2,'read');X.err(['error[E0308]: mismatched types','  expected `bool`, found integer'],{y:590,size:44,a:at('But the condition')+.8,b:at('In Rust, you write')});X.verdict(true,'That’s a bool.',110,610,{a:at('Is the number not'),b:w-.1,size:50});X.box(1090,250,720,130,{a:at('In Python or'),b:w-.1,name:'if 3:',sub:'works in Python, not in Rust',size:46,ss:40,tone:'sky'});
  const d=X.code(['let number = 6;','','if number % 4 == 0 {','    println!("divisible by 4");','} else if number % 3 == 0 {','    println!("divisible by 3");','} else if number % 2 == 0 {','    println!("divisible by 2");','}'],{y:232,size:42,a:w+.15});d.hi([4,5],at('the first one')+.2,INF,'read');d.only([0,1,2,3,4,5,8],at('But you only'));X.term(['divisible by 3'],{x:1010,y:420,size:46,w:800,a:at('But you only'),step:.1});
});
scene('ifval',{set:'pine',sec:S5,head:'An if has a value, too'},`
An if is an expression. So you can put it on the right side of a let.

Both sides need the same type. A number here, and a text there: that's not possible, because Rust has to know the type before the program runs.

boq does this, too. If somebody wants the medium picture, there's an extra word in the file name. If not, there's nothing. You could write that with mut and an if. But this way, it's one line, and nothing has to change.`,(X,at)=>{
  const c=X.code(['let number = if condition { 5 } else { 6 };'],{y:240,size:50});c.mark(0,'if condition { 5 } else { 6 }',at('So you can put'),at('Both sides need'));c.mark(0,'5',at('Both sides need'),at('A number here'),'read');c.mark(0,'6',at('Both sides need')+.2,at('A number here'),'read');
  const w=at('boq does this');X.code(['let number = if condition { 5 } else { "six" };'],{y:390,size:50,a:at('A number here'),b:w}).mark(0,'5',at('A number here')+.3,w-.2,'read').mark(0,'"six"',at('and a text there'),w-.2,'accent');X.err(['error[E0308]: `if` and `else` have incompatible types'],{y:540,size:46,a:at('that\'s not possible'),b:w});
  const d=X.code(['let medium_suffix = if medium { "-medium" } else { "" };','format!("/user_avatars/{hash_key}{medium_suffix}.png")'],{y:420,size:46,file:'boq/src/upload.rs',a:w});d.mark(0,'"-medium"',at('there\'s an extra'),at('You could write'),'read');d.mark(0,'""',at('If not, there'),at('You could write'),'read');X.term(['/user_avatars/2/a3f-medium.png','/user_avatars/2/a3f.png'],{y:710,size:44,a:at('there\'s an extra'),step:0,file:'The two names'}).show(1,at('If not, there'));
});
scene('loop',{set:'pine',sec:S5,head:'loop, until you say break'},`
There are three kinds of loops. The first one is just called loop. It goes on forever, unless you stop it. break ends it. continue goes straight to the next round.

And break can hand something out. This loop counts to ten, and then it gives you twice that. So result is twenty.

That's handy for things that may fail at first. When boq can't reach RabbitMQ, it waits for two seconds, and tries again, until it works.`,(X,at)=>{
  const c=X.code(`
let mut counter = 0;

let result = loop {
    counter += 1;

    if counter == 10 {
        break counter * 2;
    }
};`,{y:230,size:40});c.hi([2,8],at('It goes on forever'),at('break ends it'));c.mark(6,'break',at('break ends it'),at('continue goes'));c.mark(6,'counter * 2',at('And break can'),at('That\'s handy'),'read');
  X.box(1010,250,800,100,{a:at('break ends it'),name:'break: stop',size:46,tone:'main'});X.box(1010,374,800,100,{a:at('continue goes'),name:'continue: next round',size:46,tone:'sky'});X.box(1010,520,800,120,{a:at('So result is'),name:'result = 20',size:52,tone:'read'});
  X.box(110,850,470,104,{a:at('When boq can\'t'),name:'connect',size:46,tone:'sky'});X.arrow([595,902],[725,902],{a:at('it waits for'),d:.3});X.box(740,850,470,104,{a:at('it waits for')+.2,name:'wait 2 seconds',mono:false,size:46});X.arrow([1225,902],[1355,902],{a:at('and tries again'),d:.3});X.box(1370,850,440,104,{a:at('and tries again')+.2,name:'connect again',mono:false,size:46,tone:'sky'});
});
scene('label',{set:'pine',sec:S5,head:'Which loop do you mean?'},`
What if there's a loop inside of a loop? Then break only ends the inner one.

If you mean the outer one, give it a name. The name starts with a single quote. And then you can say: break, counting up. Now both loops are over.`,(X,at)=>{
  const c=X.code(`
let mut count = 0;
'counting_up: loop {
    let mut remaining = 10;
    loop {
        if remaining == 9 {
            break;
        }
        if count == 2 {
            break 'counting_up;
        }
        remaining -= 1;
    }
    count += 1;
}`,{y:228,size:34});c.hi([3,4,5,6,7,8,9,10,11],at('What if there'),at('Then break only'),'sky');c.hi(5,at('Then break only'),at('If you mean the'),'main');c.mark(1,'\'counting_up',at('give it a name'),INF,'read');c.hi(8,at('And then you can'),INF,'read');
  X.box(1010,470,800,120,{a:at('Then break only'),name:'break',sub:'ends the inner loop',size:48,ss:42,tone:'main'});X.box(1010,630,800,120,{a:at('And then you can'),name:'break \'counting_up',sub:'ends both',size:48,ss:42,tone:'read'});
});
scene('for',{set:'pine',sec:S5,head:'for is the one you’ll use most'},`
The second one is while. It runs as long as something is true. You could go through an array with it, and count the position yourself. But then it's you who has to get it right. If the array gets shorter, and you forget to change this five, it panics.

The third one is for. It just takes one item after the other. You can't go too far, and you can't miss one. That's why you'll see it most.

And if you need numbers, there are ranges. {1..4|One, dot dot, four} is one, two, three. The four isn't in there. And rev turns it around.`,(X,at)=>{
  const f=at('The third one'),g=at('And if you need');const c=X.code(['let a = [10, 20, 30, 40, 50];','let mut index = 0;','','while index < 5 {','    println!("{}", a[index]);','    index += 1;','}'],{y:232,size:42,b:g-.15});c.mark(3,'index < 5',at('It runs as long'),at('and count the'));c.hi(5,at('and count the'),at('But then it\'s'));c.mark(3,'5',at('and you forget'),f,'accent');
  const d=X.code(['for element in a {','    println!("{element}");','}'],{x:1000,y:232,size:42,w:810,a:f,b:X.up?g-.2:undefined});d.mark(0,'for',f+.2,at('It just takes'));d.hi(0,at('It just takes'),g,'read');X.heap(['10','20','30','40','50'],{x:1000,y:490,cw:130,ch:84,size:44,a:at('It just takes'),b:X.up?g-.2:undefined,step:.22,tone:'read'});
  X.err(['index out of bounds'],{x:560,y:540,size:38,a:at('it panics'),b:f});
  const r=X.code(['for number in (1..4).rev() {','    println!("{number}!");','}','println!("LIFTOFF!!!");'],{y:232,size:44,a:g});r.mark(0,'1..4',at('1..4'),at('And rev turns'));r.mark(0,'.rev()',at('And rev turns'),INF,'read');X.text('1  2  3',110,600,{a:at('is one, two'),b:at('And rev turns'),size:60,mono:true,bold:500,w:862,align:'center'});X.text('4 is not in there',110,700,{a:at('The four isn'),b:at('And rev turns'),size:46,w:862,align:'center',tone:'accent'});X.term(['3!','2!','1!','LIFTOFF!!!'],{x:1000,y:640,size:44,w:810,a:at('And rev turns')+.3,step:.3});
});
scene('recap',{set:'pine',sec:'Chapter 3',head:'What to remember',tail:.8},`
That's chapter three. A variable stays as it is, unless you say mut.

Every value has one type, and Rust doesn't mix them for you.

A last line without a semicolon is a value. With a semicolon, it's gone.

An if and a loop can have a value, too.

And for is the loop that you'll use most. Next comes ownership, and that's where Rust gets really interesting.`,(X,at)=>{
  X.recap(['A variable stays as it is, unless you say mut.','Every value has one type, and Rust doesn’t mix them for you.','A last line without a semicolon is a value.','An if and a loop can have a value, too.','for is the loop that you’ll use most.'],[at('A variable stays'),at('Every value has'),at('A last line'),at('An if and a'),at('And for is')]);
});
})();
