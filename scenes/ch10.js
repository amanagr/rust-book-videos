(()=>{
chapter({num:10,title:'Generics, traits, and lifetimes'});
const S101='10.1  Generic types',S102='10.2  Traits',S103='10.3  Lifetimes';
scene('open',{set:'pine',tail:.4},`
Chapter ten is where Rust's function signatures start to make sense.

It has three parts. Generics let you write something once, for many types. Traits say what a type can do. And lifetimes say how long a reference is good for.`,(X,at)=>{
  X.title('10','Generics, traits, and lifetimes','The Rust Book, Brown University edition');
  [['10.1','Generics','Generics let'],['10.2','Traits','Traits say'],['10.3','Lifetimes','And lifetimes']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('dup',{set:'pine',sec:S101,head:'Write it once, for many types'},`
Look at these two functions. One finds the largest number in a list, the other finds the largest letter. Inside, they're exactly the same. Only the type is different.

So let's give the type a name, T, and write the function once. The T in angle brackets says: this works for some type T. Which one that is, depends on the call. Give it a list of numbers, and T is {i32|i thirty-two}. Give it letters, and T is char.`,(X,at)=>{
  const g=at('So let\'s give');
  const c=X.code(['fn largest_i32(list: &[i32]) -> &i32 { … }','','fn largest_char(list: &[char]) -> &char { … }'],{y:240,size:48,b:g});c.hi(0,at('One finds'),at('the other finds'));c.hi(2,at('the other finds'),at('Inside, they'));for(const[i,s]of[[0,'i32'],[2,'char']]){c.mark(i,`[${s}]`,at('Only the type'));c.mark(i,`&${s} `,at('Only the type'))}
  const d=X.code(['fn largest<T>(list: &[T]) -> &T { … }','','largest(&[34, 50, 25, 100]);','largest(&[\'y\', \'m\', \'a\', \'q\']);'],{y:240,size:48,a:g+.3});d.mark(0,'<T>',at('The T in angle'),at('Which one that'));d.mark(0,'[T]',at('The T in angle')+.4,at('Which one that'));d.mark(0,'&T ',at('The T in angle')+.8,at('Which one that'));d.hi(2,at('Give it a list'),at('Give it letters'));d.hi(3,at('Give it letters'));
  X.box(110,660,500,150,{a:at('and T is i32'),name:'T = i32',sub:'100',size:52,ss:44,tone:'main'});X.box(660,660,500,150,{a:at('and T is char'),name:'T = char',sub:'\'y\'',size:52,ss:44,tone:'read'});
});
scene('bound',{set:'pine',sec:S101,head:'T could be anything'},`
But when we fill in the body, it doesn't compile. T could be anything, even something that has no order, like a picture. So Rust won't let you ask which one is bigger. In fact, it won't let you print it or copy it either. You know nothing about T, so you can't do much with it.

What's missing is a promise. T, colon, partial ord means: some type T that can be compared. Now greater-than is allowed. And if someone calls it with a list of pictures, the error is in their code, not in yours.`,(X,at)=>{
  const f=at('T, colon');
  const c=X.code(`
fn largest<T>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}`,{y:230,size:42,w:1220});c.hi(3,at('it doesn\'t compile'),f,'accent');c.mark(3,'>',at('which one is bigger'),f,'accent');X.err(['error[E0369]: binary operation `>` cannot be applied to type `&T`'],{y:890,a:at('it doesn\'t compile')+.2,b:f});
  [['compare','which one is bigger'],['print','won\'t let you print'],['copy','or copy it']].forEach(([n,w],i)=>{X.box(1390,240+i*130,300,104,{a:at(w),name:n,mono:false,size:46});X.verdict(false,'',1720,256+i*130,{a:at(w)+.1,b:i?null:at('Now greater-than'),size:54})});
  c.sub(0,f+.2,'fn largest<T: PartialOrd>(list: &[T]) -> &T {');c.mark(0,'T: PartialOrd',f+.3);c.hi(3,at('Now greater-than'),INF,'read');X.verdict(true,'',1720,256,{a:at('Now greater-than')+.2,size:54});X.verdict(true,'Compiles',110,900,{a:at('Now greater-than')});
});
scene('point',{set:'pine',sec:S101,head:'Structs and methods can be generic too'},`
Structs work the same way. In this Point, x and y share one T. Two whole numbers are fine. Two decimals are fine. One of each is an error, because T can't be both. If you want that, give the struct two type parameters.

Methods come in an impl block, and you choose how wide it is. Impl T, Point of T: every Point gets this method. Impl Point of {f32|F thirty-two}: only points of exactly that type get it. And you've used generic enums already. Option and Result are both generic.`,(X,at)=>{
  const z=at('Methods come')-.2;
  const c=X.code(`
struct Point<T> {
    x: T,
    y: T,
}

let a = Point { x: 5, y: 10 };
let b = Point { x: 1.0, y: 4.0 };
let c = Point { x: 5, y: 4.0 };`,{y:230,size:46,b:z});c.hi([1,2],at('x and y share'),at('Two whole'));c.hi(5,at('Two whole'),at('Two decimals'),'read');c.hi(6,at('Two decimals'),at('One of each'),'read');c.hi(7,at('One of each'),at('If you want'),'accent');X.box(1180,250,560,120,{a:at('Two whole'),b:z,name:'Point<i32>',size:50,tone:'main'});X.box(1180,400,560,120,{a:at('Two decimals'),b:z,name:'Point<f64>',size:50,tone:'read'});X.err(['error[E0308]: mismatched types'],{x:1140,y:570,size:34,a:at('One of each'),b:z});X.code(['struct Point<T, U> { x: T, y: U }'],{y:840,size:46,a:at('give the struct two'),b:z});
  const d=X.code(['impl<T> Point<T> {','    fn x(&self) -> &T { &self.x }','}','','impl Point<f32> {','    fn distance_from_origin(&self) -> f32 { … }','}'],{y:230,size:42,a:z+.3});d.hi([0,1,2],at('Impl T, Point'),at('Impl Point of'));d.hi([4,5,6],at('Impl Point of'),at('And you\'ve used'),'read');X.text('every Point',1410,300,{a:at('every Point gets'),size:46,w:390});X.text('only Point<f32>',1410,540,{a:at('only points of'),size:46,w:390,tone:'read'});X.code(['enum Option<T> { Some(T), None }','enum Result<T, E> { Ok(T), Err(E) }'],{y:765,size:44,a:at('And you\'ve used')+.2});
});
scene('mono',{set:'pine',sec:S101,head:'Generics don’t slow the program down'},`
Does all this make the program slower? No. While compiling, Rust looks at which types you really used. Then it writes out one version for each. One for {i32|i thirty-two}, one for {f64|F sixty-four}. When the program runs, there's no T left. It's as fast as if you'd written both by hand.`,(X,at)=>{
  const c=X.code(['let integer = Some(5);','let float = Some(5.0);'],{y:240,size:48,file:'What you write'});c.hi([0,1],at('which types you'),at('Then it writes'));
  X.arrow([440,500],[440,574],{a:at('Then it writes'),vert:true,wd:12,tone:'main'});X.text('the compiler',480,508,{a:at('Then it writes'),size:44,w:500});
  X.code(['enum Option_i32 {','    Some(i32),','    None,','}'],{y:590,size:48,file:'What Rust makes of it',a:at('One for i32')}).hi(1,at('One for i32'),at('one for f64'));X.code(['enum Option_f64 {','    Some(f64),','    None,','}'],{x:850,y:590,size:48,file:'\u00a0',a:at('one for f64')}).hi(1,at('one for f64'),INF,'read');
});
scene('trait',{set:'plum',sec:S102,head:'A trait says what a type can do'},`
A trait describes something that a type can do. This one says: anything with the Summary trait can summarize itself, and gives you a String.

The trait only has the signature. Each type writes its own body. A social post uses the name and the text. A news article uses the headline and the author.

If you know TypeScript, it's a bit like an interface. But having the right method isn't enough. A type only has the trait if somebody wrote an impl for it.`,(X,at)=>{
  const c=X.code(['pub trait Summary {','    fn summarize(&self) -> String;','}'],{y:230,size:42});c.hi(1,at('The trait only'),at('Each type writes'));
  const w=at('Each type writes'),q=at('A news article');
  X.code(['impl Summary for SocialPost {','    fn summarize(&self) -> String {','        format!("{}: {}", self.username, self.content)','    }','}'],{y:510,size:38,a:w,b:q}).hi(2,at('A social post'),q);
  const N=X.code(['impl Summary for NewsArticle {','    fn summarize(&self) -> String {','        format!("{}, by {} ({})", self.headline, …)','    }','}'],{y:510,size:38,a:q+.25,w:1301});N.hi(2,q+.4,at('If you know'),'read');N.hi(0,at('if somebody wrote'),INF,'read');
  X.box(1450,240,360,150,{a:at('and gives you'),name:'.summarize()',sub:'gives a String',size:44,ss:38});X.box(1450,520,360,150,{a:at('A social post'),name:'SocialPost',sub:'name, text',size:44,ss:38,mono:false,tone:'main'});X.box(1450,700,360,150,{a:q+.3,name:'NewsArticle',sub:'headline, author',size:44,ss:38,mono:false,tone:'read'});
});
scene('default',{set:'plum',sec:S102,head:'A trait can come with a default'},`
A trait can also bring a body along. Then a type can use it as it is, or write its own.

And a default may call the other methods in the trait. Here, a type only has to say who the author is. It gets summarize for free.`,(X,at)=>{
  const c=X.code(`
pub trait Summary {
    fn summarize_author(&self) -> String;

    fn summarize(&self) -> String {
        format!("(Read more from {}...)", self.summarize_author())
    }
}`,{y:230,size:38});c.hi([3,4,5],at('bring a body'),at('And a default'));c.mark(4,'self.summarize_author()',at('And a default'));c.hi(1,at('Here, a type only'),INF,'read');
  X.code(['impl Summary for SocialPost {','    fn summarize_author(&self) -> String { format!("@{}", self.username) }','}'],{y:712,size:36,a:at('Here, a type only')}).hi(1,at('who the author is'),INF,'read');X.text('post.summarize() gives “(Read more from @horse_ebooks...)”',110,946,{a:at('It gets summarize'),size:42,tone:'main'});
});
scene('param',{set:'plum',sec:S102,head:'Ask for a trait, not for a type'},`
Now a function can take anything that has the trait. You'll meet three ways to write that, and they mean the same.

Impl Summary is the short one. T, colon, Summary is the long one. You need it when two arguments must be of the same type. And with where, the promises move to the end, so a long signature stays readable. A plus asks for two traits at once.`,(X,at)=>{
  const T=at('T, colon'),W=at('And with where'),two=at('when two arguments'),plus=at('A plus asks'),I=at('Impl Summary is');
  if(X.up){ // each way with its words below it
    const c1=X.code(['fn notify(item: &impl Summary)'],{y:230,size:50}),c2=X.code(['fn notify<T: Summary>(item: &T)'],{y:480,size:50}),c3=X.code(['fn notify<T>(item: &T)','where','    T: Summary + Display,'],{y:760,size:50});
    c1.hi(0,I,T);c2.hi(0,T,W);c3.hi([0,1,2],W,plus,'read');c3.mark(2,'+',plus,INF);
    X.text('short',110,350,{a:I+.2,size:46,tone:'main'});X.text('two arguments of one type',110,600,{a:two,size:46});X.text('fn both<T: Summary>(a: &T, b: &T)',110,664,{a:two+.2,size:40,bold:400,mono:true});X.text('for long signatures',110,1010,{a:W+.2,size:46,tone:'read'});X.text('two traits at once',110,1090,{a:plus+.2,size:46,tone:'main'});return}
  const c=X.code(`
fn notify(item: &impl Summary)

fn notify<T: Summary>(item: &T)

fn notify<T>(item: &T)
where
    T: Summary + Display,`,{y:230,size:50});c.hi(0,at('Impl Summary is'),at('T, colon'));c.hi(2,at('T, colon'),at('And with where'));c.hi([4,5,6],at('And with where'),at('A plus asks'),'read');c.mark(6,'+',at('A plus asks'),INF);
  X.text('short',1190,262,{a:at('Impl Summary is')+.2,size:50,w:620,tone:'main'});X.text('two arguments of one type',1190,392,{a:at('when two arguments'),size:44,w:640});X.text('fn both<T: Summary>(a: &T, b: &T)',1190,454,{a:at('when two arguments')+.2,size:31,w:680,bold:400,mono:true});X.text('for long signatures',1190,630,{a:at('And with where')+.2,size:50,w:620,tone:'read'});X.text('two traits at once',1190,712,{a:at('A plus asks')+.2,size:50,w:620,tone:'main'});
});
scene('ret',{set:'plum',sec:S102,head:'Returning “something with this trait”'},`
You can also promise a trait in the return type. The caller then knows that it can be summarized, but not what it really is.

There's one catch. It has to be a single type. Sometimes an article, and sometimes a post, doesn't compile. If you need that, there are trait objects, in chapter eighteen.`,(X,at)=>{
  const z=at('There\'s one catch')-.1;
  const c=X.code(['fn latest() -> impl Summary {','    SocialPost { … }','}'],{y:240,size:48,b:z});c.mark(0,'impl Summary',at('promise a trait'));X.box(110,560,620,150,{a:at('The caller then'),b:z,name:'impl Summary',sub:'you may call .summarize()',size:50,ss:42,tone:'main'});X.box(790,560,620,150,{a:at('but not what'),b:z,name:'SocialPost',sub:'hidden from the caller',size:50,ss:42});
  const d=X.code(['fn latest(breaking: bool) -> impl Summary {','    if breaking {','        NewsArticle { … }','    } else {','        SocialPost { … }','    }','}'],{y:240,size:44,a:z+.3});d.hi(2,at('Sometimes an article'),INF,'accent');d.hi(4,at('and sometimes a post'),INF,'accent');X.err(['error[E0308]: `if` and `else` have incompatible types'],{y:790,a:at('doesn\'t compile')});
});
scene('boq',{set:'plum',sec:'In Zulip’s boq',head:'How an error becomes a web page'},`
Here's a trait doing real work. boq, Zulip's Rust server, is built on a web framework called axum. Axum has never heard of boq's App error. But it has a trait, into response. Anything with that trait can be sent to a browser.

So boq writes an impl for its own error type. From then on, any handler can simply return an App error.

One rule goes with this. Either the trait or the type has to be your own. Otherwise two libraries could each write an impl for the same pair, and Rust wouldn't know which one to use.`,(X,at)=>{
  const c=X.code(`
impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            format!("Internal server error: {}", self.0),
        )
            .into_response()
    }
}`,{y:230,size:34,file:'boq/src/app_error.rs',a:at('So boq writes')});const r=at('One rule goes');c.mark(0,'IntoResponse',r);c.mark(0,'AppError',r+.3);
  X.box(1390,250,420,130,{a:at('built on a web'),name:'axum',sub:'has the trait',mono:false,size:48,ss:40,tone:'read'});X.box(1390,420,420,130,{a:at('boq, Zulip'),name:'boq',sub:'has the type',mono:false,size:48,ss:40,tone:'main'});X.box(1390,640,420,130,{a:at('From then on'),name:'a response',sub:'500, with a message',mono:false,size:48,ss:40});X.arrow([1600,570],[1600,630],{a:at('From then on')-.2,vert:true,d:.3});
  X.verdict(true,'your trait, or your type',110,835,{a:at('Either the trait')});X.verdict(false,'someone else’s trait for someone else’s type',110,920,{a:at('Otherwise two')});
});
scene('blanket',{set:'plum',sec:S102,head:'One impl for many types'},`
You can even write one impl for every type that has some other trait. That's why anything you can print also has a method called to string.

And now you can read that line from chapter nine. For every type E, that can be turned into an ordinary error, here's how to turn it into an App error. That's what lets the question mark work all over boq.`,(X,at)=>{
  const c=X.code(['impl<T: Display> ToString for T { … }','','let s = 3.to_string();'],{y:240,size:48});c.mark(0,'<T: Display>',at('for every type that'),at('And now you'));c.hi(2,at('also has a method'),at('And now you'),'read');
  const d=X.code(['impl<E: Into<anyhow::Error>> From<E> for AppError {','    fn from(err: E) -> Self {','        Self(err.into())','    }','}'],{y:560,size:46,file:'boq/src/app_error.rs',a:at('And now you')});d.mark(0,'<E',at('For every type E'),at('that can be turned'));d.mark(0,': Into<anyhow::Error>',at('that can be turned'),at('here\'s how'));d.mark(0,'From<E> for AppError',at('here\'s how'),at('That\'s what lets'));d.hi(2,at('here\'s how'),INF,'read');
});
scene('life',{set:'cobalt',sec:S103,head:'Every reference has a lifetime'},`
Now, lifetimes. A lifetime is the stretch of code where a reference is valid. You rarely see it, because Rust works it out by itself.

In this example, x exists only between the inner braces. But r still points at it afterwards. So Rust compares the two. We need the reference for this long. And x lives for only this long. That's too short. So: x does not live long enough.`,(X,at)=>{
  const draw=()=>{const c=X.code(`
let r;

{
    let x = 5;
    r = &x;
}

println!("{r}");`,{y:230,size:48,w:X.up?570:860});c.hi([2,3,4,5],at('x exists only'),at('But r still'));c.hi(7,at('But r still'),INF,'accent');
  const l=i=>c.ly(i)-37,[r1,r2]=X.up?[770,700]:[1060,1000];X.vbar(r1,l(4),44,c.ly(7)-l(4)+30,{a:at('We need the'),tone:'main',d:1});X.text('how long r is used',r1+70,650,{a:at('We need the')+.2,size:44,w:X.up?300:640,tone:'main'});X.vbar(r2,l(3),44,l(5)-l(3)+30,{a:at('And x lives'),tone:'read',d:.6});X.text('how long x lives',X.up?840:1070,X.up?400:470,{a:at('And x lives')+.2,size:44,w:X.up?300:640,tone:'read'})};if(X.up)X.group([110,230,1032,690],.3,undefined,draw);else draw();
  X.err(['error[E0597]: `x` does not live long enough'],{y:X.up?960:900,a:at('x does not live')});
});
scene('longest',{set:'cobalt',sec:S103,head:'Where does the result come from?'},`
This function returns the longer of two strings. And Rust says: missing lifetime specifier. What does it want?

The function gives back a reference. Does it point into x, or into y? It could be either one, and the signature doesn't say. That matters, because when Rust checks a call, it only looks at the signature.

So we add a name, tick a, in all three places. It says: what comes out is good for as long as both x and y are. This doesn't make anything live longer. It only describes what's true.`,(X,at)=>{
  const f=at('So we add');
  const c=X.code(['fn longest(x: &str, y: &str) -> &str {','    if x.len() > y.len() { x } else { y }','}'],{y:240,size:46,w:1560});c.mark(0,'&str {',at('missing lifetime')-.2,f,'accent',2);c.mark(1,'{ x }',at('Does it point into x'),f);c.mark(1,'{ y }',at('or into y'),f);c.hi(0,at('it only looks'),f);
  X.err(['error[E0106]: missing lifetime specifier'],{y:535,a:at('missing lifetime')-.2,b:f});c.sub(0,f+.2,'fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {');c.mark(0,'<\'a>',f+.4,at('It says'));c.mark(0,'&\'a str,',at('in all three'),at('It says'));c.mark(0,'&\'a str)',at('in all three')+.2,at('It says'));c.mark(0,'&\'a str {',at('in all three')+.4,at('It says'));
  const s=at('It says');X.bar(110,640,1100,72,'x is valid',{a:s,tone:'main'});X.bar(110,730,700,72,'y is valid',{a:s+.4,tone:'read'});X.bar(110,820,700,72,'so the result is valid here: \'a',{a:s+1.2,tone:'second'});X.verdict(true,'Compiles',1340,640,{a:s+1.6});
});
scene('caller',{set:'cobalt',sec:S103,head:'What the caller may do with it'},`
Now look at a caller. String two lives only inside the braces, and the result is printed after them.

You and I can see that string one is the longer one, so this would be fine. But Rust goes by the signature. It says, as long as both. And string two is already gone.

Move the print inside the braces, and it compiles.`,(X,at)=>{
  const m=at('Move the print');
  const c=X.code(`
let string1 = String::from("long string is long");
let result;
{
    let string2 = String::from("xyz");
    result = longest(&string1, &string2);

}
println!("{result}");`,{y:230,size:44});c.hi([2,3,4,5,6],at('String two lives'),at('and the result is'));c.hi(7,at('and the result is'),m,'accent');c.mark(0,'"long string is long"',at('You and I can'),at('But Rust goes'));c.mark(4,'&string2',at('And string two is'),m,'accent');
  X.err(['error[E0597]: `string2` does not live long enough'],{y:850,a:at('And string two is'),b:m});c.sub(5,m+.2,'    println!("{result}");');c.sub(7,m+.2,' ');c.hi(5,m+.2,INF,'read');X.verdict(true,'Compiles',110,860,{a:m+.6});
});
scene('hold',{set:'cobalt',sec:'In Zulip’s boq',head:'A struct that points into something'},`
In chapter five, we couldn't put a reference into a struct. Now we can, because we can name its lifetime. This one is from boq.

When Zulip has news for boq, it arrives as text, in the {JSON|jason} format. A Notice doesn't copy the parts it needs. It points into that text. And tick a says: a Notice can't outlive the text it was read from. If someone tried to keep one for later, it wouldn't compile.`,(X,at)=>{
  const c=X.code(`
pub struct Notice<'a> {
    event: &'a RawValue,
    users: &'a RawValue,
}`,{y:230,size:48,file:'boq/src/notice.rs (shortened)'});c.mark(0,'<\'a>',at('we can name'),at('When Zulip has'));c.hi([1,2],at('A Notice doesn\'t'),at('And tick a says'));c.mark(0,'<\'a>',at('And tick a says'));
  const up=X.up,d=X.code(['{"event": {"type": "message", …}, "users": [10, 11]}'],{y:760,size:up?30:44,file:'the text that arrived',a:at('it arrives as')});const e=at('It points into');X.box(up?110:930,up?620:430,up?616:300,96,{a:e-1.2,name:'event',size:42,tone:'main'});X.box(up?746:1290,up?620:430,up?396:300,96,{a:e-1,name:'users',size:42,tone:'read'});const p=d.pos(0,'{"type"'),q=d.pos(0,'[10');X.arrow(up?[418,726]:[1080,540],[p[0]+120,p[1]-34],{a:e,tone:'main',vert:true});X.arrow(up?[944,726]:[1440,540],[q[0]+60,q[1]-34],{a:e+.4,tone:'read',vert:true});d.mark(0,'{"type": "message", …}',e+.4);d.mark(0,'[10, 11]',e+.8,INF,'read');
});
scene('elide',{set:'cobalt',sec:S103,head:'Why you rarely write them'},`
So why haven't you seen tick a everywhere? Because Rust fills it in for the usual cases, using three rules.

One. Every reference that goes in gets a lifetime of its own. Two. If only one goes in, whatever comes out has that same lifetime. Three. In a method, whatever comes out has the lifetime of self.

First word takes one reference, so rule two settles it. Longest takes two. No rule fits, so you have to say it.`,(X,at)=>{
  const w0=X.code(['fn first_word(s: &str) -> &str','fn first_word<\'a>(s: &\'a str) -> &\'a str'],{y:240,size:48,file:'What you write, and what Rust makes of it',a:.4,b:at('One.')-.25});w0.show([1],at('Because Rust fills'));w0.hi(1,at('Because Rust fills'),at('One.')-.25,'read');
  [['each reference going in has its own lifetime','Every reference that'],['one going in: the result has that one','If only one'],['a method: the result has the lifetime of self','In a method']].forEach(([s,w],i)=>{const y=236+i*122;X.box(110,y,100,96,{a:at(['One.','Two.','Three.'][i]),name:i+1+'',size:52,mono:false,tone:'main'});X.text(s,250,y+20,{a:at(w),size:48,bold:600,w:1540})});
  const c=X.code(['fn first_word(s: &str) -> &str','fn longest(x: &str, y: &str) -> &str'],{y:640,size:48,a:at('First word takes')});c.hi(0,at('First word takes'),at('Longest takes'),'read');c.hi(1,at('Longest takes'),INF,'accent');X.text('rule 2: fine',1285,670,{a:at('so rule two'),size:46,tone:'read',w:570});X.text('x or y? You have to say',1285,742,{a:at('No rule fits'),size:44,tone:'accent',w:590});
});
scene('stat',{set:'cobalt',sec:S103,head:'’static: good for the whole program'},`
There's one lifetime with a fixed name: tick static. It means the reference is good for as long as the program runs. Text in quotes has it, because it's stored inside the program itself.

Sometimes an error message suggests adding it. Be careful. Most of the time, the real problem is a reference to something that's gone too soon. Fix that instead.`,(X,at)=>{
  const c=X.code(['let s: &\'static str = "I have a static lifetime.";'],{y:240,size:48});c.mark(0,'\'static',at('tick static'));c.mark(0,'"I have a static lifetime."',at('Text in quotes'),INF,'read');X.bar(110,430,1700,84,'the whole program',{a:at('for as long as the program'),tone:'main',d:1.2,size:42});X.verdict(false,'“help: consider using the `\'static` lifetime”',110,640,{a:at('Sometimes an error')});X.verdict(true,'Find what is dropped too soon, and fix that',110,750,{a:at('Fix that instead')-.6});
});
scene('quiz',{set:'cobalt',sec:S103,head:'Does this compile?'},`
Your turn. This function always returns its first argument. Look closely at the signature. Then look at the caller. Does it compile? [5]

Yes. Only x has tick a. So the result is tied to x, and to nothing else. It doesn't matter that b is already gone. That's what the names are for. They tell the caller which argument the result depends on.`,(X,at)=>{
  const c=X.code(`
fn first<'a>(x: &'a str, y: &str) -> &'a str { x }

let a = String::from("keep me");
let r;
{
    let b = String::from("short");
    r = first(&a, &b);
}
println!("{r}");`,{y:230,size:46});c.hi(0,at('Look closely'),at('Then look at'));c.hi([2,3,4,5,6,7,8],at('Then look at'),at('Does it compile'));X.think(at('Does it compile'),at('Yes.')-.2,955);
  c.mark(0,'\'a str,',at('Only x has'),INF,'read');c.mark(0,'\'a str {',at('So the result is')-.2,INF,'read');c.mark(6,'&a',at('So the result is'),INF,'read');c.hi(5,at('It doesn\'t matter'),at('That\'s what the names'));X.verdict(true,'Compiles, and prints “keep me”',110,930,{a:at('Yes.')});
});
scene('recap',{set:'cobalt',sec:'Chapter 10',head:'What to remember',tail:1},`
That's chapter ten. Generics: write it once, for many types. It costs nothing when the program runs.

Traits say what a type can do. A bound asks for one.

Lifetimes say how long a reference is good for. They describe it, they don't change it.

And that's the heart of Rust. The next chapters build on it: tests, closures and iterators, threads, and async. But most of boq, you can read now. Pick a file, find the pub functions, and start there.`,(X,at)=>{
  X.recap(['Generics: write it once, for many types, at no extra cost.','Traits say what a type can do. A bound asks for one.','Lifetimes describe how long a reference is good for.','Most of boq is readable now. Start with the pub functions.'],[at('Generics: write'),at('Traits say'),at('Lifetimes say'),at('Pick a file')]);
});
})();
