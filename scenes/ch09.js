(()=>{
chapter({num:9,title:'Error handling'});
const S91='9.1  panic!',S92='9.2  Result',S93='9.3  Panic or not?';
scene('open',{set:'clay',tail:.4},`
Chapter nine is about things going wrong.

Rust sorts errors into two groups. Some mean there's a bug, like reading past the end of a list. Then the program panics. Others are just part of life, like a file that isn't there. Then a function returns a Result.

What Rust doesn't have is exceptions. When a function can fail, you see it in the type that it returns.`,(X,at)=>{
  X.title('9','Error handling','The Rust Book, Brown University edition');
  [['9.1','panic!','Then the program'],['9.2','Result','Then a function'],['9.3','Which one, when?','What Rust doesn\'t']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('panic',{set:'clay',sec:S91,head:'A panic stops the program'},`
A panic means: something is so wrong that it makes no sense to go on. The program prints a message, cleans up, and quits.

You can cause one yourself, with the panic macro. More often it comes from code that you called. Here, we ask a list of three for element ninety-nine. In C, you'd get whatever happens to be in memory at that spot, and that's how security holes are made. Rust stops instead.`,(X,at)=>{
  const z=at('More often it'),c=X.code(['fn main() {','    panic!("crash and burn");','}'],{y:230,size:48,a:.4,b:z});c.hi(1,at('with the panic'),z);
  X.term(['thread \'main\' panicked at src/main.rs:2:5:','crash and burn'],{y:560,size:42,a:at('The program prints'),b:z});
  X.code(['fn main() {','    let v = vec![1, 2, 3];','    v[99];','}'],{y:230,size:48,a:z+.3}).hi(2,at('for element'),INF,'accent');
  X.term(['thread \'main\' panicked at src/main.rs:3:6:','index out of bounds: the len is 3 but the index is 99'],{y:615,size:42,a:at('for element')+.6});
  X.heap('123',{x:1130,y:330,cw:110,ch:110,size:54,a:z+.4});X.box(1540,330,270,110,{a:at('whatever happens'),name:'???',size:50,tone:'accent'});X.arrow([1490,385],[1530,385],{a:at('In C, you\'d'),d:.3,tone:'accent'});X.text('v[99]',1540,460,{a:at('In C, you\'d'),mono:true,size:44,w:270,align:'center',tone:'accent'});
  X.verdict(true,'Rust stops instead',110,890,{a:at('Rust stops instead')});
});
scene('trace',{set:'clay',sec:S91,head:'How to read a backtrace'},`
The message tells you where it panicked. To see how the program got there, run it again with {RUST_BACKTRACE|rust backtrace} set to one. Now you get a list of the functions that were running, with the newest on top.

Most of those lines are inside Rust itself. Read down from the top, until you find a file that you wrote. Start looking there.`,(X,at)=>{
  const c=X.code(['$ RUST_BACKTRACE=1 cargo run','thread \'main\' panicked at src/main.rs:3:6:','index out of bounds: the len is 3 but the index is 99','stack backtrace:','   0: rust_begin_unwind','   1: core::panicking::panic_fmt','   2: core::panicking::panic_bounds_check','   3: <usize as SliceIndex<[T]>>::index','   …','   6: panic::main','             at ./src/main.rs:3:6'],{y:230,size:40,file:'Terminal'});
  c.show([0],at('run it again'));c.show([1,2],.5);c.show([3,4,5,6,7,8,9,10],at('Now you get'));c.mark(0,'RUST_BACKTRACE=1',at('run it again')+.4,at('Now you get'));c.hi([4,5,6,7,8],at('Most of those'),at('Read down'),'sky');c.hi([9,10],at('until you find'),INF,'read');
  X.arrow([1480,540],[1480,800],{a:at('Read down'),vert:true,tone:'main',wd:12,d:1.4});X.text('newest on top',1520,520,{a:at('with the newest'),size:42,w:300});X.text('your file',1520,780,{a:at('until you find'),size:42,w:300,tone:'read'});
});
scene('result',{set:'cobalt',sec:S92,head:'It worked, or it didn’t'},`
Most problems aren't worth stopping for. If a file is missing, maybe you just create it. So a function that can fail returns a Result.

Result is an enum with two variants. Ok holds the value you wanted. Err holds an error that says what went wrong. The T and the E stand for the types of those two. Opening a file gives you either a File, or an {io::Error|I O error}.`,(X,at)=>{
  const c=X.code(`
enum Result<T, E> {
    Ok(T),
    Err(E),
}

let f: Result<File, io::Error> =
    File::open("hello.txt");`,{y:230,size:46,a:at('Result is an enum')});c.hi(1,at('Ok holds'),at('Err holds'),'read');c.hi(2,at('Err holds'),at('The T and'),'accent');c.mark(0,'T, E',at('The T and'),at('Opening a file'));c.mark(5,'File',at('a File, or'),INF,'read');c.mark(5,'io::Error',at('or an io::Error'),INF,'accent');
  X.box(1180,230,630,110,{a:.5,name:'File::open("hello.txt")',size:40});X.arrow([1330,350],[1330,470],{a:at('Ok holds'),vert:true,tone:'read'});X.arrow([1660,350],[1660,470],{a:at('Err holds'),vert:true,tone:'accent'});
  X.box(1180,480,300,190,{a:at('Ok holds')+.2,name:'Ok',sub:'the file',size:64,ss:42,tone:'read'});X.box(1510,480,300,190,{a:at('Err holds')+.2,name:'Err',sub:'what went wrong',size:64,ss:38,tone:'accent'});
});
scene('match',{set:'cobalt',sec:S92,head:'Handle it with match'},`
A Result is an enum, so match can open it. If it's Ok, we take the file out, and carry on.

If it's Err, we can look at the kind of error. Was the file not found? Then create it. Was it something else, such as no permission? Then give up, with a panic. You decide, case by case.`,(X,at)=>{
  const c=X.code(`
let file = match File::open("hello.txt") {
    Ok(file) => file,
    Err(error) => match error.kind() {
        ErrorKind::NotFound => File::create("hello.txt").unwrap(),
        _ => panic!("Problem opening the file: {error:?}"),
    },
};`,{y:230,size:40});c.hi(1,at('If it\'s Ok'),at('If it\'s Err'),'read');c.hi(2,at('If it\'s Err'),at('Was the file'));c.mark(2,'error.kind()',at('at the kind of'),at('Was the file'));c.hi(3,at('Was the file'),at('Was it something'),'read');c.hi(4,at('Was it something'),INF,'accent');
  [['it’s there','use it','If it\'s Ok','read'],['not found','create it','Was the file','main'],['anything else','stop','Was it something','accent']].forEach(([a,b,w,t],i)=>X.box(110+i*580,740,550,170,{a:at(w),name:a,sub:b,mono:false,size:50,ss:44,tone:t}));
});
scene('unwrap',{set:'cobalt',sec:S92,head:'unwrap and expect'},`
There are two shortcuts you'll see everywhere. Unwrap says: give me the value, and if there's an error, panic. Expect does the same, but with a message that you write.

Prefer expect. Use the message to say why you were sure this would work. If it ever fails, that sentence is the first clue.

And when you read other people's code, slow down at each unwrap. Ask yourself: can this really never fail?`,(X,at)=>{
  const c=X.code(['let f = File::open("hello.txt").unwrap();','','let f = File::open("hello.txt")','    .expect("hello.txt should be included in this project");'],{y:230,size:46});c.mark(0,'.unwrap()',at('Unwrap says'),at('Expect does'));c.mark(3,'.expect(',at('Expect does'),at('Use the message'));c.mark(3,'"hello.txt should be included in this project"',at('Use the message'),at('And when you'));c.mark(0,'.unwrap()',at('slow down at each'),INF,'accent');
  X.term(['thread \'main\' panicked at src/main.rs:6:10:','hello.txt should be included in this project:','Os { code: 2, kind: NotFound,','     message: "No such file or directory" }'],{y:610,size:40,a:at('If it ever fails'),step:.2});X.text('Can this really\nnever fail?',1300,680,{a:at('can this really'),size:58,tone:'main',w:510});
});
scene('prop',{set:'cobalt',sec:S92,head:'Pass the error to whoever called you'},`
Often a function shouldn't decide what to do about an error. It doesn't know enough. Maybe the caller wants to try again, or ask the user. So the function hands the error back.

Written out in full, it looks like this. We open the file. If that fails, return the error right away. We read the text. If that fails, return the error. It works. But the interesting part gets lost between all the matches.`,(X,at)=>{
  const c=X.code(`
fn read_username() -> Result<String, io::Error> {
    let mut file = match File::open("hello.txt") {
        Ok(file) => file,
        Err(e) => return Err(e),
    };
    let mut username = String::new();
    match file.read_to_string(&mut username) {
        Ok(_) => Ok(username),
        Err(e) => Err(e),
    }
}`,{y:230,size:40,a:.4});c.mark(0,'Result<String, io::Error>',at('So the function hands'),at('Written out'));c.hi(1,at('We open the file'),at('If that fails, return the error right'));c.hi(3,at('If that fails, return the error right'),at('We read the text'),'accent');c.hi(6,at('We read the text'),at('If that fails',0,2));c.hi(8,at('If that fails',0,2),at('It works'),'accent');c.only([1,6],at('But the interesting'));
  X.box(1430,250,380,120,{a:.7,name:'the caller',mono:false,size:46});X.arrow([c.r+14,464],[1620,388],{a:at('So the function hands'),tone:'accent',vert:false,hv:true});X.text('retry? ask the user?\nlog it and go on?',1430,390,{a:at('Maybe the caller'),b:at('So the function hands'),size:40,bold:400,w:390});
});
scene('q',{set:'cobalt',sec:S92,head:'The question mark does all of that'},`
This is so common that it has its own sign: a question mark. You put it after a Result.

If it's Ok, the value comes out, and the next line runs. If it's Err, the function returns, right there, with that error. The same function is now four lines. And you can chain the calls, too.

So when you read Rust, look for the question marks. Every one of them is a place where the function may leave early.`,(X,at)=>{
  const c=X.code(`
fn read_username() -> Result<String, io::Error> {
    let mut file = File::open("hello.txt")?;
    let mut username = String::new();
    file.read_to_string(&mut username)?;
    Ok(username)
}`,{y:230,size:40,a:.4});const e=at('So when you read');c.mark(1,'?',at('a question mark'),e);c.hi([1,2,3,4],at('is now four lines'),at('And you can chain'),'read');
  const [qx,qy]=c.pos(1,'?'),[px,py]=c.pos(3,'?');X.box(1480,250,330,110,{a:at('If it\'s Err'),name:'return Err(e)',size:34,tone:'accent'});X.arrow([qx+30,qy],[1470,310],{a:at('If it\'s Err')+.1,tone:'accent'});X.arrow([px+30,py],[1560,372],{a:e+.6,tone:'accent',hv:true});c.mark(1,'?',e+.2,INF,'accent');c.mark(3,'?',e+.5,INF,'accent');
  X.code(['File::open("hello.txt")?.read_to_string(&mut username)?;'],{y:680,size:44,a:at('And you can chain')});X.text('Ok: the value comes out, go on',110,840,{a:at('If it\'s Ok'),size:46,tone:'read',w:900});X.text('Err: leave the function now',1010,840,{a:at('If it\'s Err'),size:46,tone:'accent',w:800});
});
scene('where',{set:'cobalt',sec:S92,head:'Where the question mark works'},`
The question mark returns an error, so it only works in a function that can return one. A plain main can't. This doesn't compile.

But you're allowed to give main a Result. Box dyn Error means: any kind of error.

It also works with Option. Then it means: if this is None, return None now. Here, an empty text has no first line, so the function stops at the question mark.`,(X,at)=>{
  const z=at('It also works')-.2,k=at('But you\'re allowed');
  const c=X.code(['fn main() {','    let f = File::open("hello.txt")?;','}'],{y:230,size:46,b:z,w:1230});c.hi(1,at('This doesn\'t'),k,'accent');X.err(['error[E0277]: the `?` operator can only be used in a function','that returns `Result` or `Option`'],{y:560,a:at('This doesn\'t')+.2,b:k});
  c.sub(0,k+.2,'fn main() -> Result<(), Box<dyn Error>> {');c.sub(2,k+.2,'    Ok(()) }');c.hi(0,k+.2,INF,'read');c.mark(0,'Box<dyn Error>',at('Box dyn Error'));X.verdict(true,'Compiles',110,570,{a:k+.7,b:z});
  const d=X.code(['fn last_char_of_first_line(text: &str) -> Option<char> {','    text.lines().next()?.chars().last()','}'],{y:230,size:46,a:z+.3});d.mark(1,'next()?',at('if this is None'));X.box(110,560,800,150,{a:at('It also works')+1,name:'"hi there\\nbye"',sub:'Some(\'e\')',size:46,ss:46,tone:'read'});X.box(1010,560,800,150,{a:at('an empty text'),name:'""',sub:'None',size:46,ss:46,tone:'accent'});
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'Two question marks in one line'},`
Here's a real line from boq, the Rust server that Zulip is building. There are two question marks in it. The first belongs to {from_str|from stir}, which reads the JSON. If the JSON is broken, we leave there. The second belongs to process notice.

Those are two different types of error. But look at the top. This function promises an App error. That works because the question mark also converts. It calls a trait called From, and boq says: turn any ordinary error into an App error. At the end, that becomes a response with status five hundred.`,(X,at)=>{
  const c=X.code(`
pub async fn post_notify_tornado(…) -> Result<Response, AppError> {
    // …
    process_notice(&state, serde_json::from_str(&data)?)?;
    Ok(json_success(()).into_response())
}`,{y:230,size:38,file:'boq/src/handlers.rs'});c.hi(2,at('There are two'),at('Those are two'));c.mark(2,'serde_json::from_str(&data)?',at('The first belongs'),at('The second belongs'));c.mark(2,')?;',at('The second belongs'),at('Those are two'));c.mark(0,'AppError',at('This function promises'),INF,'read');
  const d=X.code(['impl<E: Into<anyhow::Error>> From<E> for AppError {','    fn from(err: E) -> Self { Self(err.into()) }','}'],{y:665,size:36,file:'boq/src/app_error.rs',a:at('It calls a trait')});d.mark(0,'From<E> for AppError',at('and boq says'));
  X.box(1390,665,420,96,{a:at('Those are two'),name:'JSON error',mono:false,size:40,tone:'accent'});X.box(1390,777,420,96,{a:at('Those are two')+.3,name:'any other error',mono:false,size:40,tone:'accent'});X.box(1390,900,420,96,{a:at('At the end'),name:'500 response',mono:false,size:40,tone:'main'});
});
scene('quiz',{set:'cobalt',sec:S92,head:'How often does it print “parsed”?'},`
Your turn. The function reads a number from a text, and doubles it. We call it twice, with the digit four, and with the word four. How often do you see the word parsed? [4]

Once. For the digit, parse gives Ok, so we get past the question mark, and the answer is eight. The word isn't a number. So the function leaves at the question mark, and never reaches the next line.`,(X,at)=>{
  const c=X.code(`
fn double(s: &str) -> Result<i32, ParseIntError> {
    let n: i32 = s.parse()?;
    println!("parsed");
    Ok(n * 2)
}

fn main() {
    println!("{:?}", double("4"));
    println!("{:?}", double("four"));
}`,{y:230,size:38,a:.4});c.hi(7,at('with the digit'),at('and with the word'));c.hi(8,at('and with the word'),at('How often do'));X.think(at('How often do'),at('Once.')-.2,955);
  c.hi([2,3,7],at('For the digit'),at('The word isn\'t'),'read');c.hi([1,8],at('The word isn\'t'),INF,'accent');X.term(['parsed','Ok(8)','Err(ParseIntError {','  kind: InvalidDigit','})'],{x:1365,y:560,w:445,size:30,a:at('Once.'),step:.1,file:'Output'});
});
scene('which',{set:'pine',sec:S93,head:'Panic, or return a Result?'},`
So which one should you use? When in doubt, return a Result. Your caller can always turn that into a panic. But it can't undo yours.

A panic is fine in examples and first drafts. It's right in tests, because that's how a test fails. It's fine when you know something the compiler can't, like an address you typed in yourself. Then say so with expect. And it's right when somebody has broken a promise that your code depends on. That's a bug, so make it loud.`,(X,at)=>{
  X.box(110,235,820,100,{a:at('When in doubt'),name:'Return a Result',mono:false,size:50,tone:'read'});['the default','a missing file, bad input','the caller decides'].forEach((s,i)=>X.text(s,140,370+i*84,{a:at(['When in doubt','When in doubt','Your caller can'][i])+.3+i*.2,size:44,bold:400,w:790}));
  X.box(990,235,820,100,{a:at('A panic is fine'),name:'Panic',mono:false,size:50,tone:'accent'});[['examples and first drafts','in examples'],['tests','It\'s right in tests'],['you know it can’t fail: expect("why")','It\'s fine when'],['a broken promise: a bug','And it\'s right when']].forEach(([s,w],i)=>X.text(s,1020,370+i*84,{a:at(w),size:44,bold:400,w:790}));
  X.code(['let home: IpAddr = "127.0.0.1"','    .parse()','    .expect("Hardcoded IP address should be valid");'],{y:730,size:40,a:at('like an address')}).hi(2,at('Then say so'),INF,'read');
});
scene('lock',{set:'pine',sec:'In Zulip’s boq',head:'An unwrap that belongs there'},`
You'll see this line all over boq. It takes the lock on the event queues, and then calls unwrap. Is that careless? No. Taking a lock only fails when another thread panicked while it was holding it. Then the queues may be half changed, and nobody should trust them. So this one should panic, too.

When boq starts up, it does something else. With context adds a few words to an error, and the question mark passes it on. So the log says: failed to load secrets. And not only: file not found.`,(X,at)=>{
  const c=X.code(['let mut queues = state.queues.lock().unwrap();'],{y:230,size:44,file:'boq/src/notice.rs'});c.mark(0,'.lock()',at('It takes the lock'),at('and then calls'));c.mark(0,'.unwrap()',at('and then calls'));const z=at('When boq starts');
  X.box(110,440,640,130,{a:at('another thread panicked'),b:z,name:'another thread',sub:'panicked while holding the lock',mono:false,size:42,ss:36,tone:'accent'});X.arrow([770,505],[900,505],{a:at('Then the queues'),b:z,d:.4});X.box(920,440,560,130,{a:at('Then the queues'),b:z,name:'the queues',sub:'maybe half changed',mono:false,size:42,ss:36});
  const d=X.code(['Secrets::load(&args.secrets_file)','    .with_context(|| "failed to load secrets")?;'],{y:435,size:44,file:'boq/src/main.rs',a:z+.3});d.mark(1,'.with_context(|| "failed to load secrets")',at('With context adds'),at('and the question mark'));d.mark(1,'?',at('and the question mark'));
  X.term(['Error: failed to load secrets','','Caused by:','    No such file or directory (os error 2)'],{y:705,size:34,a:at('So the log says'),step:.15,file:'Output'});
});
scene('guess',{set:'pine',sec:S93,head:'Put the check in a type'},`
Checking the same thing in every function is tiring, and one day somebody forgets. So do it once, in a type.

A Guess can only be made with new. And new refuses anything outside of one to a hundred. The field is private, so nobody can get around that. From then on, any function that takes a Guess knows that the number is fine. It doesn't have to look.`,(X,at)=>{
  const c=X.code(`
pub struct Guess {
    value: i32,
}

impl Guess {
    pub fn new(value: i32) -> Guess {
        if value < 1 || value > 100 {
            panic!("Must be 1 to 100, got {value}.");
        }
        Guess { value }
    }
    pub fn value(&self) -> i32 { self.value }
}`,{y:226,size:36});c.hi(5,at('A Guess can only'),at('And new refuses'));c.hi([6,7,8],at('And new refuses'),at('The field is'),'accent');c.hi(1,at('The field is'),at('From then on'));c.hi(11,at('From then on'),INF,'read');
  X.cell('250',190,120,[[at('And new refuses'),{x:1370,y:240}],[at('And new refuses')+1.2,{x:1370,y:240,r:-14,g:1}]],{size:54,tone:'accent'});X.text('panic',1590,270,{a:at('And new refuses')+1.2,size:48,tone:'accent',w:220});X.cell('42',190,120,[[at('From then on'),{x:1370,y:440}]],{size:54,tone:'read'});X.text('a Guess',1590,470,{a:at('From then on')+.2,size:48,tone:'read',w:220});
  X.code(['fn play(g: Guess) {','    // …','}'],{x:1370,y:630,size:32,a:at('any function that')});X.text('no check needed',1370,860,{a:at('It doesn\'t have to'),size:44,w:440,tone:'read'});
});
scene('recap',{set:'pine',sec:'Chapter 9',head:'What to remember',tail:.8},`
That's chapter nine. A panic is for bugs, for things that should never happen.

A Result is for things that can go wrong on a normal day.

The question mark takes the value out, or returns the error right away.

And expect says why you were sure. Look twice at every unwrap.`,(X,at)=>{
  X.recap(['A panic is for bugs, for things that should never happen.','A Result is for things that go wrong on a normal day.','? takes the value out, or returns the error right away.','expect says why you were sure. Look twice at every unwrap.'],[at('A panic is for'),at('A Result is for'),at('The question mark takes'),at('And expect says')]);
});
})();
