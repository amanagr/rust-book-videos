(()=>{
chapter({num:14,title:'More about cargo'});
const S1='14.1  Release profiles',S2='14.2  Documenting and publishing',S3='14.3  Workspaces',S4='14.4, 14.5  Installing programs';
scene('open',{set:'clay',tail:.4},`
Chapter fourteen is about cargo. So far, it builds your code, runs it, and tests it. But it can do more.

We'll see how you get a fast program, how to write documentation that tests itself, how to share a crate with the world, and how to keep several crates in one place.`,(X,at)=>{
  X.title('14','More about cargo','The Rust Book, Brown University edition');
  [['--release','a fast program','a fast program'],['///','documentation','documentation that'],['cargo publish','sharing a crate','how to share a crate'],['[workspace]','several crates','several crates']].forEach(([n,s,w],i)=>X.box(110+i*430,800,410,130,{a:at(w),name:n,sub:s,size:42}));
});
scene('profiles',{set:'clay',sec:S1,head:'Two ways to build'},`
Cargo has two profiles. Plain cargo build uses the one called dev. It compiles quickly, but the program that it makes is slow. With dash dash release, cargo takes its time, and the program is fast.

The difference is mostly one setting, called {opt-level|opt level}. It says how hard the compiler should work, to make your program fast. It's zero for dev, and three for release. You can change both in {Cargo.toml|Cargo dot toml}.`,(X,at)=>{
  const R=[['$ cargo build','dev','compiles quickly','runs slowly','Plain cargo build','It compiles quickly','but the program that'],['$ cargo build --release','release','compiles slowly','runs fast','With dash dash','cargo takes its time','and the program is fast']];
  R.forEach(([c,n,p,q,a,b,d],i)=>{const y=236+i*170;X.code([c],{y,size:44,w:720,a:at(a)}).box.querySelectorAll('.tx').forEach(e=>{e.textContent=c;e.style.color=TONES.main});X.box(860,y,260,120,{a:at(a)+.4,name:n,size:46,tone:['sky','main'][i]});X.text(p,1160,y+4,{a:at(b),size:44,w:650});X.text(q,1160,y+62,{a:at(d),size:44,w:650,tone:['accent','read'][i]})});
  const c=X.code(['[profile.dev]','opt-level = 0','','[profile.release]','opt-level = 3'],{y:612,size:40,w:720,file:'Cargo.toml: the defaults',a:at('The difference is')});c.hi(1,at('It\'s zero for dev'),at('and three for'));c.hi(4,at('and three for'),INF);X.text('How hard should the compiler\nwork on making it fast?',860,740,{a:at('It says how hard'),size:46,w:950,tone:'lamp'});
});
scene('speed',{set:'clay',sec:S1,head:'Never measure a dev build'},`
How much does that matter? Here's a chain, like the ones from the last chapter. It runs over twenty million numbers.

The dev build took two hundred and eighteen milliseconds. The release build took thirty-three.

Now the same thing, as a plain loop. In the dev build, the loop is clearly faster than the chain. In the release build, there's no difference any more. So the chains only cost nothing in a release build.

If you want to know how fast your program is, build it with release first.`,(X,at)=>{
  const a=at('The dev build took'),b=at('The release build took'),l=at('In the dev build, the'),m=at('In the release build, there');X.text('dev',110,266,{a:.6,size:48,mono:true,bold:500,w:300});X.text('release',110,526,{a:.6,size:48,mono:true,bold:500,w:300});
  X.bar(400,240,1308,96,'chain: 218 ms',{a,d:1.8,tone:'accent',size:46});X.bar(400,350,828,96,'loop: 138 ms',{a:l,d:1.3,tone:'sky',size:46});X.bar(400,500,198,96,'33 ms',{a:b,d:.5,tone:'accent',size:46});X.bar(400,610,198,96,'33 ms',{a:m,d:.5,tone:'sky',size:46});X.text('chain',620,520,{a:b+.4,size:46,w:300});X.text('loop',620,630,{a:m+.4,size:46,w:300});
  X.code(['v.iter().filter(|x| *x % 3 == 0).map(|x| x * 2).sum::<u64>()'],{y:770,size:42,a:at('Here\'s a chain')});X.text('Measured for this video: 20 million numbers, Rust 1.100, best of five runs.',110,920,{a:at('It runs over'),size:36,tone:'lamp',bold:400});
});
scene('docs',{set:'cobalt',sec:S2,head:'Three slashes: for the people who use it',phone:{head:'Three slashes are for users'}},`
A comment with two slashes is for people who read your code. Three slashes are for people who use it. Cargo doc turns them into web pages, like the ones that you see for every crate on {docs.rs|docs dot R S}.

It's Markdown. So you get headings, lists, and blocks of code. The heading that you'll see most is Examples. Three more are common. Panics: when does this panic? Errors: what can go wrong? And Safety, for functions that are unsafe. Those come in chapter twenty.`,(X,at)=>{
  const w=at('Cargo doc turns');const c=X.code(['/// Adds one to the number given.','///','/// # Examples','///','/// ```','/// let arg = 5;','/// let answer = my_crate::add_one(arg);','///','/// assert_eq!(6, answer);','/// ```','pub fn add_one(x: i32) -> i32 {','    x + 1','}'],{y:230,size:36,b:X.up?at('Three more are')-.1:undefined});c.hi([0,1,2,3,4,5,6,7,8,9],at('Three slashes are'),w);c.hi(2,at('So you get headings'),at('lists, and'));c.hi([4,5,6,7,8,9],at('blocks of code'),at('The heading that'));c.hi(2,at('The heading that'),at('Three more are'));
  const P=h('div','',X.up?'position:absolute;left:0;top:0;width:1032px;height:462px;border-radius:22px;background:#fff;color:#12133A;box-shadow:0 12px 0 #a9acd6;padding:16px 32px':'position:absolute;left:1080px;top:230px;width:730px;height:572px;border-radius:22px;background:#fff;color:#12133A;box-shadow:0 12px 0 #a9acd6;padding:26px 36px');P.append(X.up?h('div','mono','font-size:31px;line-height:1.2;color:#5a5f9a','$ cargo doc --open'):h('div','','font-size:44px;font-weight:700;line-height:1.2','Function add_one'),h('div','mono','font-size:32px;line-height:1.3;background:#e8eafc;border-radius:12px;padding:12px 18px;margin:14px 0 18px','pub fn add_one(x: i32) -> i32'),h('div','','font-size:36px;line-height:1.3','Adds one to the number given.'),h('div','','font-size:40px;font-weight:700;line-height:1.2;margin:20px 0 10px','Examples'),h('div','mono','font-size:29px;line-height:1.36;background:#e8eafc;border-radius:12px;padding:14px 18px;white-space:pre','let arg = 5;\nlet answer = my_crate::add_one(arg);\n\nassert_eq!(6, answer);'));if(X.up)X.group([0,0,1032,470],w+.3,undefined,()=>{X.add(P);X.fade(P,w+.3)},[1080,230]);else{X.add(P);X.fade(P,w+.3)}
  if(X.up)[['# Panics','when does this panic?'],['# Errors','what can go wrong?'],['# Safety','for functions that are unsafe']].forEach(([s,q],i)=>X.box(110,230+i*150,900,130,{a:at(['Panics: when','Errors: what','And Safety'][i]),name:s,sub:q,size:46,ss:40,tone:['accent','main','sky'][i]}));else ['# Panics','# Errors','# Safety'].forEach((s,i)=>X.box(1080+i*250,836,230,90,{a:at(['Panics: when','Errors: what','And Safety'][i]),name:s,size:33,tone:['accent','main','sky'][i]}));if(!X.up)X.text('$ cargo doc --open',1090,960,{a:w,size:40,mono:true,bold:400,w:700,tone:'main'});
});
scene('doctest',{set:'cobalt',sec:S2,head:'The example is a test'},`
And here's the best part. Cargo test runs these examples, too. They're called doc tests. This one starts in line ten, and it passed.

Say that somebody changes the function, and forgets the comment. The next cargo test will tell them. That's why the examples in Rust documentation are rarely wrong.`,(X,at)=>{
  const s=at('Say that somebody');const c=X.code(['/// let answer = my_crate::add_one(5);','/// assert_eq!(6, answer);','/// ```','pub fn add_one(x: i32) -> i32 {','    x + 1','}'],{y:230,size:44});c.hi([0,1],at('runs these examples'),s);c.sub(4,s+.5,'    x + 2');c.hi(4,s+.5,INF,'accent');c.hi([0,1],at('and forgets'),INF);
  X.term(['$ cargo test','   Doc-tests my_crate','test src/lib.rs - add_one (line 10) ... ok'],{y:694,size:42,a:at('Cargo test runs'),step:.5,b:at('The next cargo test')-.1});X.term(['$ cargo test','test src/lib.rs - add_one (line 10) ... FAILED','  left: 6',' right: 7'],{y:694,size:38,a:at('The next cargo test')+.1,step:.3});
});
scene('quiz1',{set:'cobalt',sec:S2,head:'Does cargo test complain?'},`
Your turn. This is a question from the book. There's a function, with an example in the comment, and a normal test below it. If you run cargo test, does anything fail? [9]

Yes. The normal test is fine. But look at the example. It starts with an empty string, and expects hello world at the end. The example runs as well. So it fails.`,(X,at)=>{
  const y=at('Yes. The normal');const c=X.code(['/// ```','/// let mut s = String::new();','/// worldly::add_world(&mut s);','/// assert_eq!(s, "Hello world");','/// ```','pub fn add_world(s: &mut String) {','    s.push_str("world");','}','','#[test]','fn test_add_world() {','    let mut s = String::new();','    add_world(&mut s);','    assert_eq!(s, "world");','}'],{y:226,size:30,w:980});c.hi([5,6,7],at('There\'s a function'),at('with an example'));c.hi([0,1,2,3,4],at('with an example'),at('and a normal test'));c.hi([9,10,11,12,13,14],at('and a normal test'),at('If you run'));X.think(at('does anything fail'),y-.2,966);
  c.hi([9,10,11,12,13,14],at('The normal test'),at('But look at'),'read');c.hi(1,at('It starts with'),at('and expects'));c.hi(3,at('and expects'),INF,'accent');X.verdict(true,'test_add_world',1150,750,{a:at('The normal test')+.3,size:46});X.err(['add_world (line 4) ... FAILED','  left: "world"',' right: "Hello world"'],{x:1150,y:256,size:34,a:at('The example runs')});
});
scene('inner',{set:'cobalt',sec:S2,head:'//! describes what it’s in'},`
There's one more kind: two slashes, and an exclamation mark. Three slashes describe whatever comes next. This one describes what it's inside of. So at the top of {lib.rs|lib dot R S}, it describes the whole crate. It becomes the front page of your documentation.`,(X,at)=>{
  const c=X.code(['//! # My Crate','//!','//! `my_crate` is a collection of utilities to make performing certain','//! calculations more convenient.','','/// Adds one to the number given.','pub fn add_one(x: i32) -> i32 {'],{y:230,size:38,file:'src/lib.rs'});c.hi([0,1,2,3],at('two slashes, and'),at('Three slashes desc'));c.hi(5,at('Three slashes desc'),at('This one describes'),'read');c.hi([0,1,2,3],at('This one describes'),INF);
  X.arrow([c.x+c.w-150,c.ly(5)],[c.x+c.w-150,c.ly(6)+2],{a:at('whatever comes next')-.2,vert:true,tone:'read',d:.3});X.box(110,770,1000,140,{a:at('it describes the whole'),name:'my_crate',sub:'the front page of your documentation',size:50,ss:42,tone:'main'});
});
scene('pubuse',{set:'cobalt',sec:S2,head:'pub use: a shorter way in'},`
Say that you publish a crate about art. Inside, things are sorted into modules, the way you like it. But now everyone who uses it has to know that primary color is in kinds, and that mix is in utils.

With pub use, you open a shorter way in, right at the top. Nothing has to move, and the long way still works. The short names also show up on the front page of the documentation. That's where people look first.`,(X,at)=>{
  const p=at('With pub use');X.term(['art','├── kinds','│   ├── PrimaryColor','│   └── SecondaryColor','└── utils','    └── mix'],{y:230,size:42,w:720,step:0,file:'Inside the crate'}).hi([2],at('that primary color'),at('and that mix'),'main').hi([5],at('and that mix'),p,'main');
  const c=X.code(['use art::kinds::PrimaryColor;','use art::utils::mix;'],{x:870,y:230,size:44,w:940,file:'Someone who uses it',a:at('But now everyone')});c.mark(0,'kinds::',at('that primary color'),p,'accent');c.mark(1,'utils::',at('and that mix'),p,'accent');c.sub(0,p+1.6,'use art::PrimaryColor;');c.sub(1,p+1.6,'use art::mix;');
  const d=X.code(['pub use self::kinds::PrimaryColor;','pub use self::kinds::SecondaryColor;','pub use self::utils::mix;'],{x:870,y:480,size:40,w:940,file:'src/lib.rs',a:p});d.hi([0,1,2],p+.3,at('Nothing has to'),'read');X.verdict(true,'art::kinds::PrimaryColor still works',110,800,{a:at('and the long way'),size:44});X.verdict(true,'PrimaryColor and mix are on the front page of the docs',110,890,{a:at('The short names also'),size:44});
});
scene('publish',{set:'cobalt',sec:S2,head:'Publishing is forever'},`
To share a crate, you need an account on {crates.io|crates dot I O}, a name that nobody has taken yet, a description, and a license. Then you run cargo publish.

But think first, because it's forever. Other programs may depend on that exact version, so you can never replace it. If there's a bug in it, you fix it, and publish the next one.

If a version is really broken, there's cargo yank. New projects can't pick it any more, and old ones keep working. But yank doesn't delete anything. If there was a password in your crate, change that password.`,(X,at)=>{
  const f=at('But think first'),y=at('If a version is');const c=X.code(['[package]','name = "guessing_game"','version = "0.1.0"','edition = "2024"','description = "A fun game where you guess …"','license = "MIT OR Apache-2.0"'],{y:230,size:42,file:'Cargo.toml',b:y-.1});c.hi(1,at('a name that nobody'),at('a description'));c.hi(4,at('a description'),at('and a license'));c.hi(5,at('and a license'),at('Then you run'));c.hi(2,at('that exact version'),at('If there\'s a bug'),'accent');c.sub(2,at('and publish the next'),'version = "0.1.1"');c.hi(2,at('If there\'s a bug'),y,'read');
  X.term(['$ cargo publish'],{y:750,size:44,w:700,a:at('Then you run'),b:y-.1});X.box(860,750,950,140,{a:f,b:y-.1,name:'Forever',sub:'0.1.0 can never be replaced',mono:false,size:52,ss:42,tone:'accent'});
  X.term(['$ cargo yank --version 0.1.0'],{y:230,size:44,a:y+.1});X.verdict(false,'New projects can’t pick 0.1.0',110,440,{a:at('New projects can'),size:50});X.verdict(true,'Old projects keep working',110,540,{a:at('and old ones'),size:50});X.box(110,690,1100,190,{a:at('But yank doesn'),name:'Nothing is deleted',sub:'Did you publish a password? Change it.',mono:false,size:54,ss:44,tone:'accent'});
});
scene('versions',{set:'cobalt',sec:S2,head:'What does "0.8.5" ask for?'},`
So what does a version number in {Cargo.toml|Cargo dot toml} mean? It doesn't mean: exactly this one. It means: this one, or a newer one that still fits.

One point two point three takes everything up to two. If the first number is zero, the second one counts. So zero point eight point five takes everything up to zero point nine.

Cargo picks one, and writes it down in {Cargo.lock|Cargo dot lock}. That's how everyone who builds your program gets the same versions. Cargo update looks for newer ones.`,(X,at)=>{
  const a=at('One point two'),b=at('So zero point eight'),k=at('Cargo picks one');X.code(['rand = "0.8.5"'],{y:230,size:50,w:700,file:'Cargo.toml'});X.text('this one, or a newer one that still fits',860,276,{a:at('It means: this'),size:46,w:950,tone:'lamp'});
  const row=(y,s,e,t,tone)=>{X.text(s,110,y+16,{a:t,size:46,mono:true,bold:500,w:330});X.bar(440,y,1080,90,'',{a:t+.4,d:1.2,tone});X.text(e,1550,y+16,{a:t+1.2,size:46,mono:true,bold:500,w:260,tone:'accent'});X.text('fits',900,y+16,{a:t+1.4,size:44,w:300}).style.color='#12133A';X.verdict(false,'',1460,y+14,{a:t+1.3,size:44})};
  row(450,'1.2.3','2.0.0',a,'read');row(580,'0.8.5','0.9.0',b,'main');
  const c=X.code(['name = "rand"','version = "0.8.8"'],{y:740,size:46,w:700,file:'Cargo.lock',a:k});c.hi(1,k+.6,INF,'read');X.text('Everyone gets the same one,\nuntil someone runs cargo update.',860,800,{a:at('That\'s how everyone'),size:46,w:950});
});
scene('workspace',{set:'plum',sec:S3,head:'A workspace: several crates, one home'},`
When a project grows, you can split it into several packages, and keep them together in a workspace. The {Cargo.toml|Cargo dot toml} at the top lists the members. They share one lock file, and one target folder. So what they have in common is built only once.

If adder wants to use add one, it has to say so. Not with a version, but with a path. Cargo doesn't guess.

You run everything from the top. Dash p picks the package that you mean.`,(X,at)=>{
  const u=at('If adder wants');const t=X.term(['add','├── Cargo.lock','├── Cargo.toml','├── add_one','│   ├── Cargo.toml','│   └── src/lib.rs','├── adder','│   ├── Cargo.toml','│   └── src/main.rs','└── target'],{y:230,size:40,w:720,step:0,file:'The folder'});t.hi(3,at('several packages'),at('The Cargo.toml'));t.hi(6,at('several packages'),at('The Cargo.toml'));t.hi(2,at('The Cargo.toml'),at('They share'));t.hi(1,at('They share'),at('and one target'),'read');t.hi(9,at('and one target'),u,'read');t.hi(7,u,at('You run every'));
  const c=X.code(['[workspace]','resolver = "3"','members = ["adder", "add_one"]'],{x:870,y:230,size:40,w:940,file:'Cargo.toml (at the top)',a:at('The Cargo.toml'),b:X.up?u-.2:undefined});c.hi(2,at('lists the members'),at('They share'));const d=X.code(['[dependencies]','add_one = { path = "../add_one" }'],{x:870,y:530,size:40,w:940,file:'adder/Cargo.toml',a:u});d.mark(1,'path = "../add_one"',at('but with a path'),INF);
  X.term(['$ cargo run -p adder','Hello, world! 10 plus one is 11!'],{x:870,y:770,size:40,a:at('You run every'),step:.5}).mark(0,'-p adder',at('Dash p picks'),INF,'read');
});
scene('quiz2',{set:'plum',sec:S3,head:'How many versions of rand?'},`
Your turn. Three packages in one workspace, and they all want rand. How many versions of it get built? [8]

Two. A and C both accept the newest zero point eight, so they share that one. B asks for zero point seven. The two don't fit together, so B gets its own.

That's allowed. But the types from the two versions are different types. That's a common reason for a strange error message, where Rust expects a type, and finds one with the same name.`,(X,at)=>{
  const y=at('Two. A and C');const up=X.up,draw=()=>{[['a','0.8.4'],['b','0.7.3'],['c','0.8.5']].forEach(([n,v],i)=>{const c=X.code(['[dependencies]',`rand = "${v}"`],{x:up?0:110+i*575,y:up?[0,500,250][i]:230,size:up?38:42,w:up?440:550,file:n+'/Cargo.toml',a:.4+i*.2});c.mark(1,`"${v}"`,at(['A and C both','B asks for','A and C both'][i]),INF,['read','accent','read'][i])});if(up){const e=at('so they share'),b=at('so B gets');X.box(610,150,422,160,{a:e,name:'rand 0.8.8',sub:'for a and c',size:50,ss:42,tone:'read'});X.box(610,520,422,160,{a:b,name:'rand 0.7.3',sub:'only for b',size:50,ss:42,tone:'accent'});X.arrow([452,130],[596,200],{a:e+.2,tone:'read'});X.arrow([452,360],[596,260],{a:e+.2,tone:'read'});X.arrow([452,600],[596,600],{a:b+.2,tone:'accent'})}};if(up)X.group([0,0,1032,700],.4,undefined,draw,[110,230]);else draw();X.think(at('How many versions'),y-.2,955);
  const e=at('so they share'),b=at('so B gets');if(!up){X.box(400,640,560,140,{a:e,name:'rand 0.8.8',sub:'for a and c',size:50,ss:42,tone:'read'});X.box(1100,640,560,140,{a:b,name:'rand 0.7.3',sub:'only for b',size:50,ss:42,tone:'accent'});X.arrow([385,470],[560,625],{a:e+.2,tone:'read',vert:true});X.arrow([1535,470],[800,625],{a:e+.2,tone:'read',vert:true});X.arrow([960,470],[1380,625],{a:b+.2,tone:'accent',vert:true})}
  X.text('Same names, but different types: a value from one doesn’t fit the other.',110,up?1000:860,{a:at('But the types from'),size:44,tone:'lamp'});
});
scene('install',{set:'plum',sec:S4,head:'cargo can install programs'},`
Cargo can also install programs. Cargo install ripgrep downloads the code, builds it, and puts the program into a folder called cargo bin. Then you can run it from anywhere, as long as that folder is in your path.

And you can add commands to cargo itself. If there's a program called cargo dash something, then cargo something runs it. That's all there is to it.`,(X,at)=>{
  X.term(['$ cargo install ripgrep','  Installing ripgrep v14.1.1','   Compiling grep v0.3.2','  Installing ~/.cargo/bin/rg'],{y:230,size:44,a:at('Cargo install rip')-.1,step:.7}).hi(3,at('and puts the prog'),at('And you can add'),'read');X.box(1130,280,680,150,{a:at('Then you can run'),name:'rg nobody poem.txt',sub:'from anywhere',size:46,ss:42,tone:'main'});
  X.box(110,680,700,150,{a:at('If there\'s a program'),name:'cargo-something',sub:'a program in your path',size:46,ss:42});X.arrow([830,755],[1090,755],{a:at('then cargo some')-.1});X.box(1110,680,700,150,{a:at('then cargo some'),name:'cargo something',sub:'a new command',size:46,ss:42,tone:'main'});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'Reading boq’s Cargo.toml'},`
With all of that, you can read boq's {Cargo.toml|Cargo dot toml}.

{serde|sir dee} comes with two features: derive, and {rc|R C}. Features are switches. They turn on parts of a crate that you don't get otherwise.

Django signing doesn't come from {crates.io|crates dot I O}. It comes from a git repository, and rev is one exact commit. If something changes over there, boq doesn't get it, until somebody changes this line.

What's under dev dependencies is only there for tests. It never ends up in the real server.

And the lines at the top are for clippy, the tool that looks for bad habits in your code. boq switches two of its warnings off.`,(X,at)=>{
  const rev=X.up?'rev = "39804756…"':'rev = "39804756da0b2aab0a5fc5d4a450df8def5d6c70"';const c=X.code(['[lints.clippy]','too_many_arguments = "allow"','result_large_err = "allow"','','[dependencies]','serde = { version = "1.0.178", features = ["derive", "rc"] }','django-signing = { git = "https://github.com/…/django-signing-rust",',`                   ${rev} }`,'tokio = { version = "1.29.1", features = [ … ] }','','[dev-dependencies]','tower = { version = "0.5.3", features = ["util"] }'],{y:230,size:37,file:'boq/Cargo.toml (shortened)'});c.hi(5,at('serde'),at('Django signing'));c.mark(5,'features = ["derive", "rc"]',at('comes with two'),at('Django signing'));c.hi([6,7],at('Django signing'),at('What\'s under'));c.mark(7,rev,at('and rev is'),at('What\'s under'));c.hi([10,11],at('What\'s under'),at('And the lines'),'read');c.hi([0,1,2],at('And the lines'),INF);
  X.box(1010,300,640,130,{a:at('boq switches two'),name:'2 warnings off',sub:'the rest stay on',mono:false,size:46,ss:40,tone:'main'});
});
scene('recap',{set:'pine',sec:'Chapter 14',head:'What to remember',tail:.8},`
That's chapter fourteen. Build with dash dash release, before you measure anything.

Three slashes make documentation. And the examples in it run as tests.

A version that you've published stays there forever.

And a workspace keeps several packages together, with one lock file, and one target folder.`,(X,at)=>{
  X.recap(['Build with --release before you measure anything.','/// makes documentation, and its examples run as tests.','A published version stays forever. Fix it in the next one.','A workspace shares one Cargo.lock and one target folder.'],[at('Build with dash'),at('Three slashes make'),at('A version that'),at('And a workspace')]);
});
})();
