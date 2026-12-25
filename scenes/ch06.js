(()=>{
chapter({num:6,title:'Enums and pattern matching'});
const S61='6.1  Defining an enum',S62='6.2  The match construct',S63='6.3  if let and let else';
scene('open',{set:'plum',tail:.4},`
Chapter six is about enums. A struct says this and that. An enum says this or that.

We'll define some, meet Option, which replaces null, and then take enums apart with match, if let, and let else.`,(X,at)=>{
  X.title('6','Enums and pattern matching','The Rust Book, Brown University edition');
  [['6.1','Enums and Option','define some'],['6.2','match','apart with match'],['6.3','if let, let else','if let']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('kinds',{set:'plum',sec:S61,head:'One of a fixed set'},`
An IP address is either version four or version six. Never both, and never anything else. An enum writes that down. It's a type with a fixed list of variants.

You name a variant with two colons. Both values have the same type, so one function can accept either of them.`,(X,at)=>{
  const c=X.code(`
enum IpAddrKind {
    V4,
    V6,
}

let four = IpAddrKind::V4;
let six = IpAddrKind::V6;

fn route(ip_kind: IpAddrKind) { … }`,{y:230,size:42,a:at('An enum writes')-.1});c.hi([1,2],at('a fixed list'),at('You name'));c.mark(5,'::V4',at('You name'),at('Both values'));c.mark(6,'::V6',at('You name')+.3,at('Both values'));c.hi(8,at('so one function'));
  X.box(1180,250,630,130,{a:at('An IP address'),name:'IP address',mono:false,size:52});X.box(1180,500,260,170,{a:at('version four'),name:'V4',size:64,tone:'main'});X.text('or',1440,553,{a:at('or version six'),size:50,w:110,align:'center'});X.box(1550,500,260,170,{a:at('or version six')+.2,name:'V6',size:64,tone:'read'});
  X.arrow([1400,392],[1315,480],{a:at('version four'),vert:true});X.arrow([1590,392],[1675,480],{a:at('or version six')+.2,vert:true});
});
scene('data',{set:'plum',sec:S61,head:'Variants can carry data'},`
Each variant can carry its own data, right inside it. And the shapes can differ. Version four holds four small numbers. Version six holds a String. With one struct, that wouldn't fit nearly as well.

Here's an enum with more variety. Quit carries nothing. Move has named fields, like a struct. Write holds a String. And change color holds three numbers. All of them are one type, Message. And just like structs, enums can have methods, in an impl block.`,(X,at)=>{
  const z=at('Here\'s an enum')-.2;
  const c=X.code(`
enum IpAddr {
    V4(u8, u8, u8, u8),
    V6(String),
}

let home = IpAddr::V4(127, 0, 0, 1);
let loopback = IpAddr::V6(String::from("::1"));`,{y:230,size:42,b:z});c.hi(1,at('Version four holds'),at('Version six holds'));c.hi(2,at('Version six holds'),at('With one'));
  X.box(110,790,130,100,{a:at('Version four holds'),b:z,name:'V4',size:46,tone:'main'});X.heap(['127','0','0','1'],{x:260,y:792,cw:110,ch:90,size:44,a:at('Version four holds')+.3,b:z,step:.12});X.box(900,790,130,100,{a:at('Version six holds'),b:z,name:'V6',size:46,tone:'read'});X.heap(['"::1"'],{x:1050,y:792,cw:300,ch:90,size:44,a:at('Version six holds')+.3,b:z});
  const d=X.code(`
enum Message {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
    ChangeColor(i32, i32, i32),
}

impl Message {
    fn call(&self) { … }
}`,{y:230,size:42,a:z+.3});d.show([7,8,9],at('And just like')-.1);
  const T=[['Quit',[],'Quit carries','second'],['Move',['x: 3','y: 7'],'Move has','main'],['Write',['"hi"'],'Write holds','read'],['ChangeColor',['0','160','255'],'And change color','accent']];
  T.forEach(([n,v,w,t],i)=>{const y=236+i*150,W=n.length*25+60;X.box(1010,y,Math.max(150,W),100,{a:at(w),name:n,size:40,tone:t});v.length&&X.heap(v,{x:1010+Math.max(150,W)+22,y:y+2,cw:v.length>2?110:v[0].length*26+50,ch:88,size:40,a:at(w)+.25,step:.1});d.hi(i+1,at(w),i<3?at(T[i+1][2]):at('All of them'))});
  d.hi([7,8,9],at('And just like'),INF,'read');
});
scene('option',{set:'plum',sec:S61,head:'Rust has no null'},`
Many languages have null, a value that means there is no value. The trouble is, almost anything might be null, and you find out when the program breaks. Tony Hoare, who invented it, called it his billion dollar mistake.

Rust has no null. It has an enum called Option, with two variants. Some, which holds a value. And None. The T stands for any type.

So some number is an Option of {i32|i thirty-two}. For a bare None, you have to tell Rust which type it could have held.`,(X,at)=>{
  const z=at('Rust has no null')-.2;
  X.term(['>>> user.name','AttributeError: \'NoneType\' object','has no attribute \'name\''],{y:250,size:42,a:1,step:1.1,b:z,file:'Python'});X.text('“my billion-dollar mistake”',110,640,{a:at('Tony Hoare'),b:z,size:64,tone:'main'});X.text('Tony Hoare, on inventing the null reference',110,730,{a:at('Tony Hoare')+.4,b:z,size:42,bold:400});
  const c=X.code(`
enum Option<T> {
    None,
    Some(T),
}

let some_number = Some(5);
let absent: Option<i32> = None;`,{y:240,size:44,a:z+.3});c.hi(2,at('Some, which'),at('And None'));c.hi(1,at('And None'),at('The T'));c.mark(0,'T',at('The T'),at('So some'));c.mark(2,'(T)',at('The T'),at('So some'));c.hi(5,at('So some'),at('For a bare'));c.hi(6,at('For a bare'));c.mark(6,'Option<i32>',at('which type it'));
  const b=(x,n,a,t)=>{const e=h('div','',`position:absolute;left:${x}px;top:330px;width:330px;height:300px;border-radius:30px;border:9px solid ${TONES[t]};background:rgba(18,19,58,.7)`);X.add(e);X.fade(e,a);X.text(n,x,660,{a,size:54,w:330,align:'center',mono:true,tone:t})};
  b(1070,'Some',at('Some, which'),'read');b(1460,'None',at('And None'),'accent');X.cell('5',150,140,[[at('Some, which')+.4,{x:1160,y:405}]],{size:80});X.text('empty',1460,452,{a:at('And None')+.3,size:46,w:330,align:'center',bold:400});
});
scene('optadd',{set:'plum',sec:S61,head:'You can’t forget to check'},`
Why is that better than null? Because Option of {i8|i eight}, and {i8|i eight}, are different types. Try to add them, and it doesn't compile. Before you can use the number, you have to open the Option, and say what happens if it's empty.

It works the other way too. If a type isn't an Option, you know there's a value. No check needed.`,(X,at)=>{
  const c=X.code(['let x: i8 = 5;','let y: Option<i8> = Some(5);','','let sum = x + y;'],{y:240,size:50});c.mark(0,'i8',at('and i8'));c.mark(1,'Option<i8>',at('Because Option'));c.hi(3,at('Try to add'),at('Before you can'),'accent');
  X.err(['error[E0277]: cannot add `Option<i8>` to `i8`'],{y:640,a:at('it doesn\'t compile'),b:at('Before you can')});
  const f=at('Before you can');c.sub(3,f+.3,'let sum = x + y.unwrap_or(0);');c.hi(3,f+.3,INF,'read');X.verdict(true,'If y is None, use 0',110,650,{a:at('and say what')});
  X.box(1150,250,660,190,{a:at('It works the other'),name:'x: i8',sub:'always a number',size:54,ss:44,tone:'read'});X.box(1150,480,660,190,{a:at('It works the other')+.6,name:'y: Option<i8>',sub:'maybe a number, so check',size:54,ss:44,tone:'main'});
});
scene('match',{set:'pine',sec:S62,head:'match works like a coin sorter'},`
The main tool for opening an enum is match. The book compares it to a coin sorter. A coin rolls along a track, over holes of different sizes, and falls through the first one it fits.

Match does that with patterns. It tries the arms from top to bottom. Each arm has a pattern, an arrow, and some code. The first pattern that fits wins, and its code gives the value of the whole match. So a dime is worth ten.`,(X,at)=>{
  const c=X.code(`
fn value_in_cents(coin: Coin) -> u8 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
        Coin::Quarter => 25,
    }
}`,{y:230,size:38,a:at('Match does that')});
  const x0=X.up?1100:1050,Y=430;X.group([x0-40,310,810,430],at('coin sorter')-.2,undefined,()=>{const bar=h('div','',`position:absolute;left:${x0}px;top:${Y}px;width:770px;height:26px;border-radius:13px;background:#12133A`);X.add(bar);X.fade(bar,at('coin sorter')-.2);
  ['Penny','Nickel','Dime','Quarter'].forEach((n,i)=>{const w=[84,96,120,150][i],x=x0+[60,222,392,580][i];const e=h('div','',`position:absolute;left:${x}px;top:${Y-1}px;width:${w}px;height:28px;background:#12856c`);X.add(e);X.fade(e,at('over holes')+i*.15);X.text(n,x-60,Y+260,{a:at('over holes')+i*.15,size:38,w:w+120,align:'center'})});
  const coin=h('div','tile','width:112px;height:112px;border-radius:50%;font-size:48px;background:linear-gradient(160deg,#ffdf80,#FFC933 60%);box-shadow:0 0 0 8px #a17c12 inset','10');
  X.add(coin);const r=at('A coin rolls'),f=at('and falls through'),r2=at('It tries the arms'),f2=at('The first pattern that');
  X.put(coin,[[r-.3,{x:x0-40,y:Y-112,r:0}],[r,{x:x0+396,y:Y-112,r:360},f-r],[f+.05,{x:x0+396,y:Y+120,r:360},.5],[r2-.8,{o:0},.3],[r2-.4,{x:x0-40,y:Y-112,r:0},.01],[r2-.38,{o:1},.2],[r2,{x:x0+396,y:Y-112,r:360},f2-r2],[f2+.05,{x:x0+396,y:Y+120,r:360},.5]])});const r2=at('It tries the arms'),f2=at('The first pattern that');
  const st=(f2-r2)/3;c.hi(2,r2,r2+st);c.hi(3,r2+st,r2+2*st);c.hi(4,r2+2*st,INF,'read');c.mark(4,'Coin::Dime',at('Each arm has a'),at('an arrow'));c.mark(4,'=>',at('an arrow'),at('and some code'));c.mark(4,'10',at('and some code'),at('The first pattern'));c.mark(4,'10',at('gives the value'));
  X.text('10 cents',1050,840,{a:at('So a dime'),size:64,w:770,align:'center',tone:'main'});
});
scene('bind',{set:'pine',sec:S62,head:'Patterns can pull data out'},`
For ten years, US quarters came in a different design for each state. So let this variant carry the state. In the pattern we write a name, state. When a quarter matches, the name is bound to the data inside, and the arm can use it.

It's the same with Option. This function adds one, if there's a number. Some of i matches Some of five. So i is five, and we get Some of six. And None stays None.`,(X,at)=>{
  const z=at('It\'s the same')-.2;
  const c=X.code(`
match coin {
    Coin::Penny => 1,
    Coin::Quarter(state) => {
        println!("State quarter from {state:?}!");
        25
    }
    // …
}`,{y:240,size:36,b:z});c.hi(2,at('In the pattern'),at('and the arm'));c.mark(2,'state',at('a name, state'));c.mark(3,'{state:?}',at('and the arm can'));
  X.box(1390,250,420,120,{a:at('let this variant'),b:z,name:'Coin::Quarter',size:42,tone:'main'});X.cell('Alaska',260,100,[[at('let this variant')+.3,{x:1470,y:400}],[at('is bound to'),{x:1550,y:640,lift:0},.8],[z,{o:0},.3]],{size:46});X.text('state =',1270,664,{a:at('is bound to')+.3,b:z,mono:true,size:44,w:260,align:'right'});
  const d=X.code(`
fn plus_one(x: Option<i32>) -> Option<i32> {
    match x {
        None => None,
        Some(i) => Some(i + 1),
    }
}

plus_one(Some(5));
plus_one(None);`,{y:240,size:42,a:z+.3});d.hi(7,at('Some of i matches'),at('And None stays'));d.hi(3,at('Some of i matches'),at('And None stays'),'read');d.mark(3,'i',at('So i is five'),at('And None stays'));d.hi([2,8],at('And None stays'),INF,'read');
  X.text('i = 5',1330,360,{a:at('So i is five'),size:64,mono:true,w:480,tone:'main'});X.text('Some(6)',1330,460,{a:at('and we get'),size:64,mono:true,w:480,tone:'read'});X.text('None',1330,700,{a:at('And None stays')+.4,size:64,mono:true,w:480});
});
scene('all',{set:'pine',sec:S62,head:'Every case must be handled'},`
Here's what makes match so useful. Leave out None, and it doesn't compile. Non-exhaustive patterns: None not covered. Rust knows the full list of variants, so it can tell you what you forgot.

If only a few values matter, end with a catch-all. A plain name, like other, matches anything, and gives you the value. An underscore matches anything too, but throws the value away. And if nothing should happen, return the unit value, an empty pair of parentheses.`,(X,at)=>{
  const z=at('If only a few')-.2;
  const c=X.code(`
match x {
    Some(i) => Some(i + 1),
    // None => ?
}`,{y:240,size:50,b:z});c.show(2,at('Leave out None'));c.hi(2,at('Leave out None'),z,'accent');
  X.err(['error[E0004]: non-exhaustive patterns: `None` not covered'],{y:636,a:at('Non-exhaustive')-.1,b:z});[['Some(i)','handled','read'],['None','missing','accent']].forEach(([n,s,t],i)=>X.box(110+i*460,800,430,150,{a:at('knows the full')+i*.4,b:z,name:n,sub:s,tone:t,size:46,ss:38}));
  const d=X.code(['match dice_roll {','    3 => add_fancy_hat(),','    7 => remove_fancy_hat(),','    other => move_player(other),','}'],{y:240,size:50,a:z+.3});
  d.hi([1,2],at('a few values'),at('A plain name'));d.hi(3,at('A plain name'),INF);d.sub(3,at('An underscore'),'    _ => reroll(),');d.sub(3,at('return the unit'),'    _ => (),');
  [['other','matches the rest, keeps the value','A plain name'],['_','matches the rest, ignores the value','An underscore'],['_ => ()','matches the rest, does nothing','return the unit']].forEach(([n,s,w],i)=>{X.text(n,110,710+i*88,{a:at(w),mono:true,size:46,w:300,tone:'main'});X.text(s,400,710+i*88,{a:at(w)+.1,size:46,bold:400,w:1300})});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'Add an event, get a to-do list'},`
In a real project, this is worth a lot. In boq, Zulip's Rust server, events are variants of an enum. One function decides whether a client wants an event, and it does that with a match. Add a new variant, and this match stops compiling, until somebody decides what should happen with it.

But watch out for the underscore. Further down, a second match looks at events by name, and it ends with: underscore, true. That one never complains. A new event name slips through, and nobody gets reminded.`,(X,at)=>{
  const z=at('But watch out')-.2;
  const c=X.code(`
match event {
    ClientEvent::Special(SpecialClientEvent::Message { .. }) => …,
    ClientEvent::Special(SpecialClientEvent::UpdateMessage { .. }) => …,
    ClientEvent::Special(SpecialClientEvent::DeleteMessage { .. }) => …,
    ClientEvent::Special(SpecialClientEvent::CustomProfileFields { .. }) => …,
    // …
}`,{y:230,size:36,file:'boq/src/queues.rs, accepts_event (shortened)',b:z});c.hi([1,2,3,4],at('events are variants'),at('Add a new'));
  X.err(['error[E0004]: non-exhaustive patterns: … not covered'],{y:800,a:at('stops compiling'),b:z});X.text('Somebody has to decide what the new event does.',110,915,{a:at('until somebody'),b:z,size:44,tone:'main',w:1300});
  const d=X.code(`
match r#type.as_str() {
    "muted_topics" => !self.accepts_type("user_topic"),
    // …
    _ => true,
}`,{y:230,size:42,file:'the same function, further down (shortened)',a:z+.3});d.hi(3,at('underscore, true'),INF,'accent');X.verdict(false,'A new name is accepted, silently',110,720,{a:at('That one never')});
});
scene('own',{set:'pine',sec:S62,head:'Does match move, or only look?'},`
Matching has one trap with ownership. This Option holds a String. With an underscore inside Some, nothing is taken out, and we can print the Option afterwards.

Now give it a name, s. The String moves into s. The Option has lost its content, so printing it fails.

If you only want to look, match on a reference. Put an ampersand in front, and s becomes a reference too. Rust passes the borrow down for you.`,(X,at)=>{
  const m=at('Now give it'),r=at('If you only');
  const c=X.code(['let opt = Some(String::from("Hello"));','match opt {','    Some(_) => println!("Some!"),','    None => println!("None!"),','};','println!("{opt:?}");'],{y:240,size:44});
  c.mark(2,'_',at('With an underscore'),m-.3);c.hi(5,at('and we can print'),m,'read');c.sub(2,m+.2,'    Some(s) => println!("Some: {s}"),');c.hi(2,m+.2,r);c.hi(5,at('so printing it'),r,'accent');c.sub(1,at('Put an ampersand'),'match &opt {');c.hi(1,at('Put an ampersand'),INF,'read');c.hi(5,at('Rust passes'),INF,'read');
  const p=X.perms(['opt'],{x:1250,y:240,s:104,nw:150,gap:36});p.set(0,'RO',.6);p.set(0,'',at('The String moves')+.3);p.set(0,'RO',r+.2);p.set(0,'R',at('Put an ampersand')+.3);
  const o=X.box(1250,480,250,190,{name:'opt',sub:'Some( )',size:40,ss:38});X.cell('"Hello"',220,84,[[.6,{x:1265,y:690}],[at('The String moves'),{x:1590,y:690,lift:60},.8],[r+.1,{x:1265,y:690,lift:60},.8]],{size:42,tone:'main'});X.box(1575,480,250,190,{a:m+.3,name:'s',sub:'',size:46});
  X.err(['error[E0382]: borrow of partially moved value: `opt`'],{y:800,a:at('so printing it'),b:r});X.verdict(true,'Compiles. s is a &String',110,800,{a:at('Rust passes')});
});
scene('iflet',{set:'clay',sec:S63,head:'if let: when one case matters'},`
When only one variant matters, a full match is a lot of typing. If let says the same thing in less. If the value fits the pattern, run this block. Otherwise, do nothing. You can add an else as well.

What you give up is the check that every case is handled. So choose. If let is shorter, and match is stricter.`,(X,at)=>{
  X.code(['match config_max {','    Some(max) => println!("Max is {max}"),','    _ => (),','}'],{y:240,size:46}).hi(2,at('a lot of typing'),at('If let says'));
  const c=X.code(['if let Some(max) = config_max {','    println!("Max is {max}");','}'],{y:610,size:46,a:at('If let says')-.1});c.mark(0,'Some(max)',at('If the value fits'),at('Otherwise'));c.hi(1,at('run this block'),at('Otherwise'));
  X.box(1430,250,380,190,{a:at('and match is'),name:'match',sub:'checks every case',size:56,ss:40,tone:'read'});X.box(1430,620,380,190,{a:at('If let is shorter'),name:'if let',sub:'one case, shorter',size:56,ss:40,tone:'main'});
});
scene('quiz',{set:'clay',sec:S63,head:'Does this compile?'},`
Your turn. We print the name inside the if let, and then print the whole Option. Does this compile? [3.5]

No. If let moves, exactly like match does. The String went into n, and it was dropped at the end of the block. Write ampersand name, and it works.`,(X,at)=>{
  const c=X.code(['let name = Some(String::from("Ada"));','if let Some(n) = name {','    println!("{n}");','}','println!("{name:?}");'],{y:240,size:50});X.think(at('Does this compile'),at('No.')-.2,900);
  const f=at('Write ampersand');c.mark(1,'n',at('went into n'),f-.2);c.hi(3,at('and it was dropped'),f);c.hi(4,at('No.'),f,'accent');X.err(['error[E0382]: borrow of partially moved value: `name`'],{y:760,a:at('No.')+.3,b:f});c.sub(1,f+.2,'if let Some(n) = &name {');c.hi(1,f+.2,INF,'read');X.verdict(true,'Compiles',110,770,{a:at('and it works')});
});
scene('letelse',{set:'clay',sec:S63,head:'let else keeps the main story on the left'},`
Often you want to pull a value out, or leave the function early. That's let else. If the pattern fits, state is available from here on, without any extra nesting. If it doesn't fit, the else block runs, and that block has to leave. With a return, for example.

So the normal path runs straight down, and the odd case is out of the way at the top.`,(X,at)=>{
  const c=X.code(`
fn describe(coin: Coin) -> Option<String> {
    let Coin::Quarter(state) = coin else {
        return None;
    };

    if state.existed_in(1900) {
        Some(format!("{state:?} is pretty old"))
    } else {
        Some(format!("{state:?} is newer"))
    }
}`,{y:230,size:42});c.mark(1,'Coin::Quarter(state)',at('If the pattern fits'),at('If it doesn\'t'));c.hi([5,6,7,8,9],at('state is available'),at('If it doesn\'t'),'read');c.hi(2,at('the else block'),at('So the normal'),'accent');
  X.arrow([1420,300],[1420,740],{a:at('So the normal'),vert:true,tone:'read',wd:12});X.text('the normal path',1460,480,{a:at('So the normal')+.3,size:44,w:360,tone:'read'});X.arrow([1180,356],[1420,356],{a:1e8});X.text('leave early',1460,320,{a:at('and the odd case'),size:44,w:360,tone:'accent'});
});
scene('recap',{set:'clay',sec:'Chapter 6',head:'What to remember',tail:.8},`
That's chapter six. An enum is one of a fixed set of variants, and each can carry its own data.

Option replaces null. You deal with None before you can use the value.

Match covers every case, so a new variant shows you all the places to update. An underscore switches that off.

And matching can move the data out. Match on a reference if you only want to look.`,(X,at)=>{
  X.recap(['An enum is one of a fixed set of variants, each with its own data.','Option replaces null. Handle None before you use the value.','match covers every case. An underscore switches that check off.','Matching can move data out. Match on a reference to only look.'],[at('An enum is one'),at('Option replaces'),at('Match covers'),at('And matching')]);
});
})();
