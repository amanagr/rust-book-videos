(()=>{
chapter({num:5,title:'Structs'});
const S51='5.1  Defining structs',S52='5.2  An example program',S53='5.3  Methods';
scene('open',{set:'pine',tail:.4},`
Chapter five is about structs. A struct groups values that belong together, and gives each part a name.

We'll define a few, see how ownership works field by field, build a small example program, and then add methods.`,(X,at)=>{
  X.title('5','Structs','The Rust Book, Brown University edition');
  [['5.1','Defining structs','define a few'],['5.2','An example','build a small'],['5.3','Methods','add methods']].forEach(([n,s,w],i)=>X.box(110+i*575,800,550,130,{a:at(w),name:s,sub:n,mono:false,size:42}));
});
scene('define',{set:'pine',sec:S51,head:'Give every part a name'},`
Here's a struct for a user account. Each part has a name and a type. Those parts are called fields. The definition works like a blank form.

To use it, you make an instance, and fill in every field. The order doesn't matter, because the fields have names.

You read a field with a dot. You can change one with a dot too, as long as the whole instance is mutable. Rust won't let you mark just one field as mutable.`,(X,at)=>{
  const i=at('To use it')-.2;
  const c=X.code(`
struct User {
    active: bool,
    username: String,
    email: String,
    sign_in_count: u64,
}`,{y:230,size:35,a:at('Here\'s a struct')});c.hi([1,2,3,4],at('Each part has'),at('The definition'));
  const d=X.code(`
let mut user1 = User {
    active: true,
    username: String::from("ferris"),
    email: String::from("a@b.com"),
    sign_in_count: 1,
};
user1.email = String::from("c@d.com");`,{y:622,size:32,a:i});
  d.hi([1,2,3,4],at('fill in every'),at('You read'));d.mark(0,'mut',at('the whole instance'),INF);d.hi(6,at('You can change'),at('Rust won\'t'));
  const f=X.frame('User',['active','username','email','sign_in_count'],{x:1000,y:300,w:810,vw:360,rh:X.up?84:104,size:42,a:at('works like a blank')-.1});
  const t=at('fill in every');[['true'],['"ferris"'],['"a@b.com"'],['1']].forEach(([v],k)=>f.val(k,v,t+k*.35,{size:42,to:k==2?at('You can change')+.8:undefined}));
  f.val(2,'"c@d.com"',at('You can change')+.8,{size:42,tone:'main'});
  X.text('user1',1000,240,{mono:true,size:44,a:i+.4,tone:'main'});
});
scene('short',{set:'pine',sec:S51,head:'Two shortcuts, and one move'},`
When a function builds a struct, the parameter and the field often share a name. Then you can write it once.

And when a new instance is mostly like an old one, there's the struct update syntax. Two dots and user one means: take the remaining fields from there.

Watch the ownership, though. The username is a String, so it moves into user two. Active and the count are simple values, so they're copied. The email wasn't touched, so user one still has it. But user one as a whole can't be used anymore, because one of its parts is gone.`,(X,at)=>{
  const z=at('And when a new')-.2;
  const c=X.code(`
fn build_user(email: String, username: String) -> User {
    User {
        active: true,
        username: username,
        email: email,
        sign_in_count: 1,
    }
}`,{y:240,size:42,b:z});const o=at('write it once');c.hi([3,4],at('often share'),z);c.sub(3,o,'        username,');c.sub(4,o,'        email,');
  const d=X.code(`
let user2 = User {
    email: String::from("e@f.com"),
    ..user1
};`,{y:220,size:38,a:z+.3});d.hi(2,at('Two dots'),at('Watch the'));
  const y=540,[W,V,F]=X.up?[506,200,30]:[760,300,38],f=X.frame('user1',['active','username','email','sign_in_count'],{x:110,y,w:W,vw:V,rh:86,size:X.up?30:40,a:z+.4}),g=X.frame('user2',['active','username','email','sign_in_count'],{x:X.up?636:1050,y,w:W,vw:V,rh:86,size:X.up?30:40,a:z+.6});
  ['true','"ferris"','"c@d.com"','1'].forEach((v,k)=>{if(k!==1)f.val(k,v,z+.5+k*.08,{size:F})});const m=at('it moves into'),s=f.slot(1),q=g.slot(1);
  X.cell('"ferris"',s.w,s.h-6,[[z+.6,{x:s.x,y:s.y}],[m,{x:q.x,y:q.y,lift:50},1]],{size:F,tone:'main'});f.gone(1,m+.6);
  g.val(2,'"e@f.com"',z+.9,{size:F});const k=at('Active and the');g.val(0,'true',k,{from:f.slot(0),size:F,tone:'read'});g.val(3,'1',at('and the count'),{from:f.slot(3),size:F,tone:'read'});
  X.verdict(true,'user1.email still works',1050,250,{a:at('so user one still'),size:42});X.verdict(false,'user1 as a whole doesn’t',1050,340,{a:at('can\'t be used anymore')-.4,size:42});
});
scene('tuple',{set:'pine',sec:S51,head:'Tuple structs, and structs with nothing in them'},`
Sometimes names for the fields would just be noise. A tuple struct has a name, but its fields are only numbered.

Color and Point both hold three numbers. Still, they're different types. So if a function wants a Point, you can't hand it a Color by mistake.

A struct can even have no fields at all. That's a unit-like struct. It's for types that need behavior but no data.`,(X,at)=>{
  const c=X.code(`
struct Color(i32, i32, i32);
struct Point(i32, i32, i32);

let black = Color(0, 0, 0);
let origin = Point(0, 0, 0);
let x = origin.0;`,{y:230,size:42});c.hi([0,1],at('A tuple struct'),at('Color and Point'));c.hi(5,at('only numbered'),at('Color and Point'));
  const t=at('So if a function');const w=at('Color and Point both');
  X.box(1110,230,320,180,{a:w,name:'Color',sub:'0, 0, 0',size:46,ss:46,tone:'main'});X.box(1490,230,320,180,{a:w+.3,name:'Point',sub:'0, 0, 0',size:46,ss:46,tone:'read'});X.text('≠',1430,270,{a:at('different types'),size:70,w:60,align:'center'});
  X.code(['fn move_to(p: Point) { … }','','move_to(black);'],{x:1110,y:460,size:40,a:t}).hi(2,at('you can\'t hand'),INF,'accent');
  X.err(['error[E0308]: mismatched types'],{x:1110,y:740,a:at('by mistake')});
  X.code(['struct AlwaysEqual;'],{y:740,size:42,a:at('A struct can even')});
});
scene('owned',{set:'pine',sec:S51,head:'Let structs own their data'},`
User holds Strings, not {&str|ampersand stir}. That's on purpose. Each user owns its text, so the text lives exactly as long as the user does.

A struct can store references too. But then Rust has to know that whatever they point to lives long enough. So it asks for a lifetime. Missing lifetime specifier.

Lifetimes come in chapter ten. Until you need them, let your structs own their data.`,(X,at)=>{
  const s=at('A struct can store');
  const c=X.code(`
struct User {
    active: bool,
    username: String,
    email: String,
    sign_in_count: u64,
}`,{y:240,size:46});c.hi([2,3],at('User holds'),s,'read');c.sub(2,s,'    username: &str,');c.sub(3,s,'    email: &str,');c.hi([2,3],s,at('Until you'),'accent');
  const u=at('Until you need');c.sub(2,u,'    username: String,');c.sub(3,u,'    email: String,');c.hi([2,3],u,INF,'read');
  const f=X.frame('User',['username'],{x:1000,y:270,w:480,vw:130,size:40,a:at('Each user owns'),b:s});const o=X.heap('ferris',{x:1260,y:500,cw:80,ch:84,size:46,a:at('Each user owns')+.2,b:s,label:'its own text'});X.arrow(f.mid(0),[1500,436],{a:at('Each user owns')+.4,b:s,vert:true});
  const g=X.frame('User',['username'],{x:1000,y:270,w:480,vw:130,size:40,a:s+.2,b:u});const p=X.heap('ferris',{x:1260,y:500,cw:80,ch:84,size:46,a:s+.3,b:u,label:'text owned by someone else'});X.arrow(g.mid(0),[1500,436],{a:s+.6,b:u,vert:true,dash:true,tone:'main'});X.text('Will it live long enough?',1000,630,{a:at('whatever they point'),b:u,size:46,tone:'main'});
  X.err(['error[E0106]: missing lifetime specifier'],{y:790,a:at('Missing lifetime'),b:u});X.verdict(true,'Compiles',110,790,{a:u+.4});
});
scene('fields',{set:'pine',sec:S51,head:'Borrowing one field'},`
The borrow checker follows each field on its own. Borrow p dot x as mutable, and p dot x is on loan. So is p as a whole, because using p could touch x. But p dot y is still free.

That's why this fails. Print point wants to read all of p, while x is still in use. So finish with x first, or pass only the field you need.`,(X,at)=>{
  const c=X.code(`
let mut p = Point { x: 0, y: 0 };
let x = &mut p.x;
print_point(&p);
*x += 1;`,{y:250,size:42});const p=X.perms(['p','p.x','p.y'],{x:1160,y:250,s:98,nw:180,gap:36});for(const i of[0,1,2])p.set(i,'RWO',.5+i*.15);
  c.hi(1,at('Borrow p dot x'),at('That\'s why'));p.set(1,'',at('is on loan'));p.set(0,'',at('So is p'));c.hi(2,at('Print point'),at('So finish'),'accent');p.need(0,'R',at('wants to read'),at('So finish'));c.hi(3,at('while x is'),at('So finish'));
  X.err(['error[E0502]: cannot borrow `p` as immutable because it is','also borrowed as mutable'],{y:760,a:at('That\'s why this'),b:at('So finish')});
  const s=at('So finish');c.sub(2,s+.3,'*x += 1;');c.sub(3,s+.3,'print_point(&p);');p.set(0,'RWO',s+.9);p.set(1,'RWO',s+.9);X.verdict(true,'Compiles',110,770,{a:s+1});
});
scene('quiz',{set:'pine',sec:S51,head:'Does this compile?'},`
Your turn. Two mutable borrows of the same struct, at the same time. Does this compile? [3.5]

Yes. The borrows are for two different fields, and Rust can see that right here. Behind a method call it couldn't. It would only see a borrow of the whole struct.`,(X,at)=>{
  const c=X.code(['let mut p = Point { x: 1, y: 2 };','let x = &mut p.x;','let y = &mut p.y;','*x += 1;','*y += 1;'],{y:240,size:50});c.hi([1,2],at('Two mutable'),at('Does this'));
  X.think(at('Does this compile'),at('Yes.')-.2,840);const p=X.perms(['p','p.x','p.y'],{x:1200,y:240,s:98,nw:180,gap:36,a:at('Yes.')});p.set(0,'RWO',at('Yes.')+.1);p.set(1,'RWO',at('Yes.')+.1);p.set(2,'RWO',at('Yes.')+.1);
  const t=at('two different fields');c.hi(1,t,t+.8);p.set(1,'',t+.2);p.set(0,'',t+.2);c.hi(2,t+.8,at('Behind a'));p.set(2,'',t+1);X.verdict(true,'Compiles',110,760,{a:at('Yes.')});
  X.code(['let (x, y) = (p.x_mut(), p.y_mut());'],{y:850,size:38,a:at('Behind a method')});X.verdict(false,'E0499',1200,862,{a:at('It would only')});
});
scene('rect',{set:'clay',sec:S52,head:'From loose numbers to a struct'},`
Section five point two grows a small program, the area of a rectangle. The first version takes two numbers. It works, but nothing says the two belong together.

A tuple groups them. But now you have to remember which number is which. Dot zero, dot one.

With a struct, the code says what it means. Area takes one rectangle, and it only borrows it, so the caller can keep using it.`,(X,at)=>{
  const a=at('The first version'),b=at('A tuple groups'),s=at('With a struct');
  X.code(['fn area(width: u32, height: u32) -> u32 {','    width * height','}'],{y:230,size:38,a,w:1160}).only([],b);X.code(['fn area(dimensions: (u32, u32)) -> u32 {','    dimensions.0 * dimensions.1','}'],{y:480,size:38,a:b,w:1160}).hi(1,at('which number is'),s).only([],s);
  const c=X.code(['fn area(rectangle: &Rectangle) -> u32 {','    rectangle.width * rectangle.height','}'],{y:730,size:38,a:s,w:1160});c.hi(1,at('the code says'),at('Area takes'),'read');c.mark(0,'&Rectangle',at('it only borrows'));
  const r=h('div','','position:absolute;left:1390px;top:330px;width:330px;height:450px;border-radius:20px;background:linear-gradient(160deg,#ffdf80,#FFC933 55%);box-shadow:0 14px 0 #a17c12,0 30px 40px rgba(8,8,30,.35)');X.add(r);X.fade(r,at('the area of'));
  X.text('?',1390,268,{a:a,b:s,size:50,w:330,align:'center',mono:true});X.text('?',1735,530,{a:a,b:s,size:50,w:80,mono:true});X.text('width 30',1390,264,{a:s,size:48,w:330,align:'center'});X.text('height\n50',1735,500,{a:s,size:44,w:140});X.text('1500',1390,510,{a:a+.4,size:80,w:330,align:'center',tone:'ink',bold:700});
});
scene('debug',{set:'clay',sec:S52,head:'Printing a struct'},`
Try to print a rectangle, and the compiler stops you. Rectangle doesn't implement Display. Rust won't guess how your type should look to a user.

For debugging, you can ask for a standard format. Put derive Debug above the struct, and print with a colon and a question mark. Add a hash sign, and it's spread over several lines.

There's also the {dbg!|D B G} macro. It prints the file, the line, and the value, and then hands the value back. So you can drop it into the middle of an expression.`,(X,at)=>{
  const d=at('Put derive'),g=at('There\'s also')-.1;
  const c=X.code(['struct Rectangle {','    width: u32,','    height: u32,','}','println!("{rect1}");'],{y:230,size:38,w:760,b:g});
  c.hi(4,at('Try to print'),d,'accent');X.err(['error[E0277]: `Rectangle` doesn’t implement `std::fmt::Display`'],{y:700,a:at('Rectangle doesn\'t implement'),b:d});
  c.sub(0,d,'#[derive(Debug)] struct Rectangle {');c.hi(0,d,at('and print with'),'read');c.sub(4,at('and print with'),'println!("{rect1:?}");');c.hi(4,at('and print with'),at('Add a hash'),'read');c.sub(4,at('Add a hash'),'println!("{rect1:#?}");');c.hi(4,at('Add a hash'),g,'read');c.box.style.width='860px';
  X.term(['Rectangle { width: 30, height: 50 }'],{x:110,y:650,a:at('and print with')+.5,b:g,size:38,file:'{:?}'});X.term(['Rectangle {','    width: 30,','    height: 50,','}'],{x:1020,y:230,a:at('Add a hash')+.4,b:g,size:38,step:.1,file:'{:#?}',w:560});
  const e=X.code(['let rect1 = Rectangle {','    width: dbg!(30 * scale),','    height: 50,','};'],{y:240,size:44,a:g+.3});e.mark(1,'dbg!(30 * scale)',at('There\'s also')+.6);
  X.term(['[src/main.rs:10:16] 30 * scale = 60'],{x:110,y:620,a:at('It prints the file'),size:42,file:'Standard error'});X.text('60 goes into width',110,840,{a:at('hands the value'),size:48,tone:'read'});
});
scene('method',{set:'cobalt',sec:S53,head:'Methods belong to a type'},`
Our area function only makes sense for rectangles, so let's attach it to them. An impl block holds the functions that belong to a type. If the first parameter is self, the function is a method, and you call it with a dot.

{&self|Ampersand self} is short for this. It borrows the rectangle, for reading.

A method can even share its name with a field. With parentheses, Rust runs the method. Without them, it reads the field.`,(X,at)=>{
  const c=X.code(`
impl Rectangle {
    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn width(&self) -> bool {
        self.width > 0
    }
}`,{y:230,size:42,a:.6});c.show([4,5,6,7],at('A method can even'));c.hi(0,at('An impl block'),at('If the first'));c.mark(1,'&self',at('If the first'),at('A method can even'));
  const d=X.code(['rect1.area()'],{x:1080,y:230,size:46,a:at('you call it with')});
  X.code(['self: &Self'],{x:1080,y:400,size:46,a:at('is short for')}).hi(0,at('is short for')+.2);X.tile('R',120,[[at('for reading')-.3,{x:1500,y:392}]]);
  X.code(['rect1.width()    // the method','rect1.width      // the field'],{x:1080,y:600,size:38,a:at('With parentheses')}).hi(0,at('With parentheses'),at('Without them')).hi(1,at('Without them'));
});
scene('selfs',{set:'cobalt',sec:S53,head:'self tells you what a method needs'},`
How a method takes self tells you which permissions it needs. Ampersand self reads. Ampersand mut self also writes. And plain self takes ownership, so the caller gives the value away.

Take a rectangle that isn't marked mut. Calling area is fine. Set width needs write, so it's refused. Max takes ownership, and that's allowed. But from then on, rect has been moved, and even area is an error.`,(X,at)=>{
  const z=at('Take a rectangle')-.2;
  [['fn area(&self)','R','reads','Ampersand self'],['fn set_width(&mut self, …)','RW','reads and writes','Ampersand mut self'],['fn max(self, …)','RO','takes the value','And plain self']].forEach(([s,p,n,w],i)=>{const up=X.up,y=up?0:240+i*205,draw=()=>{X.code([s],{x:up?0:110,y,size:46,w:up?1032:880,a:at(w),b:z});[...p].forEach((l,k)=>X.tile(l,116,[[at(w)+.3+k*.12,{x:(up?30:1050)+k*150,y:y+(up?146:4)}],[z,{o:0},.3]]));X.text(n,up?360:1380,y+(up?176:32),{a:at(w)+.4,b:z,size:46,w:440})};if(up)X.group([0,0,1032,275],at(w),z,draw,[110,240+i*300]);else draw()});
  const c=X.code(['let rect = Rectangle { width: 0, height: 0 };','rect.area();','rect.set_width(0);','let max_rect = rect.max(other_rect);','rect.area();'],{y:240,size:40,a:z+.3});
  const p=X.perms(['rect'],{x:1290,y:240,s:98,nw:150,gap:36,a:z+.4});p.set(0,'RO',z+.7);
  c.hi(1,at('Calling area'),at('Set width'),'read');c.hi(2,at('Set width'),at('Max takes'),'accent');p.need(0,'W',at('needs write'),at('Max takes'));c.hi(3,at('Max takes'),at('But from then'));p.set(0,'',at('rect has been'));c.hi(4,at('and even area'),INF,'accent');p.need(0,'R',at('and even area'));
  X.err(['error[E0596]: cannot borrow `rect` as mutable, as it is not','declared as mutable'],{y:700,a:at('so it\'s refused'),b:at('Max takes')});X.err(['error[E0382]: borrow of moved value: `rect`'],{y:700,a:at('and even area')});
});
scene('dot',{set:'cobalt',sec:S53,head:'One dot is enough'},`
In C, you write a dot for an object, and an arrow for a pointer to one. Rust only has the dot. When you call a method, Rust adds the ampersand, the ampersand mut, or the star that the method needs. These two lines do the same thing.

It can do that safely, because the method's first parameter says exactly what's needed.`,(X,at)=>{
  X.code(['object.area();','pointer->area();'],{y:240,size:46,a:at('In C, you'),file:'C++',w:560});
  const c=X.code(['p1.distance(&p2);','(&p1).distance(&p2);'],{y:560,size:46,a:at('Rust only has'),file:'Rust'});c.show(1,at('These two lines')-.3);c.mark(1,'&p1',at('These two lines'));
  ['&','&mut','*'].forEach((s,i)=>X.cell(s,190,120,[[at(['the ampersand,','the ampersand mut','or the star'][i]),{x:1000+i*220,y:300}],[at('These two lines')-.3,{x:270,y:s=='&'?700:300,o:0,s:.4},.7]],{size:56,tone:'main'}));
  X.text('fn distance(&self, other: &Point) -> f64',1000,640,{a:at('the method\'s first'),size:34,mono:true,w:860,tone:'read'});
});
scene('assoc',{set:'cobalt',sec:S53,head:'Functions without self'},`
A function in an impl block doesn't have to take self. Then it isn't a method, but it still belongs to the type, and you call it with two colons. {String::from|String from} is one of these.

They're often used to build a value. This one makes a square. Self with a capital S is another name for the type we're in, Rectangle. And a type may have several impl blocks. It works the same.`,(X,at)=>{
  const c=X.code(`
impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }
}

let sq = Rectangle::square(3);`,{y:230,size:44});c.mark(1,'(size: u32)',at('doesn\'t have to'),at('you call it'));c.mark(6,'::',at('two colons'),at('They\'re often'));c.hi([1,2],at('This one makes'),at('Self with'));c.mark(1,'Self',at('Self with'),at('And a type'));c.mark(2,'Self',at('Self with'),at('And a type'));
  const r=h('div','','position:absolute;left:1390px;top:300px;width:300px;height:300px;border-radius:20px;background:linear-gradient(160deg,#ffdf80,#FFC933 55%);box-shadow:0 14px 0 #a17c12,0 30px 40px rgba(8,8,30,.35);display:flex;align-items:center;justify-content:center;font-size:70px;font-weight:700;color:#12133A');r.textContent='3 × 3';X.add(r);X.fade(r,at('This one makes'));
  X.code(['String::from("hi")'],{y:790,size:44,a:at('String::from')});
});
scene('badmove',{set:'cobalt',sec:S53,head:'Cannot move out of *self'},`
One error deserves a closer look. Set to max only has a mutable reference to its rectangle. But max wants to own it. So Rust says: cannot move out of star self.

Why so strict? Imagine the rectangle also had a name, a String. Max would take the rectangle, use it up, and free the name. But self still points at that rectangle. When the new value is written over it, Rust frees the old name again. A double free.

With only numbers inside, there's nothing to free. So you can opt in. Derive Copy and Clone, and the call works on a copy. Rust won't add Copy by itself. If you later gave the struct a String, every caller that relied on copying would break.`,(X,at)=>{
  const w=at('Why so strict')-.2,k=at('With only numbers')-.2;
  const c=X.code(`
impl Rectangle {
    fn set_to_max(&mut self, other: Rectangle) {
        *self = self.max(other);
    }
}`,{y:222,size:39});c.mark(1,'&mut self',at('only has a'),w);c.mark(2,'self.max(other)',at('But max wants'),w,'accent');
  X.err(['error[E0507]: cannot move out of `*self` which is behind a','mutable reference'],{y:680,a:at('cannot move out of star'),b:w});
  X.zone(110,610,640,330,'Stack',w+.3,k);X.zone(820,610,990,330,'Heap',w+.3,k);const f=X.frame('*self',['width, height','name'],{x:150,y:670,w:560,vw:170,rh:84,a:w+.4,b:k});f.val(0,'9, 9',w+.6,{size:34});
  const o=X.heap('r1',{x:930,y:750,cw:110,ch:96,size:52,a:at('Imagine the'),b:k,label:'the name'});f.ptr(1,o.left,{a:at('Imagine the')+.4,dead:at('and free the name')});o.free(at('and free the name')+.2);
  X.text('freed by max',1240,755,{a:at('and free the name')+.3,b:k,size:46,tone:'accent',w:500});X.text('and freed again by the write',1240,820,{a:at('Rust frees the old'),b:k,size:46,tone:'accent',w:570});
  const d=X.code(['#[derive(Copy, Clone)]','struct Rectangle {','    width: u32,','    height: u32,','}'],{y:620,size:39,a:k+.3});d.hi(0,at('Derive Copy'),INF,'read');X.verdict(true,'Compiles: self is copied',900,640,{a:at('the call works')});X.text('Opt in, on purpose.',900,740,{a:at('Rust won\'t add'),size:46});
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'A server you can only start once'},`
You'll meet all of this in boq, Zulip's Rust server. App server is a struct with three fields. New has no self, so it's an associated function, and it builds one.

Now look at run. It takes self, not a reference. So running the server uses it up. Nobody can run the same server twice, and the compiler checks that for you.`,(X,at)=>{
  const c=X.code(`
pub struct AppServer {
    app: Router,
    listener: TcpListener,
    shutdown_rx: shutdown::Receiver,
}`,{y:230,size:36,file:'boq/src/app_server.rs',w:860});c.hi([1,2,3],at('with three fields'),at('New has no'));
  const d=X.code(`
impl AppServer {
    pub async fn new(
        address: &SocketAddr,
        state: Arc<AppState>,
    ) -> Result<AppServer> { … }

    pub async fn run(mut self)
        -> Result<()> { … }
}`,{x:1010,y:230,size:36,a:at('App server is')+.4,w:800});d.hi([1,2,3,4],at('New has no'),at('Now look'));d.mark(6,'mut self',at('It takes self'));
  X.box(110,650,860,170,{a:at('So running'),name:'server.run().await',sub:'server is moved into run, and used up',size:44,ss:40});X.verdict(false,'A second run: use of moved value',110,870,{a:at('Nobody can run')});
});
scene('recap',{set:'cobalt',sec:'Chapter 5',head:'What to remember',tail:.8},`
That's chapter five. A struct names its parts, and borrowing one field leaves the others free.

For methods, look at self. Ampersand self reads, ampersand mut self writes, and self takes ownership.

Functions without self are called with two colons.

And cannot move out of star self means that a method wanted to own something you had only borrowed.`,(X,at)=>{
  X.recap(['A struct names its parts. Borrowing one field leaves the others free.','&self reads, &mut self writes, self takes ownership.','Functions without self are called with ::, like String::from.','“Cannot move out of *self”: it wants to own what you borrowed.'],[at('A struct names'),at('For methods'),at('Functions without'),at('And cannot')]);
});
})();
