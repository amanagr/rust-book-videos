(()=>{
chapter({num:11,title:'Writing automated tests'});
const S1='11.1  Writing tests',S2='11.2  Running tests',S3='11.3  Where tests live';
scene('open',{set:'plum',tail:.4},`
Chapter eleven is about tests.

The compiler checks your types and your borrows. But it can't know what you meant. A function called add two can add three, and Rust will be perfectly happy with it. So you write that down in a test.

We'll write a few of them, then run them, and then see where they live in a project.`,(X,at)=>{
  X.title('11','Writing automated tests','The Rust Book, Brown University edition');
  [['11.1','Write them','We\'ll write'],['11.2','Run them','then run them'],['11.3','Where they live','see where they']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('first',{set:'plum',sec:S1,head:'A test is a function'},`
A test is an ordinary function, with a line above it that says: test. Inside, it runs some code, and checks what came out.

Cargo test finds all of these functions, runs each one, and tells you which ones passed. If you make a new library with cargo, it already has one like this in it. So you can start by changing that one.`,(X,at)=>{
  const z=at('Cargo test finds');
  const c=X.code(`
pub fn add(left: u64, right: u64) -> u64 {
    left + right
}

#[test]
fn it_works() {
    let result = add(2, 2);
    assert_eq!(result, 4);
}`,{y:230,size:44,b:z-.1});c.hi(4,at('with a line above'),at('Inside, it runs'));c.hi(6,at('Inside, it runs'),at('and checks'),'read');c.hi(7,at('and checks'),z,'read');X.text('run the code',1330,c.ly(6)-28,{a:at('Inside, it runs'),b:z-.1,size:46,tone:'read',w:480});X.text('check the result',1330,c.ly(7)-28,{a:at('and checks'),b:z-.1,size:46,tone:'read',w:480});
  X.code(['#[test]','fn it_works() {','    let result = add(2, 2);','    assert_eq!(result, 4);','}'],{y:230,size:44,a:z+.2});
  X.term(['$ cargo test','running 1 test','test it_works ... ok','','test result: ok. 1 passed; 0 failed'],{y:640,size:38,a:z+.3,step:.55});
});
scene('assert',{set:'plum',sec:S1,head:'assert! says: this must be true'},`
The simplest check is called assert. You give it something that has to be true.

Here's the rectangle from chapter five, with a method that asks: would the other one fit inside me? The test makes a big one and a small one. The small one must fit into the big one. The other way around, it must not. That's what the exclamation mark says.

Now somebody mixes up a sign. Less than, instead of greater than. The compiler is still happy, because the types are fine. But the test isn't. It fails, and it tells you which check it was.`,(X,at)=>{
  const f=at('Now somebody');
  const c=X.code(['fn can_hold(&self, other: &Rectangle) -> bool {','    self.width > other.width && self.height > other.height','}'],{y:226,size:40,a:at('Here\'s the rect')});c.mark(1,'>',f,INF,'accent');c.sub(1,at('Less than, instead'),'    self.width < other.width && self.height > other.height');
  const d=X.code(['#[test]','fn larger_can_hold_smaller() {','    let larger = Rectangle { width: 8, height: 7 };','    let smaller = Rectangle { width: 5, height: 1 };','','    assert!(larger.can_hold(&smaller));','    assert!(!smaller.can_hold(&larger));','}'],{y:500,size:34,a:.4});d.hi([2,3],at('The test makes'),at('The small one must'));d.hi(5,at('The small one must'),at('The other way'),'read');d.hi(6,at('The other way'),f,'read');d.mark(6,'!smaller',at('That\'s what the excl'),f);d.hi(5,at('But the test isn'),INF,'accent');d.mark(5,'assert!',at('is called assert'),at('Here\'s the rect'));
  const B=h('div','',`width:400px;height:280px;border-radius:18px;background:${TONES.sky};box-shadow:0 10px 0 ${SHADE.sky};color:#12133A;font-size:38px;font-weight:700;padding:14px 22px`,'8 × 7');X.add(B);X.put(B,[[at('The test makes'),{x:1390,y:500}]]);
  const S=h('div','',`width:250px;height:64px;border-radius:14px;background:${TONES.main};box-shadow:0 8px 0 ${SHADE.main};color:#12133A;font-size:36px;font-weight:700;padding:8px 20px`,'5 × 1');X.add(S);X.put(S,[[at('The test makes')+.5,{x:1390,y:820}],[at('The small one must'),{x:1462,y:640,lift:30},.8]]);
  X.err(['assertion failed:','larger.can_hold(&smaller)'],{x:1290,y:840,size:30,a:at('It fails, and')});
});
scene('eq',{set:'plum',sec:S1,head:'assert_eq! shows you both sides'},`
Most of the time, you compare two things: what you got, and what you expected. That's {assert_eq!|assert E Q}.

This function has a bug. It should add two, and it adds three. Look at what the test says. Not only that something is wrong. It shows you both sides. Left is five, and right is four. Often that's all you need.

To compare your own struct, it has to know two things. How to be compared, and how to be printed. So you derive {PartialEq|partial E Q}, and Debug.`,(X,at)=>{
  const c=X.code(['pub fn add_two(a: u64) -> u64 {','    a + 3','}','','#[test]','fn it_adds_two() {','    assert_eq!(add_two(2), 4);','}'],{y:230,size:42});c.mark(6,'add_two(2)',at('what you got'),at('This function'));c.mark(6,'4',at('what you expected'),at('This function'),'read');c.hi(1,at('and it adds three'),at('To compare your'),'accent');
  const t=X.term(['test it_adds_two ... FAILED','','assertion `left == right` failed','  left: 5',' right: 4'],{x:1010,y:230,w:800,size:38,a:at('Look at what the'),step:.2});t.hi(3,at('Left is five'),INF,'accent');t.hi(4,at('and right is four'),INF,'read');
  const d=X.code(['#[derive(PartialEq, Debug)]','struct Rectangle { width: u32, height: u32 }'],{y:826,size:42,a:at('To compare your')});d.mark(0,'PartialEq',at('How to be compared'));d.mark(0,'Debug',at('and how to be printed'),INF,'read');
});
scene('msg',{set:'plum',sec:S1,head:'Say what went wrong'},`
You can add a message in your own words. It works like format, so you can put values into it.

Say that greeting has a bug, and forgets the name. A plain assert only tells you that something was false. With the message, you can see what the function really gave back.`,(X,at)=>{
  const c=X.code(['let result = greeting("Carol");','assert!(','    result.contains("Carol"),','    "Greeting did not contain name, value was `{result}`"',');'],{y:230,size:46});c.hi(3,at('You can add a'),at('Say that greeting'));c.mark(3,'{result}',at('you can put values'),INF);
  const p=at('A plain assert'),q=at('With the message');X.text('without a message',110,650,{a:p,size:42,w:700,tone:'lamp'});X.err(['assertion failed: result.contains("Carol")'],{y:712,size:38,a:p});X.text('with yours',110,828,{a:q,size:42,w:700,tone:'lamp'});X.err(['Greeting did not contain name, value was `Hello!`'],{y:890,size:38,a:q});
});
scene('panics',{set:'plum',sec:S1,head:'Testing that something panics'},`
Sometimes, the right thing is to panic. The Guess from chapter nine must refuse two hundred. To test that, add should panic. Now the test passes if the code panics, and it fails if it doesn't.

But be careful. It also passes if the code panics for some other reason. So say which message you expect. A part of it is enough.`,(X,at)=>{
  const s=at('So say which');const c=X.code(['#[test]','#[should_panic]','fn greater_than_100() {','    Guess::new(200);','}'],{y:230,size:46,w:1580});c.hi(3,at('must refuse two'),at('To test that'));c.hi(1,at('To test that'),at('But be careful'));c.sub(1,s,'#[should_panic(expected = "less than or equal to 100")]');c.mark(1,'"less than or equal to 100"',s+.6,INF,'read');
  X.verdict(true,'it panics: the test passes',110,690,{a:at('Now the test passes'),b:s});X.verdict(false,'it doesn’t: the test fails',110,790,{a:at('and it fails if'),b:s});X.box(1130,690,560,170,{a:at('It also passes if'),b:s,name:'some other panic',sub:'passes as well',mono:false,size:46,ss:42,tone:'accent'});
  const t=X.term(['Guess value must be less than or equal to 100, got 200.'],{y:700,size:44,file:'What the panic says',a:s+.3});t.mark(0,'less than or equal to 100',at('A part of it'),INF,'read');
});
scene('res',{set:'plum',sec:S1,head:'A test can use the question mark'},`
A test may also give back a Result. Then you can use the question mark in it, and any error makes the test fail. So you don't need an unwrap on every line.

And when an error is what you want to see, ask for it. Assert, is err.`,(X,at)=>{
  const c=X.code(['#[test]','fn reads_the_port() -> Result<(), ParseIntError> {','    let port: u16 = "8080".parse()?;','    assert_eq!(port, 8080);','    Ok(())','}'],{y:230,size:42});c.mark(1,'Result<(), ParseIntError>',at('give back a Result'),at('Then you can'));c.mark(2,'?',at('Then you can'),INF);X.text('an error here\nmakes the test fail',1465,c.ly(2)-50,{a:at('any error makes'),size:38,w:345,tone:'accent'});
  const d=X.code(['#[test]','fn a_word_is_not_a_port() {','    assert!("abc".parse::<u16>().is_err());','}'],{y:710,size:44,a:at('And when an error')});d.mark(2,'.is_err()',at('Assert, is err'),INF,'read');
});
scene('par',{set:'cobalt',sec:S2,head:'Tests run at the same time'},`
Now let's run them. Cargo test runs many tests at the same time, each one in its own thread. So it's quick.

But it means that tests can get in each other's way. Say that both of these write to the same file, and then read it back. If the second one writes in between, the first one reads the wrong text, and fails. Nothing is wrong with your code. So let each test have a file of its own.

Or run them one after the other: test threads equals one. The two dashes in the middle matter. What comes before them is for cargo. What comes after is for the tests.`,(X,at)=>{
  const z=at('Say that both')-.2;['add_two_and_two','add_three_and_two','one_hundred'].forEach((s,i)=>{X.text(s,110,262+i*120,{a:at('Cargo test runs')+i*.1,b:z,mono:true,size:40,bold:400,w:560});X.bar(700,250+i*120,[520,760,410][i],76,'thread '+(i+1),{a:at('at the same time'),d:1.6,b:z,tone:['main','read','sky'][i],size:38})});
  const o=at('Or run them')-.1;X.box(110,260,460,150,{a:z+.3,name:'test A',sub:'writes, then reads',size:48,ss:40,tone:'main'});X.box(1350,260,460,150,{a:z+.3,name:'test B',sub:'writes, then reads',size:48,ss:40,tone:'read'});
  X.zone(720,470,480,240,'test-output.txt',z+.4);const w=at('Say that both')+.9,m=at('If the second one');X.arrow([430,425],[740,570],{a:w,tone:'main',b:m});X.heap(['from A'],{x:830,y:560,cw:260,ch:100,size:48,a:w+.4}).set(0,m+.5,'from B');X.arrow([1490,425],[1180,570],{a:m,tone:'read',b:at('So let each')});X.arrow([720,660],[330,425],{a:at('the first one reads'),tone:'accent',hv:true});X.verdict(false,'test A expected “from A”',110,740,{a:at('and fails.'),b:o});
  const c=X.code(['$ cargo test -- --test-threads=1'],{y:800,size:50,a:o+.2});c.mark(0,'--test-threads=1',at('test threads equals'),at('The two dashes'));c.mark(0,'-- ',at('The two dashes'),at('What comes before'));c.mark(0,'cargo test',at('What comes before'),at('What comes after'));c.mark(0,'--test-threads=1',at('What comes after'),INF,'read');X.text('for cargo',260,935,{a:at('What comes before'),size:42,w:400,tone:'main'});X.text('for the tests',690,935,{a:at('What comes after'),size:42,w:500,tone:'read'});
});
scene('out',{set:'cobalt',sec:S2,head:'Where did my println go?'},`
One thing surprises everyone. You put a println into your code, you run the tests, and nothing is there.

That's on purpose. While a test passes, Rust keeps its output to itself. You only see it for tests that fail, because that's where you need it. If you want to see all of it, add show output.`,(X,at)=>{
  X.code(['fn prints_and_returns_10(a: i32) -> i32 {','    println!("I got the value {a}");','    10','}'],{y:230,size:40}).hi(1,at('You put a println'),at('That\'s on purpose'));
  const t=X.term(['$ cargo test','test this_test_will_pass ... ok','test this_test_will_fail ... FAILED','','---- this_test_will_fail stdout ----','I got the value 8'],{y:545,size:36,w:1000,a:at('you run the tests')-.4,step:.12});for(const i of[3,4,5])t.show(i,at('You only see it')+.3);t.hi(1,at('While a test'),at('You only see it'));t.hi([4,5],at('You only see it')+.3,at('If you want'),'accent');
  X.code(['$ cargo test --','    --show-output'],{x:1150,y:545,size:42,w:660,a:at('add show output')-.4});X.text('I got the value 4\nI got the value 8',1184,760,{a:at('add show output')+.4,size:40,mono:true,bold:400,w:620,tone:'read',lh:1.5});
});
scene('names',{set:'cobalt',sec:S2,head:'Run only some of them'},`
You don't have to run all of them every time. Give cargo test a word, and it runs the tests that have that word in their name. Add runs two of these three. One hundred runs just the one. So good names pay off.

And if a test takes an hour, mark it with ignore. Then it's skipped, until you ask for it.`,(X,at)=>{
  const g=at('And if a test');const c=X.code(['fn add_two_and_two()','fn add_three_and_two()','fn one_hundred()'],{y:230,size:46,file:'Three tests',b:g-.1});const a=at('Add runs two'),o=at('One hundred runs');c.hi([0,1],a,o,'read');c.mark(0,'add',a,o);c.mark(1,'add',a,o);c.hi(2,o,g,'read');
  const k=X.code(['$ cargo test'],{y:620,size:50,w:900,a:at('Give cargo test'),b:g-.1});k.sub(0,a,'$ cargo test add');k.sub(0,o,'$ cargo test one_hundred');X.text('2 passed, 1 filtered out',110,770,{a:a+.5,b:o,size:46,tone:'read',w:900});X.text('1 passed, 2 filtered out',110,770,{a:o+.4,b:g-.1,size:46,tone:'read',w:900});
  const d=X.code(['#[test]','#[ignore]','fn expensive_test() {','    // code that takes an hour to run','}'],{y:230,size:46,a:g+.2});d.hi(1,at('mark it with ignore'));X.term(['$ cargo test','test expensive_test ... ignored'],{y:680,w:830,size:38,a:at('Then it\'s skipped')});X.term(['$ cargo test -- --ignored','test expensive_test ... ok'],{x:980,y:680,w:830,size:38,a:at('until you ask')});
});
scene('quiz',{set:'cobalt',sec:S2,head:'The shortest word that works'},`
Your turn. This is a question from the book. You have three tests, and you want to run only the first two. What's the shortest text that you can give to cargo test? [6]

It's the letter H. The first two have the word "the" in their name. In the third one, there isn't a single H.`,(X,at)=>{
  const y=at('It\'s the letter');const c=X.code(['fn test_the_logger()','fn test_the_database()','fn test_logger_and_database()'],{y:240,size:54});c.hi([0,1],at('only the first two'),at('What\'s the shortest'),'read');X.think(at('What\'s the shortest'),y-.2,955);
  const k=X.code(['$ cargo test ?'],{y:640,size:54,w:700,a:at('What\'s the shortest')});k.sub(0,y,'$ cargo test h');k.mark(0,'h',y+.3);c.mark(0,'h',at('The first two have'));c.mark(1,'h',at('The first two have')+.3);X.text('no h in here',1160,c.ly(2)-30,{a:at('In the third one'),size:46,tone:'accent',w:640});
});
scene('unit',{set:'pine',sec:S3,head:'Unit tests sit next to the code'},`
So where do you put them? Rust knows two kinds of tests.

Unit tests sit in the same file as the code, in a module called tests. {cfg(test)|Config test} means: compile this only when I'm testing. So none of it ends up in your program.

And use super star brings in everything from the file around it, even functions that aren't public. That's fine, because a child module can see what its parent has. We saw that in chapter seven.`,(X,at)=>{
  const c=X.code(`
pub fn add_two(a: u64) -> u64 {
    internal_adder(a, 2)
}
fn internal_adder(left: u64, right: u64) -> u64 {
    left + right
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn internal() { assert_eq!(internal_adder(2, 2), 4); }
}`,{y:226,size:33,file:'src/lib.rs'});c.hi([7,8,9,10,11,12,13],at('in a module called'),at('cfg(test)'),'read');c.mark(7,'#[cfg(test)]',at('cfg(test)'),at('And use super'));c.mark(9,'use super::*;',at('And use super'),INF);c.hi(3,at('even functions that'),INF);
  X.box(1430,270,380,150,{a:at('compile this only')+.6,name:'cargo test',sub:'includes the tests',size:44,ss:38,tone:'read'});X.box(1430,450,380,150,{a:at('So none of it'),name:'cargo build',sub:'leaves them out',size:44,ss:38,tone:'sky'});
});
scene('integ',{set:'pine',sec:S3,head:'Integration tests use it from outside'},`
Integration tests go into a folder of their own, called tests. Each file in there is a little program by itself. It uses your library the way a stranger would. So it only gets what's public.

If several files need the same helper, put it into {common/mod.rs|common, mod dot R S}. Otherwise, cargo takes it for one more test file.

And this only works with a library. If all you have is a {main.rs|main dot R S}, nobody can import it. That's why many programs have a small main, and keep the rest in {lib.rs|lib dot R S}. We'll do exactly that in the next chapter.`,(X,at)=>{
  const c=X.term(['adder','├── src','│   └── lib.rs','└── tests','    ├── common','    │   └── mod.rs','    └── integration_test.rs'],{y:230,size:40,w:790,step:0,file:'The project'});c.hi(3,at('called tests'),at('Each file in there'));c.hi(6,at('Each file in there'),at('If several files'));c.show([4,5],at('If several files'));c.hi([4,5],at('put it into'),at('And this only'),'read');c.hi(2,at('and keep the rest'),INF,'read');
  const d=X.code(['use adder::add_two;','','#[test]','fn it_adds_two() {','    let result = add_two(2);','    assert_eq!(result, 4);','}'],{x:940,y:230,size:40,w:870,file:'tests/integration_test.rs',a:at('Each file in there')});d.hi(0,at('It uses your library'),at('If several files'));X.text('only what’s pub',980,782,{a:at('So it only gets'),b:at('And this only'),size:46,tone:'read',w:800});
  X.box(110,810,560,150,{a:at('If all you have'),name:'src/main.rs',sub:'short: it starts things',size:42,ss:38});X.arrow([690,885],[800,885],{a:at('and keep the rest'),d:.3});X.box(820,810,560,150,{a:at('and keep the rest'),name:'src/lib.rs',sub:'the rest, easy to test',size:42,ss:38,tone:'read'});
});
scene('boq',{set:'pine',sec:'In Zulip’s boq',head:'A test that sends a real request'},`
boq is a main without a library, so its tests sit inside, next to the code. This one is worth reading.

It builds the state of the server, without a database behind it. Then it sends a request, through the same router as a real one. But the secret is wrong.

And then it checks two things. The answer has to be: forbidden. And the queue has to be empty. That second check is the clever one. It isn't enough that the server says no. It must also have done nothing.

By the way, {tokio::test|tokio test} is there because the function is async. That's for chapter seventeen.`,(X,at)=>{
  const c=X.code(`
#[tokio::test]
async fn test_notify_tornado_wrong_secret() {
    let (state, _notifications_rx) = make_app_state();
    // … register a queue
    let response = post_form(
        &state,
        "/api/internal/notify_tornado",
        &[("secret", "wrong-secret"), ("data", …)],
    ).await;
    assert_eq!(response.status(), StatusCode::FORBIDDEN);
    // … look into the queue
    assert!(events.is_empty());
}`,{y:226,size:35,file:'boq/src/handlers.rs (shortened)'});c.hi(2,at('It builds the state'),at('Then it sends'));c.hi([4,5,6,7,8],at('Then it sends'),at('But the secret'));c.mark(7,'"wrong-secret"',at('But the secret'),at('And then it checks'),'accent');c.hi(9,at('The answer has'),at('And the queue has'),'read');c.hi(11,at('And the queue has'),at('By the way'),'read');c.mark(0,'#[tokio::test]',at('By the way'));
  X.verdict(true,'says no',1400,c.ly(9)-34,{a:at('The answer has')+.3,size:46});X.verdict(true,'did nothing',1400,c.ly(11)-34,{a:at('It must also')+.2,size:46});
});
scene('recap',{set:'pine',sec:'Chapter 11',head:'What to remember',tail:.8},`
That's chapter eleven. A test is a function with test above it. It fails when something in it panics.

{assert_eq!|Assert E Q} compares two values, and shows you both.

Tests run at the same time, so keep them out of each other's way.

Unit tests sit next to the code. Integration tests live in the tests folder, and only see what's public.`,(X,at)=>{
  X.recap(['A test is a function with #[test] above it. A panic makes it fail.','assert_eq! compares two values, and shows you both.','Tests run at the same time. Keep them out of each other’s way.','Unit tests sit next to the code. Files in tests/ only see what’s pub.'],[at('A test is a function'),at('assert_eq!'),at('Tests run at'),at('Unit tests sit')]);
});
})();
