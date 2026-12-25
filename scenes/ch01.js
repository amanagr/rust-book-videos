(()=>{
chapter({num:1,title:'Getting started'});
const S1='1.1  Installation',S2='1.2  Hello, world!',S3='1.3  Hello, Cargo!';
scene('open',{set:'cobalt',tail:.4},`
Chapter one gets you going. We'll install Rust, write a program of three lines, and see what happens when it runs.

Then we'll meet Cargo. It's the tool that you'll use every day, in every Rust project. So it's worth a few minutes.`,(X,at)=>{
  X.title('1','Getting started','The Rust Book, Brown University edition');
  [['1.1','Install Rust','We\'ll install'],['1.2','Hello, world!','write a program'],['1.3','Hello, Cargo!','Then we\'ll meet']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('install',{set:'cobalt',sec:S1,head:'One tool brings all the others'},`
Rust comes with a tool called {rustup|rust up}. On a Mac or on Linux, you paste this line into a terminal. On Windows, you download an installer.

It brings you rustc, the compiler. It brings you Cargo, which we'll get to. And a few helpers.

Now ask for the version. If you see a number, you're done. If the terminal says command not found, open a new one. The old one doesn't know about Rust yet.

And if you ever see an error about a linker, you need a C compiler as well. On a Mac, this line gets you one.`,(X,at)=>{
  X.term(['$ curl --proto \'=https\' --tlsv1.2 https://sh.rustup.rs -sSf | sh','Rust is installed now. Great!'],{y:230,size:38,w:1700,a:at('you paste this line'),step:0}).show(1,at('It brings you rustc'));
  X.box(110,490,330,130,{a:at('rustup'),name:'rustup',size:50,tone:'main'});
  [['rustc','the compiler','It brings you rustc','read'],['cargo','the build tool','It brings you Cargo','sky'],['rustfmt, clippy','helpers','And a few helpers','second']].forEach(([n,s,w,t],i)=>{const x=[590,970,1350][i],W=[340,340,460][i];if(!i)X.arrow([455,555],[x-14,555],{a:at(w)-.1,d:.35});X.box(x,490,W,130,{a:at(w)+.15,name:n,sub:s,size:42,ss:34,tone:t})});
  X.term(['$ rustc --version','rustc 1.100.1 (20ddd0171 2026-11-25)'],{y:690,size:38,w:960,a:at('Now ask for'),step:.7});
  X.box(1110,700,700,130,{a:at('command not found'),b:at('And if you ever'),name:'command not found',sub:'Open a new terminal.',size:42,ss:38,tone:'accent'});
  X.box(1110,700,700,130,{a:at('And if you ever')+.3,name:'xcode-select --install',sub:'On a Mac: brings a linker.',size:42,ss:38,tone:'main'});
});
scene('update',{set:'cobalt',sec:S1,head:'A new version every six weeks'},`
There's a new version of Rust every six weeks. You get it with {rustup update|rust up update}.

Should you be afraid of that? No. Rust makes a promise. Code that compiles today still compiles with a newer version. So most people just update.

And {rustup doc|rust up doc} opens the documentation in your browser. It's all on your own computer. So it even works on a train, without internet.`,(X,at)=>{
  ['1.98','1.99','1.100'].forEach((v,i)=>{X.box(110+i*590,240,360,130,{a:at('There\'s a new')+.3+i*.55,name:v,size:56,tone:['second','second','main'][i]});if(i<2){X.arrow([485+i*590,305],[685+i*590,305],{a:at('There\'s a new')+.6+i*.55,d:.35});X.text('6 weeks',485+i*590,330,{a:at('every six weeks')+i*.15,size:38,w:205,align:'center',tone:'lamp'})}});
  X.term(['$ rustup update'],{y:450,size:46,a:at('You get it with'),step:0});
  X.box(760,480,470,120,{a:at('Code that compiles'),name:'your code',mono:false,size:46,tone:'read'});X.arrow([1000,470],[880,382],{a:at('Code that compiles')+.4,tone:'read',vert:true});X.arrow([1130,470],[1470,382],{a:at('with a newer'),tone:'read',vert:true});X.text('It still compiles.',1270,508,{a:at('with a newer')+.4,size:46,w:540,tone:'read'});
  X.term(['$ rustup doc'],{y:700,size:46,a:at('rustup doc'),step:0});X.box(640,730,680,120,{a:at('opens the documentation'),name:'Rust documentation',sub:'the book, and the standard library',mono:false,size:44,ss:38,tone:'sky'});X.text('no internet needed',1360,762,{a:at('It\'s all on'),size:44,w:450,tone:'lamp'});
});
scene('hello',{set:'cobalt',sec:S2,head:'A whole program'},`
Here's a whole Rust program. Three lines, in a file called {main.rs|main dot R S}.

The word {fn|F N} makes a function. The one called main is special. That's where every program starts.

The braces hold what it does. And here, that's only one thing. It prints a line of text.

At the end, there's a semicolon. In Rust, most lines have one.`,(X,at)=>{
  const c=X.code(['fn main() {','    println!("Hello, world!");','}'],{y:240,size:64,file:'main.rs'});c.mark(0,'fn',at('The word fn'),at('The one called'));c.mark(0,'main',at('The one called'),at('The braces'));c.mark(0,'{',at('The braces'),at('It prints a line'));c.mark(2,'}',at('The braces'),at('It prints a line'));c.hi(1,at('It prints a line'),at('At the end'),'read');c.mark(1,';',at('At the end'));
  X.text('Every program\nstarts here.',1420,330,{a:at('That\'s where every'),size:46,w:400,tone:'main'});
  X.term(['Hello, world!'],{y:720,size:52,w:900,a:at('It prints a line'),step:.2});
});
scene('macro',{set:'cobalt',sec:S2,head:'Why is there an exclamation mark?'},`
But what's this exclamation mark? It tells you that println is a macro, and not a function.

In Rust, a function takes a fixed number of values. But println has to take one, or two, or five. A macro can do that. It writes the right code for you, before the program is built.

For now, just remember the mark. If you leave it out, Rust tells you.`,(X,at)=>{
  const c=X.code(['println!("Hello, world!");'],{y:240,size:60});c.mark(0,'!',at('exclamation mark'),INF);X.text('! means: a macro',1260,262,{a:at('is a macro'),size:52,w:560,tone:'main'});
  const d=X.code(['println!("Hello, {name}!");','println!("{} and {}", a, b);','println!("{} {} {} {} {}", a, b, c, d, e);'],{y:420,size:48,a:at('But println has to')});d.show(0,at('to take one'));d.show(1,at('or two'));d.show(2,at('or five'));
  X.code(['println("Hello, world!");'],{y:730,size:48,a:at('If you leave it')});X.err(['error[E0423]: cannot find function `println` in this scope'],{y:868,size:42,a:at('If you leave it')+.7});
});
scene('steps',{set:'cobalt',sec:S2,head:'First build it, then run it'},`
With Python, you give your file to Python, and it runs. In Rust, there are two steps.

First, rustc turns your file into a program. If you look into the folder now, there's a second file. That's the program.

Second, you start it.

So why two steps? Because of what you get. This one file is all that somebody needs. They don't have to install Rust. They only need the same kind of computer. What you build on a Mac won't run on Windows.`,(X,at)=>{
  X.box(110,240,340,110,{a:at('With Python'),b:at('First, rustc'),name:'hello.py',size:44,tone:'sky'});X.arrow([465,295],[640,295],{a:at('you give your file'),b:at('First, rustc')});X.box(660,240,300,110,{a:at('you give your file')+.2,b:at('First, rustc'),name:'python',size:44});X.arrow([975,295],[1150,295],{a:at('and it runs'),b:at('First, rustc')});X.box(1170,240,480,110,{a:at('and it runs')+.2,b:at('First, rustc'),name:'Hello, world!',size:44,tone:'read'});
  const t=X.term(['$ rustc main.rs','$ ls','main  main.rs','$ ./main','Hello, world!'],{y:240,size:46,w:800,a:at('First, rustc'),step:0});t.show([1,2],at('If you look into'));t.show([3,4],at('Second, you start'));t.mark(2,'main ',at('That\'s the program'),at('Second, you start'),'main',2);
  X.box(1000,240,370,126,{a:at('First, rustc')+.2,name:'main.rs',sub:'your text',size:44,tone:'second'});X.arrow([1185,386],[1185,466],{a:at('turns your file'),vert:true,d:.4});X.text('rustc',1220,398,{a:at('turns your file'),size:42,mono:true,bold:500,w:300,tone:'main'});X.box(1000,480,370,126,{a:at('into a program'),name:'main',sub:'the program',size:44,tone:'main'});X.arrow([1185,626],[1185,706],{a:at('Second, you start'),vert:true,d:.4});X.box(1000,720,370,100,{a:at('Second, you start')+.3,name:'Hello, world!',size:38,tone:'read'});
  X.box(1450,470,360,120,{a:at('This one file'),name:'no Rust needed',mono:false,size:42,tone:'read'});X.box(1450,620,360,150,{a:at('They only need'),name:'but the same kind\nof computer',mono:false,size:38});
});
scene('quiz',{set:'cobalt',sec:S2,head:'What do you see?'},`
Your turn. You type rustc, and then {main.rs|main dot R S}. You press enter. What does the terminal show? [4]

Nothing. You're back where you were. rustc only builds the program. It doesn't run it. If there were a mistake in your code, you'd have heard about it. So here, silence is good news.`,(X,at)=>{
  const a=at('Nothing.');X.code(['fn main() {','    println!("Hello, world!");','}'],{y:240,size:46,file:'main.rs'});const t=X.term(['$ rustc main.rs','$','$ ./main','Hello, world!'],{y:600,size:46,w:860,a:at('You type'),step:0});t.show(1,a);t.show([2,3],at('It doesn\'t run it'));X.think(at('What does the'),a-.2,955);
  X.box(1070,250,740,130,{a:at('rustc only builds'),name:'rustc',sub:'only builds',size:50,ss:42,tone:'main'});X.box(1070,410,740,130,{a:at('If there were'),name:'a mistake: many lines',mono:false,size:46,tone:'accent'});X.box(1070,570,740,130,{a:at('So here, silence'),name:'silence: all is well',mono:false,size:46,tone:'read'});
});
scene('new',{set:'plum',sec:S3,head:'Let Cargo set it up'},`
For one file, rustc is enough. But a real project has many files, and it uses code from other people. Nobody wants to build that by hand. So everybody uses Cargo.

{cargo new|Cargo new} makes a project for you. {Cargo.toml|Cargo dot toml} says what it is. And your code goes into {src|source}. There's already a hello world in there, so it works right away.

It also sets up Git, unless you're inside of a Git project already.`,(X,at)=>{
  const e=at('cargo new')-.15;X.box(110,250,330,110,{a:.35,b:e,name:'main.rs',size:44});X.arrow([455,305],[640,305],{a:at('rustc is enough')-.2,b:e,d:.35});X.box(660,250,330,110,{a:at('rustc is enough'),b:e,name:'rustc',size:46,tone:'main'});
  [['main.rs','many files',0],['auth.rs','many files',.15],['queues.rs','many files',.3],['a crate','it uses code',0],['a crate','it uses code',.15],['a crate','it uses code',.3]].forEach(([n,w,o],i)=>X.box(110+(i%3)*350,460+(i>2?130:0),330,110,{a:at(w)+o,b:e,name:n,size:42,tone:i>2?'sky':undefined}));X.arrow([1165,575],[1345,575],{a:at('So everybody uses')-.1,b:e,d:.35});X.box(1365,515,340,120,{a:at('So everybody uses')+.1,b:e,name:'cargo',size:52,tone:'read'});
  X.term(['$ cargo new hello_cargo','    Creating binary (application) `hello_cargo` package','$ cd hello_cargo'],{y:240,size:42,w:1700,a:at('cargo new'),step:.6});
  const c=X.code(['hello_cargo/','├─ Cargo.toml','├─ src/','│  └─ main.rs','├─ .git/','└─ .gitignore'],{y:560,size:42,w:640,a:at('makes a project')});c.show([4,5],at('It also sets up'));c.show([2,3],at('And your code goes'));c.show(1,at('Cargo.toml'));c.hi(1,at('Cargo.toml'),at('And your code goes'));c.hi([2,3],at('And your code goes'),at('It also sets up'),'read');c.hi([4,5],at('It also sets up'),INF,'sky');
  X.box(820,600,990,110,{a:at('Cargo.toml'),name:'what the project is',mono:false,size:46,tone:'main'});X.box(820,730,990,110,{a:at('And your code goes'),name:'your code, with a first hello world',mono:false,size:46,tone:'read'});X.box(820,860,990,110,{a:at('It also sets up'),name:'Git, ready to use',mono:false,size:46,tone:'sky'});
});
scene('toml',{set:'plum',sec:S3,head:'Cargo.toml says what it is'},`
Here's {Cargo.toml|Cargo dot toml}. First, there's a name and a version.

Then there's the edition. About every three years, Rust changes a few details of how you write it. Each edition is one of these steps. Your project says which one it uses, and it stays there until you change it. That's how Rust can move on, and old code still works.

And then, the dependencies. That's where you list the code of other people. In Rust, that's called a crate. This list is still empty. In chapter two, we'll put something in.`,(X,at)=>{
  const c=X.code(['[package]','name = "hello_cargo"','version = "0.1.0"','edition = "2024"','','[dependencies]'],{y:240,size:48,file:'Cargo.toml',w:800});c.hi([1,2],at('First, there\'s'),at('Then there\'s the'));c.hi(3,at('Then there\'s the'),at('And then, the dep'));c.hi(5,at('And then, the dep'),INF,'read');
  ['2015','2018','2021','2024'].forEach((y,i)=>{X.box(990,250+i*118,300,96,{a:at('About every three')+i*.25,b:at('And then, the dep'),name:y,size:48,tone:i==3?'main':'second'})});X.text('Your project\nstays on its own\nedition.',1350,310,{a:at('Your project says'),b:at('And then, the dep'),size:46,w:460,tone:'lamp'});
  X.box(990,300,820,130,{a:at('That\'s where you'),name:'code from other people',mono:false,size:46});X.box(990,460,820,130,{a:at('In Rust, that\'s'),name:'a crate',mono:false,size:54,tone:'read'});X.text('Chapter 2 adds one: rand',990,630,{a:at('In chapter two'),size:46,w:820,tone:'lamp'});
});
scene('run',{set:'plum',sec:S3,head:'cargo build, or cargo run'},`
{cargo build|Cargo build} makes the program. It goes into a folder called target, so it doesn't get mixed up with your code.

But most of the time, you want to run it, too. With {cargo run|cargo run}, you get both.

And now look here. This time, it doesn't say compiling. Nothing has changed, so Cargo doesn't build it again. It just runs it.

It's the same with a project that you've only just downloaded. {cargo run|Cargo run} gets the crates that it needs, builds everything, and starts it.`,(X,at)=>{
  const a=X.term(['$ cargo build','   Compiling hello_cargo v0.1.0 (…)','    Finished `dev` profile [unoptimized + debuginfo] …','$ ./target/debug/hello_cargo','Hello, world!'],{y:236,size:38,w:1330,a:.4,step:.3});a.hi(1,at('This time, it'),at('Nothing has'),'accent');a.mark(3,'target/debug/',at('It goes into'),at('But most of'));a.show([3,4],at('It goes into'));
  const b=X.term(['$ cargo run','    Finished `dev` profile [unoptimized + debuginfo] …','     Running `target/debug/hello_cargo`','Hello, world!'],{y:646,size:38,w:1330,a:at('With cargo run'),step:.35});b.hi(1,at('This time, it'),at('It just runs'));b.hi(2,at('It just runs'),at('It\'s the same with'),'read');
  X.box(1480,250,330,150,{a:at('cargo build makes'),name:'build',sub:'makes it',size:46,ss:38,tone:'main'});X.box(1480,660,330,180,{a:at('With cargo run'),name:'run',sub:'makes it,\nand starts it'.split('\n'),size:46,ss:36,tone:'read'});
});
scene('check',{set:'plum',sec:S3,head:'cargo check: does it compile?'},`
While you write, you often have just one question. Does it still compile? For that, there's {cargo check|cargo check}.

It checks your code, just like build does. But it doesn't make a program at the end, and that saves time. Here's Zulip's server, boq, after a small change. Build takes about one and a quarter seconds. Check takes less than half a second.

So you write a bit, and you check. And if you have {rust-analyzer|rust analyzer} in your editor, it does that for you, each time you save.`,(X,at)=>{
  X.term(['$ cargo check','    Checking hello_cargo v0.1.0 (…)','    Finished `dev` profile [unoptimized + debuginfo] …'],{y:232,size:36,w:1420,a:at('there\'s cargo check')-.2,step:.35});
  X.box(110,524,430,96,{a:at('It checks your code'),name:'look for mistakes',mono:false,size:42,tone:'read'});X.arrow([555,572],[655,572],{a:at('But it doesn\'t make'),d:.3});X.box(670,524,430,96,{a:at('But it doesn\'t make'),name:'make a program',mono:false,size:42,tone:'main'});X.verdict(false,'check leaves this out',1140,542,{a:at('and that saves')-.3,size:44});
  X.text('boq, after a small change',110,662,{a:at('Here\'s Zulip'),size:40,w:900,tone:'lamp'});X.text('build',110,730,{a:at('Build takes'),size:44,mono:true,w:200});X.bar(290,726,1000,64,'1.25 seconds',{a:at('Build takes')+.1,d:.9,tone:'main',size:38});X.text('check',110,814,{a:at('Check takes'),size:44,mono:true,w:200});X.bar(290,810,360,64,'0.45',{a:at('Check takes')+.1,d:.4,tone:'read',size:38});
  X.box(110,908,1000,88,{a:at('And if you have'),name:'rust-analyzer: checks each time you save',mono:false,size:42,tone:'sky'});
});
scene('release',{set:'plum',sec:S3,head:'When it has to be fast'},`
What you've built so far is a debug build. It's made quickly, but it runs slowly.

When a program is ready for other people, build it with {--release|dash dash release}. Now the compiler takes more time, and makes the program faster.

Here's a small test. It counts the prime numbers up to a million. The debug build needs six tenths of a second. The release build needs about one tenth.

So if you want to know how fast your code is, measure the release build. Forgetting that is a very common mistake.`,(X,at)=>{
  X.term(['$ cargo build'],{y:236,size:44,w:800,a:at('What you\'ve built'),step:0});X.box(950,250,400,100,{a:at('is a debug build'),name:'target/debug',size:40,tone:'main'});X.text('quick to make,\nslow to run',1390,244,{a:at('It\'s made quickly'),size:44,w:430});
  X.term(['$ cargo build --release'],{y:430,size:44,w:800,a:at('build it with'),step:0}).mark(0,'--release',at('--release'),at('Here\'s a small'));X.box(950,444,400,100,{a:at('build it with')+.3,name:'target/release',size:40,tone:'read'});X.text('slow to make,\nfast to run',1390,438,{a:at('Now the compiler'),size:44,w:430});
  X.text('Counting the prime numbers up to a million',110,640,{a:at('Here\'s a small'),size:42,w:1500,tone:'lamp'});X.text('debug',110,722,{a:at('The debug build needs'),size:44,mono:true,w:240});X.bar(330,718,1200,68,'0.60 seconds',{a:at('The debug build needs')+.1,d:1,tone:'main',size:40});X.text('release',110,822,{a:at('The release build needs'),size:44,mono:true,w:240});X.bar(330,818,240,68,'0.12',{a:at('The release build needs')+.1,d:.3,tone:'read',size:40});
  X.verdict(true,'Measure this one.',620,820,{a:at('measure the release'),size:48});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'The same commands in a real project'},`
In boq, you'll find all of this again. There's {Cargo.toml|Cargo dot toml}, and the code is in {src|source}.

And whenever somebody sends in a change, GitHub runs three commands. The first one asks if the code is formatted like everybody else's. If it isn't, {cargo fmt|cargo format} fixes that for you. The second one is clippy. It knows hundreds of bad habits, and it tells you about yours. In boq, even a warning stops you. And the third one runs the tests.

So before you send in a change, run these three yourself. Then there won't be any surprises.`,(X,at)=>{
  const c=X.code(['boq/','├─ Cargo.toml','├─ Cargo.lock','└─ src/','   ├─ main.rs','   └─ … 21 more'],{y:240,size:38,w:480});c.hi(1,at('There\'s Cargo'),at('and the code is'));c.hi([3,4,5],at('and the code is'),at('And whenever'),'read');
  const d=X.code(['cargo fmt --check','cargo clippy --locked --all-targets -- -D warnings','cargo test --locked'],{x:650,y:240,size:36,w:1160,file:'boq/.github/workflows/ci.yml',a:at('GitHub runs three')});d.hi(0,at('The first one'),at('The second one'));d.hi(1,at('The second one'),at('And the third'),'sky');d.mark(1,'-D warnings',at('In boq, even'),at('And the third'),'accent');d.hi(2,at('And the third'),at('So before you'),'read');d.hi([0,1,2],at('So before you'));
  [['cargo fmt','Is it formatted the usual way?','The first one','main'],['cargo clippy','Are there any bad habits in it?','The second one','sky'],['cargo test','Does it still work?','And the third','read']].forEach(([n,s,w,t],i)=>{X.box(650,570+i*135,430,108,{a:at(w),name:n,size:42,tone:t});X.text(s,1120,598+i*135,{a:at(w)+.2,size:44,w:700})});
});
scene('recap',{set:'pine',sec:'Chapter 1',head:'What to remember',tail:.8},`
That's chapter one. {rustup|Rust up} installs Rust, and keeps it up to date.

rustc only builds. {cargo run|Cargo run} builds, and then runs.

{cargo check|Cargo check} tells you quickly if your code compiles.

And if speed matters, build with {--release|dash dash release}, and measure that.`,(X,at)=>{
  X.recap(['rustup installs Rust, and keeps it up to date.','rustc only builds. cargo run builds, and then runs.','cargo check tells you quickly if your code compiles.','If speed matters, build with --release, and measure that.'],[at('rustup'),at('rustc only'),at('cargo check'),at('And if speed')]);
});
})();
