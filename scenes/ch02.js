(()=>{
chapter({num:2,title:'A guessing game'});
const S1='2  Processing a guess',S2='2  Generating a secret number',S3='2  Comparing the guess to the secret number',S4='2  Allowing multiple guesses with looping';
scene('open',{set:'cobalt',tail:.4},`
Chapter two is a small project. You write a game. The computer picks a number from one to a hundred, and you have to find it. After each guess, it tells you if you were too low, or too high.

You'll see a lot of new things at once. Don't worry if some of it stays a bit foggy. Every part gets its own chapter later. This time, it's enough to see how the parts work together.`,(X,at)=>{
  X.title('2','A guessing game','The Rust Book, Brown University edition');
  [['Ask for a guess','You write a game'],['Pick a number','The computer picks'],['Compare them','After each guess'],['Do it again','You\'ll see a lot']].forEach(([s,w],i)=>X.box(110+i*430,800,408,120,{a:at(w),name:s,mono:false,size:42}));
});
scene('first',{set:'cobalt',sec:S1,head:'Step one: ask, read, and print'},`
Here's step one. It asks for a number, it reads what you type, and it prints it. There's a lot in these few lines, so we'll take them one at a time.

The first line is a use. Reading from the keyboard belongs to a part of the standard library that's called {std::io|S T D I O}. Not every program needs that, so you have to ask for it.

Some things are always there, like String, and Option. That little set is called the prelude.`,(X,at)=>{
  const c=X.code(`
use std::io;

fn main() {
    println!("Guess the number!");
    println!("Please input your guess.");

    let mut guess = String::new();
    io::stdin()
        .read_line(&mut guess)
        .expect("Failed to read line");
    println!("You guessed: {guess}");
}`,{y:232,size:36,file:'src/main.rs'});c.hi([3,4],at('It asks for'),at('it reads what'));c.hi([6,7,8,9],at('it reads what'),at('and it prints it'));c.hi(10,at('and it prints it'),at('There\'s a lot'),'read');c.hi(0,at('The first line'),INF);
  X.box(1100,290,710,130,{a:at('std::io'),name:'std::io',sub:'keyboard and screen: ask for it',size:48,ss:40,tone:'main'});X.box(1100,470,710,190,{a:at('Some things are'),name:'the prelude: always there',sub:['String, Vec, Option, Result,','Some, None, Ok, Err, …'],mono:false,size:46,ss:40,tone:'read'});
});
scene('var',{set:'cobalt',sec:S1,head:'let makes a variable'},`
Now this line. The word let makes a variable. In Rust, a variable doesn't change, unless you ask for it. Here, we do ask, because we want to put some text into it. So we write mut.

On the right, {String::new|String new} makes a text that's still empty. The two colons mean that this new belongs to the type String. In Python, you'd call that a class method.`,(X,at)=>{
  const c=X.code(['let mut guess = String::new();'],{y:240,size:60});c.mark(0,'let',at('The word let'),at('In Rust, a var'));c.mark(0,'mut',at('So we write mut'),at('On the right'));c.mark(0,'String::new()',at('String::new'),at('The two colons'),'read');c.mark(0,'::',at('The two colons'),INF,'accent');
  const d=X.code(['let apples = 5;','let mut bananas = 5;'],{y:440,size:50,a:at('In Rust, a var')});d.hi(0,at('In Rust, a var'),at('Here, we do'),'sky');d.hi(1,at('Here, we do'),at('On the right'));X.text('stays 5',900,466,{a:at('a variable doesn\'t'),size:48,w:500,tone:'sky'});X.text('may change',900,540,{a:at('Here, we do'),size:48,w:500,tone:'main'});
  const f=X.frame('main',['guess'],{x:110,y:700,w:560,vw:250,rh:92,size:42,a:at('makes a text')});f.val(0,'""',at('that\'s still empty'),{size:44});
  X.box(760,712,1050,130,{a:at('this new belongs'),name:'String :: new',sub:'the type, and a function that belongs to it',size:50,ss:40,tone:'read'});
});
scene('line',{set:'cobalt',sec:S1,head:'Read a line into it'},`
{read_line|Read line} waits until you press enter. Then it adds what you typed to the end of our text. So you don't get the text back. You hand over a place to put it.

And that's what the ampersand is for. It makes a reference. {read_line|Read line} may use our variable, but the variable is still ours.

A reference can't change anything either, unless you say so. That's why it says {&mut|ampersand mut}. Chapter four is all about this.`,(X,at)=>{
  const c=X.code(['io::stdin()','    .read_line(&mut guess)'],{y:236,size:56});c.mark(1,'read_line',at('read_line waits'),at('So you don\'t'));c.mark(1,'&',at('And that\'s what'),at('A reference can\'t'));c.mark(1,'&mut',at('That\'s why it'));
  const f=X.frame('main',['guess'],{x:1010,y:560,w:640,vw:320,rh:96,size:44,a:at('to the end of our')-1.2});const k=f.val(0,'""',at('to the end of our')-1.1,{to:at('to the end of our')+.5,size:44});
  X.cell('50\\n',200,80,[[at('waits until'),{x:110,y:480}],[at('Then it adds')+.3,{x:1360,y:616,lift:60},1],[at('to the end of our')+.5,{o:0},.2]],{size:44,tone:'main'});f.val(0,'"50\\n"',at('to the end of our')+.5,{size:44,tone:'main'});X.text('you type 50,\nand press enter',110,585,{a:at('waits until')+.2,size:42,w:480,tone:'lamp'});
  const g=X.frame('read_line',['buf'],{x:110,y:740,w:560,vw:150,rh:96,size:44,a:at('It makes a reference')-.4});g.ptr(0,[995,664],{a:at('It makes a reference'),tone:'main'});X.text('the variable is still ours',1010,790,{a:at('but the variable is'),size:44,w:800,tone:'read'});
});
scene('result',{set:'cobalt',sec:S1,head:'It could go wrong'},`
Reading can go wrong. So {read_line|read line} gives you a Result. It's either Ok, or it's an error, with the reason in it.

expect is the quick way to deal with that. If it's Ok, you just go on. If it's an error, the program stops, and shows this message.

And if you leave out expect? Then it still compiles. But Rust warns you that nobody looks at this Result. It wants you to think about what can go wrong.`,(X,at)=>{
  const c=X.code(['io::stdin()','    .read_line(&mut guess)','    .expect("Failed to read line");'],{y:236,size:46});c.mark(2,'expect',at('expect is the'),at('And if you leave'));c.mark(2,'"Failed to read line"',at('and shows this'),at('And if you leave'),'accent');c.only([0,1],at('And if you leave'));
  X.box(1200,236,610,122,{a:at('It\'s either Ok'),name:'Ok',sub:'it worked',size:46,ss:38,tone:'read'});X.box(1200,374,610,122,{a:at('or it\'s an error'),name:'Err',sub:'the reason',size:46,ss:38,tone:'accent'});
  X.box(110,560,820,110,{a:at('If it\'s Ok, you'),name:'Ok: go on',mono:false,size:46,tone:'read'});X.box(990,560,820,110,{a:at('If it\'s an error, the'),name:'Err: stop, and say why',mono:false,size:46,tone:'accent'});
  X.code(['warning: unused `Result` that must be used'],{y:740,size:44,a:at('But Rust warns')}).hi(0,at('But Rust warns'));X.verdict(true,'It still compiles.',110,870,{a:at('Then it still'),size:46});
});
scene('print',{set:'cobalt',sec:S1,head:'Print a value'},`
And how do you print a value? You put its name into braces, right inside of the text.

If it's more than just a name, leave the braces empty, and write it behind the text. So here, the first braces take x. And the second ones take y plus two.`,(X,at)=>{
  const c=X.code(['let x = 5;','let y = 10;','println!("x = {x} and y + 2 = {}", y + 2);'],{y:240,size:58});c.mark(2,'{x}',at('You put its name'),at('If it\'s more'));c.mark(2,'{}',at('leave the braces'),at('So here'));c.mark(2,', y + 2',at('and write it'),at('So here'));c.mark(2,'{x}',at('the first braces'),INF,'read');c.mark(2,'{}',at('And the second'),INF,'main');
  X.term(['x = 5 and y + 2 = 12'],{y:640,size:58,a:at('So here'),step:.1});
});
scene('crate',{set:'plum',sec:S2,head:'Somebody has already written it'},`
Now the computer needs a number. The standard library can't make random ones. But somebody has written a crate that can. It's called rand.

You add one line to {Cargo.toml|Cargo dot toml}. The next time you build, Cargo gets it for you, together with everything that rand itself needs. So one line can bring a whole list of packages. Here, it's fourteen.`,(X,at)=>{
  const c=X.code(['[dependencies]','rand = "0.8.5"'],{y:232,size:48,file:'Cargo.toml',a:.4});c.show(1,at('You add one line'));c.hi(1,at('You add one line'),at('The next time'));
  X.box(900,270,910,140,{a:at('It\'s called rand'),name:'rand',sub:'a crate for random numbers',size:54,ss:42,tone:'read'});
  const t=X.term(['$ cargo build','    Updating crates.io index','     Locking 14 packages to highest Rust 1.100.1 …','      Adding rand v0.8.8 (available: v0.10.5)','   Compiling rand_core v0.6.4','   Compiling rand v0.8.8','   Compiling guessing_game v0.1.0 (…)'],{y:516,size:36,w:1300,a:at('The next time'),step:.4});t.hi(2,at('Here, it\'s four'));X.text('14',1490,600,{a:at('Here, it\'s four'),size:150,w:320,bold:700,tone:'main',align:'center'});X.text('packages',1490,790,{a:at('Here, it\'s four')+.2,size:46,w:320,align:'center'});
});
scene('lock',{set:'plum',sec:S2,head:'What you ask for, and what you get'},`
Look at the numbers. We asked for {0.8.5|zero point eight point five}. We got {0.8.8|zero point eight point eight}. That's not a mistake. The number means: this one, or a newer one that still fits.

{0.10|Zero point ten} is out there, too. But that's a bigger step. Some names have changed, and the code from the book wouldn't compile. So here, stay with the old one.

Cargo writes down what it picked, in {Cargo.lock|Cargo dot lock}. From now on, everybody who builds this gets the same versions. Only cargo update changes that. So put this file into Git, together with your code.`,(X,at)=>{
  X.box(110,236,540,196,{a:at('We asked for'),name:'0.8.5',sub:['Cargo.toml:','what you ask for'],size:58,ss:38,tone:'main'});X.arrow([670,335],[715,335],{a:at('We got')-.1,d:.25});X.box(735,236,540,196,{a:at('We got'),name:'0.8.8',sub:['Cargo.lock:','what you get'],size:58,ss:38,tone:'read'});X.box(1350,236,460,196,{a:at('0.10'),name:'0.10.5',sub:'a bigger step',size:58,ss:40,tone:'accent'});
  X.text('0.8.5 or newer, but below 0.9',110,470,{a:at('The number means'),b:at('0.10'),size:52,w:1500});
  X.term(['error[E0425]: cannot find function `thread_rng` in crate `rand`'],{step:0,y:480,size:40,file:'the book’s code, with rand 0.10',a:at('Some names have'),b:at('Cargo writes')});
  X.code(['[[package]]','name = "rand"','version = "0.8.8"'],{y:480,size:44,file:'Cargo.lock',a:at('Cargo writes'),w:760}).hi(2,at('gets the same'),INF,'read');X.term(['$ cargo update'],{x:940,y:480,size:44,w:870,a:at('Only cargo update'),step:0});X.verdict(true,'Goes into Git, with your code.',940,700,{a:at('So put this file'),size:46});
});
scene('secret',{set:'plum',sec:S2,head:'Pick a number'},`
So here's our number. {thread_rng|Thread R N G} is something that makes random numbers. And {gen_range|gen range} picks one of them. From one to a hundred. And because of the equals sign, the hundred can come up, too.

But what's the first line for? We never use the word Rng again. It's a trait, and it's what brings us {gen_range|gen range}. Without it, Rust says that there's no such method. And then it tells you which line to add.

How would you know all this? {cargo doc|Cargo doc}, open, builds the documentation for every crate that you use, and shows it in your browser.`,(X,at)=>{
  const c=X.code(['use rand::Rng;','','let secret_number = rand::thread_rng().gen_range(1..=100);'],{y:236,size:44});c.mark(2,'rand::thread_rng()',at('thread_rng'),at('And gen_range'));c.mark(2,'gen_range',at('And gen_range'),at('From one to'));c.mark(2,'1..=100',at('From one to'),at('And because of'));c.mark(2,'=100',at('And because of'),at('But what\'s'));c.hi(0,at('But what\'s'),at('Without it'));c.mark(2,'gen_range',at('and it\'s what'),at('Without it'),'read');
  X.box(110,540,820,110,{a:at('From one to'),b:at('But what\'s'),name:'1..=100: with the 100',size:44,tone:'main'});X.box(990,540,820,110,{a:at('And because of'),b:at('But what\'s'),name:'1..100: only up to 99',size:44,tone:'accent'});
  X.err(['error[E0599]: no method named `gen_range` found for struct `ThreadRng`','help: … perhaps you want to import it','  + use rand::Rng;'],{y:530,size:38,w:1700,a:at('Without it')});X.term(['$ cargo doc --open'],{y:790,size:46,a:at('cargo doc')-.1,step:0});X.box(780,810,1030,120,{a:at('builds the doc'),name:'every crate, explained in your browser',mono:false,size:46,tone:'sky'});
});
scene('match',{set:'clay',sec:S3,head:'Too small, too big, or right'},`
Now we compare the two. {cmp|Compare} has only three possible answers. Less, greater, or equal.

Then match takes the answer, and looks for the line that fits. In Rust, these lines are called arms. Say that you guess fifty, and the secret number is thirty-eight. Then the answer is: greater. The first arm doesn't fit. The second one does. So it prints: too big. And then it's done. It doesn't even look at the third.

You can't forget one, by the way. If you leave out equal, it doesn't compile.`,(X,at)=>{
  const c=X.code(['match guess.cmp(&secret_number) {','    Ordering::Less => println!("Too small!"),','    Ordering::Greater => println!("Too big!"),','    Ordering::Equal => println!("You win!"),','}'],{y:236,size:44});c.mark(0,'.cmp(',at('cmp has only'),at('Then match'));c.mark(1,'Less',at('Less, greater'),at('Then match'),'sky');c.mark(2,'Greater',at('Less, greater')+.5,at('Then match'),'sky');c.mark(3,'Equal',at('or equal'),at('Then match'),'sky');c.mark(0,'match',at('Then match'),at('In Rust, these'));c.hi([1,2,3],at('In Rust, these'),at('Say that you'),'sky');c.hi(1,at('The first arm'),at('The second one'),'accent');c.hi(2,at('The second one'),at('You can\'t forget'),'read');c.only([0,1,2,4],at('If you leave out'));
  X.box(1460,250,350,90,{a:at('you guess fifty'),name:'guess: 50',size:42,tone:'main'});X.box(1460,364,350,90,{a:at('and the secret'),name:'secret: 38',size:42,tone:'second'});X.arrow([1635,470],[1635,520],{a:at('Then the answer'),vert:true,d:.3});X.box(1460,536,350,90,{a:at('Then the answer')+.2,name:'Greater',size:46,tone:'read'});
  X.term(['Too big!'],{y:680,size:50,w:760,a:at('So it prints'),b:at('You can\'t forget'),step:.1});X.err(['error[E0004]: non-exhaustive patterns:','  `std::cmp::Ordering::Equal` not covered'],{y:700,size:42,a:at('If you leave out')+.8});
});
scene('types',{set:'clay',sec:S3,head:'A text is not a number'},`
But there's a problem. This doesn't compile. Mismatched types. It expected a String, and found an integer.

What you type is always text. Even if you type a five and a zero, it's just two characters in a row. And Rust doesn't compare a text with a number.

JavaScript would quietly turn one into the other. Python would say that they're not equal, and go on. Rust asks you what you mean.`,(X,at)=>{
  X.code(['match guess.cmp(&secret_number) {'],{y:236,size:50}).mark(0,'guess',at('What you type'),INF).mark(0,'&secret_number',at('It expected')+1.6,at('What you type'),'accent');X.err(['error[E0308]: mismatched types','  expected `&String`, found `&{integer}`'],{y:392,size:44,a:at('Mismatched types')});
  X.text('guess',110,604,{a:at('What you type'),size:44,mono:true,w:300});X.heap(['5','0'],{x:330,y:590,cw:90,ch:84,size:50,a:at('Even if you type'),tone:'main',step:.3});X.text('two characters',540,606,{a:at('it\'s just two'),size:46,w:500});X.text('secret_number',X.up?110:1010,X.up?744:604,{a:at('And Rust doesn\'t'),size:44,mono:true,w:420});X.heap(['38'],{x:X.up?520:1400,y:X.up?730:590,cw:150,ch:84,size:50,a:at('And Rust doesn\'t')+.1,tone:'read'});
  [['JavaScript','turns one into the other','JavaScript would','second'],['Python','says: not equal','Python would','second'],['Rust','asks what you mean','Rust asks you','main']].forEach(([n,s,w,t],i)=>X.box(110+(X.up?0:i*575),760+(X.up?120+i*150:0),X.up?1000:550,X.up?130:150,{a:at(w),name:n,sub:s,mono:false,size:46,ss:40,tone:t}));
});
scene('parse',{set:'clay',sec:S3,head:'Turn the text into a number'},`
So we turn the text into a number. There's a new variable, and it's called guess again. That's allowed. The new one hides the old one. It's called shadowing, and it saves you from inventing two names for the same thing.

Then there's the type. A {u32|U thirty-two} is a whole number that can't be negative.

{trim|Trim} takes away the spaces at both ends, and also the enter that you pressed. That's a character, too.

And then parse reads the number. How does it know which kind you want? It looks at the type on the left.`,(X,at)=>{
  const c=X.code(['let guess: u32 = guess.trim().parse()','    .expect("Please type a number!");'],{y:236,size:52});c.mark(0,'guess',at('There\'s a new'),at('Then there\'s the'));c.mark(0,'u32',at('Then there\'s the'),at('trim takes'),'sky');c.mark(0,'.trim()',at('trim takes'),at('And then parse'));c.mark(0,'.parse()',at('And then parse'),at('It looks at'));c.mark(0,'u32',at('It looks at'),INF,'read');
  X.box(110,520,560,120,{a:at('The new one hides'),b:at('trim takes')-.2,name:'guess: String',sub:'hidden from here on',size:42,ss:36});X.box(730,520,560,120,{a:at('The new one hides')+.3,b:at('trim takes')-.2,name:'guess: u32',sub:'this one counts now',size:42,ss:36,tone:'main'});
  X.box(110,560,420,120,{a:at('trim takes'),name:'"50\\n"',size:54,tone:'second'});X.arrow([545,620],[735,620],{a:at('and also the enter'),d:.4});X.text('trim',545,552,{a:at('and also the enter'),size:40,mono:true,w:190,align:'center',tone:'main'});X.box(750,560,420,120,{a:at('and also the enter')+.3,name:'"50"',size:54,tone:'second'});X.arrow([1185,620],[1375,620],{a:at('And then parse'),d:.4});X.text('parse',1185,552,{a:at('And then parse'),size:40,mono:true,w:190,align:'center',tone:'main'});X.box(1390,560,420,120,{a:at('And then parse')+.4,name:'50',size:54,tone:'read'});X.text('a text',110,712,{a:at('trim takes')+.2,size:42,w:420,align:'center'});X.text('a u32',1390,712,{a:at('And then parse')+.6,size:42,w:420,align:'center',tone:'read'});
});
scene('quiz',{set:'clay',sec:S3,head:'Who needs trim?'},`
Your turn. Somebody thinks that trim is useless, and takes it out. They start the game, type a five and a zero, and press enter. What happens? [5]

The program stops, and says: please type a number. But they did type a number! The text is a five, a zero, and a line break. And parse can't do anything with the line break. So if parse complains about something that looks fine to you, think of trim.`,(X,at)=>{
  const a=at('The program stops');X.code(['let guess: u32 = guess.parse()','    .expect("Please type a number!");'],{y:236,size:50}).mark(0,'guess.parse()',at('and takes it'),a);const t=X.term(['50'],{y:480,size:50,w:560,a:at('type a five')-.3,step:.3,file:'You type'});X.think(at('What happens?'),a-.2,955);
  X.err(['Please type a number!: ParseIntError { kind: InvalidDigit }'],{y:690,size:44,a:a+.3});X.heap(['5','0','\\n'],{x:760,y:530,cw:110,ch:84,size:46,a:at('The text is a five'),tone:'main',step:.35});X.box(760,826,1050,104,{a:at('And parse can'),name:'\\n is no digit',mono:false,size:46,tone:'accent'});X.verdict(true,'trim',110,830,{a:at('think of trim')-.2,size:56});
});
scene('loop',{set:'pine',sec:S4,head:'Again, until it’s right'},`
One guess isn't much of a game. So we put it all into a loop. It runs again and again, until something stops it. Here, that's break, when you've won.

There's one detail that's easy to miss. The empty text is made inside of the loop, so it's new each time. Remember, {read_line|read line} adds to the end. With only one text, your second guess would be stuck to the first one, and parse couldn't read it.`,(X,at)=>{
  const c=X.code(`
loop {
    println!("Please input your guess.");
    let mut guess = String::new();
    // … read the guess, and compare it
        Ordering::Equal => {
            println!("You win!");
            break;
        }
}`,{y:230,size:40});c.hi([0,8],at('So we put it'),at('Here, that\'s break'));c.hi(6,at('Here, that\'s break'),at('There\'s one'),'read');c.hi(2,at('The empty text'),INF);
  X.box(1200,290,610,140,{a:at('so it\'s new each'),name:'"" "" ""',sub:'a new one each time',size:48,ss:40,tone:'read'});X.text('With only one text:',1200,520,{a:at('With only one'),size:44,w:610});X.box(1200,590,610,120,{a:at('your second guess'),name:'"50\\n60\\n"',size:52,tone:'accent'});X.text('parse can’t read that',1200,740,{a:at('and parse couldn'),size:44,w:610,tone:'accent'});
});
scene('continue',{set:'pine',sec:S4,head:'From stopping to dealing with it'},`
And if somebody types a word? So far, that ends the game. We can be nicer than that. We take out expect, and put in a match.

If it's Ok, we take the number out of it. If it's an error, we say continue. That jumps back to the start of the loop, and asks again. The underscore means: there's something in here, but I don't need it.

You'll take this step often. First, you write expect, to get going. Later, you come back, and really deal with the error.`,(X,at)=>{
  X.code(['let guess: u32 = guess.trim().parse()','    .expect("Please type a number!");'],{y:236,size:46,a:.4}).mark(1,'.expect(',at('We take out'),at('If it\'s Ok'),'accent');
  const c=X.code(['let guess: u32 = match guess.trim().parse() {','    Ok(num) => num,','    Err(_) => continue,','};'],{y:464,size:46,a:at('and put in a')});c.hi(1,at('If it\'s Ok'),at('If it\'s an error'),'read');c.hi(2,at('If it\'s an error'),at('The underscore'));c.mark(2,'_',at('The underscore'),at('You\'ll take this'));
  X.box(110,826,700,116,{a:at('First, you write'),name:'first: expect',mono:false,size:48});X.arrow([825,884],[925,884],{a:at('Later, you come'),d:.3});X.box(940,826,870,116,{a:at('Later, you come')+.2,name:'later: match, and deal with it',mono:false,size:48,tone:'read'});
});
scene('play',{set:'pine',sec:S4,head:'Let’s play'},`
That's the whole game. Let's play it.

Fifty. That's too small. Seventy-five is too big. Then, by mistake, hello. The game doesn't crash. It just asks again. Sixty-two. And we've won.`,(X,at)=>{
  const f=at('Fifty.'),s=at('Seventy-five'),h=at('Then, by mistake'),w=at('Sixty-two');
  const l=X.term(['$ cargo run','Guess the number!','Please input your guess.','50','You guessed: 50','Too small!','Please input your guess.','75','You guessed: 75','Too big!'],{y:236,size:40,w:830,a:.5,step:.25});l.show(3,f);l.show([4,5],at('That\'s too small'));l.show(6,s-.4);l.show(7,s);l.show([8,9],at('is too big'));l.hi(3,f,INF);l.hi(7,s,INF);
  const g=X.term(['Please input your guess.','hello','Please input your guess.','62','You guessed: 62','You win!'],{x:980,y:236,size:40,w:830,a:h-.4,step:0});g.show(0,h-.2);g.show(1,at('hello'));g.show(2,at('It just asks'));g.show(3,w);g.show([4,5],at('And we\'ve won'));g.hi(1,at('hello'),INF,'accent');g.hi(3,w,INF);X.verdict(true,'Found it.',980,760,{a:at('And we\'ve won')+.2,size:56});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'The same parse, in a server'},`
You'll meet the same idea in boq. When you open Zulip, the server looks up your session. Your user number is in there, but as text. So boq does what you just did. It says which type it wants, and calls parse.

There's one difference. A server can't stop, only because one request is broken. So there's no expect. There's a question mark. It passes the error on to whoever called this function. More about that in chapter nine.

And trim is there, too. So if a program sends an email address with a space around it, that still works.`,(X,at)=>{
  const c=X.code(['let user_id: UserId = session._auth_user_id.parse()?;'],{y:240,size:48,file:'boq/src/auth.rs',a:at('So boq does')-.2});c.mark(0,'UserId',at('It says which'),at('and calls parse'));c.mark(0,'.parse()',at('and calls parse'),at('There\'s one diff'));c.mark(0,'?',at('There\'s a question'),at('And trim'),'read');
  X.box(110,464,480,134,{a:at('Your user number'),name:'"4217"',sub:'text',size:50,ss:38,tone:'second'});X.arrow([605,530],[755,530],{a:at('and calls parse'),d:.4});X.box(770,464,480,134,{a:at('and calls parse')+.3,name:'4217',sub:'a number',size:50,ss:38,tone:'read'});X.text('expect: stop',1340,470,{a:at('So there\'s no'),size:44,w:470,tone:'accent'});X.text('?: pass it on',1340,540,{a:at('There\'s a question'),size:44,w:470,tone:'read'});
  X.code(['let email = authorization.username().trim();'],{y:690,size:48,a:at('And trim')}).mark(0,'.trim()',at('And trim')+.2);X.text('" me@example.com" works, too',110,860,{a:at('So if a program'),size:44,w:1200,mono:true,bold:500,tone:'lamp'});
});
scene('recap',{set:'pine',sec:'Chapter 2',head:'What to remember',tail:.8},`
That's chapter two. A variable only changes if you say mut.

What can fail gives you a Result. expect stops the program. match lets you decide.

One line in {Cargo.toml|Cargo dot toml} brings you a crate, and {Cargo.lock|Cargo dot lock} remembers the version.

And what somebody types is text. Trim it, and then parse it.`,(X,at)=>{
  X.recap(['A variable only changes if you say mut.','What can fail gives you a Result. expect stops, match decides.','One line in Cargo.toml brings a crate. Cargo.lock remembers the version.','What somebody types is text. Trim it, then parse it.'],[at('A variable only'),at('What can fail'),at('One line in'),at('And what somebody')]);
});
})();
