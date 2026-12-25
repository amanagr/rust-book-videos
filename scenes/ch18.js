(()=>{
chapter({num:18,title:'Objects, the Rust way'});
const S1='18.1  What’s there, what isn’t',S2='18.2  Trait objects',S3='18.3  A design pattern',S5='18.5  Design trade-offs';
scene('open',{set:'clay',tail:.4},`
Chapter eighteen asks a question. Is Rust object-oriented?

If you come from Python or TypeScript, you'll look for classes here, and you won't find any. But most of what you want from a class is there. It's just in different places. And one thing is missing, on purpose: inheritance.`,(X,at)=>{
  X.title('18','Objects, the Rust way','The Rust Book, Brown University edition');
  const m=at('But most of');[['data with methods','yes','read',m],['private parts','yes','read',m+.7],['inheritance','no','accent',at('And one thing')]].forEach(([n,s,c,a],i)=>X.box(110+i*575,800,550,150,{a,name:n,sub:s,mono:false,size:48,ss:44,tone:c}));
});
scene('hide',{set:'clay',sec:S1,head:'Data, methods, and private parts'},`
An object is data, with methods that work on it. In Rust, the data sits in a struct. And the methods are in an impl block.

You can also hide what's inside. This struct is public, but its fields aren't. It has a list of numbers, and their average. From outside, you can call add. But you can't touch the list. So nobody can push a number, and forget about the average.

And if you want to store all of that in another way next year, go ahead. Nobody outside will notice.`,(X,at)=>{
  const c=X.code(['pub struct AveragedCollection {','    list: Vec<i32>,','    average: f64,','}','impl AveragedCollection {','    pub fn add(&mut self, value: i32) {','        self.list.push(value);','        self.update_average();','    }','    pub fn average(&self) -> f64 { self.average }','    fn update_average(&mut self) { … }','}'],{y:230,size:40});c.hi([0,1,2,3],at('In Rust, the data'),at('And the methods'));c.hi([4,5,6,7,8,9,10,11],at('And the methods'),at('You can also'),'read');c.mark(0,'pub',at('This struct is public'),at('It has a list'));c.hi([1,2],at('but its fields'),at('From outside'),'accent');
  X.text('from outside',1390,246,{a:at('From outside'),size:44,w:420,tone:'lamp'});X.verdict(true,'c.add(5)',1390,320,{a:at('From outside')+.3,size:46});X.verdict(false,'c.list.push(5)',1390,410,{a:at('But you can\'t'),size:46});X.text('field `list` of struct `AveragedCollection` is private',1390,500,{a:at('But you can\'t')+.4,size:38,w:420,tone:'accent'});c.hi([6,7],at('So nobody can'),at('And if you want'),'read');X.box(1390,760,420,180,{a:at('And if you want'),name:'free to change',sub:'nobody will notice',mono:false,size:48,ss:38,tone:'read'});
});
scene('inherit',{set:'clay',sec:S1,head:'What people use inheritance for'},`
Now, inheritance. Rust doesn't have it. So what do people use it for?

First, to share code. In Rust, a trait can do that. It can bring a method that's already written. And everyone who has the trait gets it for free.

Second, to say that many different types can do the same job. A button and a text field aren't the same, but you can draw both of them. For that, Rust has trait objects. And they're what this chapter is really about.`,(X,at)=>{
  const a=at('First, to share'),b=at('Second, to say');X.code(['class Dog(Animal):','    …'],{y:236,size:54,file:'Python',a:.5,b:a-.1});X.verdict(false,'not in Rust',880,330,{a:at('Rust doesn\'t have it'),b:a-.1,size:58});X.box(110,236,850,130,{a,name:'to share code',mono:false,size:54,tone:'main'});X.code(['trait Summary {','    fn summarize(&self) -> String {','        String::from("(Read more...)")','    }','}'],{y:400,size:34,w:850,a:at('In Rust, a trait')}).hi(2,at('It can bring'),b,'read');X.text('a trait with a ready-made method',110,740,{a:at('It can bring'),size:44,w:850,tone:'lamp'});
  X.box(1000,236,810,130,{a:b,name:'many types, one job',mono:false,size:54,tone:'sky'});X.box(1000,410,390,130,{a:at('A button and'),name:'Button',size:48});X.box(1420,410,390,130,{a:at('A button and')+.4,name:'TextField',size:48});X.arrow([1195,560],[1330,660],{a:at('but you can draw'),hv:true,tone:'read'});X.arrow([1615,560],[1480,660],{a:at('but you can draw')+.2,hv:true,tone:'read'});X.box(1200,680,410,130,{a:at('but you can draw')+.4,name:'Draw',size:54,tone:'read'});X.text('trait objects',1000,840,{a:at('For that, Rust'),size:52,w:810,align:'center',tone:'lamp'});
});
scene('dyn',{set:'cobalt',sec:S2,head:'A list of different things'},`
Say that you write a library for buttons and windows. A screen has a list of things to draw. But you can't know what people will put in there. They'll bring types of their own.

So you write a trait, Draw. And the screen has a vector of these. Read it from the inside. dyn Draw means: something that can draw. We don't know what it is. So we don't know how big it is, either. And that's why it sits in a box.

Now the screen goes through its list, and tells everyone: draw. It doesn't care what they are.`,(X,at)=>{
  const c=X.code(['trait Draw {','    fn draw(&self);','}','','struct Screen {','    components: Vec<Box<dyn Draw>>,','}'],{y:230,size:42,w:1103});const r=at('Now the screen goes');const c2=X.code(['for component in self.components.iter() {','    component.draw();','}'],{y:750,size:42,a:r});c.hi([0,1,2],at('So you write a trait'),at('And the screen has a vector'));c.mark(5,'dyn Draw',at('dyn Draw means'),at('And that\'s why'));c.mark(5,'Box<',at('And that\'s why'),r,'read');c2.hi([0,1],r+.3,INF,'read');
  const L=[['Button',220,96,at('A screen has')],['TextField',280,150,at('A screen has')+.5],['their own',250,110,at('They\'ll bring')]];let y=250;L.forEach(([n,w,hh,t],i)=>{X.heap([''],{x:1236,y:y+hh/2-40,cw:90,ch:80,a:at('And that\'s why')+i*.15,tone:'main'});X.arrow([1281,y+hh/2],[1386,y+hh/2],{a:at('And that\'s why')+.3+i*.15,d:.3});X.box(1400,y,w,hh,{a:t,name:n,size:42,mono:i<2,tone:i<2?'read':'sky'});X.text('draw!',1400+w+14,y+hh/2-26,{a:r+1+i*.5,size:40,w:130,tone:'lamp'});y+=hh+70});
});
scene('generic',{set:'cobalt',sec:S2,head:'Isn’t that what generics are for?'},`
Couldn't you use a generic for that? Not quite. With Screen of T, you choose one type for the whole screen. All buttons, or all text fields. If that's all you need, take it. It's faster.

With dyn, every place in the list can hold something else.`,(X,at)=>{
  const d=at('With dyn, every');const a=X.code(['struct Screen<T: Draw> {','    components: Vec<T>,','}'],{y:230,size:42,w:690});a.mark(1,'Vec<T>',at('you choose one'),d);X.code(['struct Screen {','    components: Vec<Box<dyn Draw>>,','}'],{x:840,y:230,size:42,w:970,a:d}).mark(1,'dyn Draw',d+.3,INF,'read');
  [0,1,2].forEach(i=>X.box(110,520+i*120,690,100,{a:at('All buttons')+i*.2,name:'Button',size:44,tone:'main'}));X.text('one kind, and faster',110,900,{a:at('If that\'s all'),size:46,w:690,align:'center',tone:'lamp'});[['Button','main'],['TextField','read'],['SelectBox','sky']].forEach(([n,t],i)=>X.box(840,520+i*120,970,100,{a:d+.5+i*.3,name:n,size:44,tone:t}));X.text('any mix',840,900,{a:d+1.6,size:46,w:970,align:'center',tone:'lamp'});
});
scene('table',{set:'cobalt',sec:S2,head:'How it finds the right method'},`
How does Rust find the right draw? A box with a trait object is two pointers. One goes to the value. The other one goes to a small table with the methods of that type. So when you call draw, your program looks into the table first, and then it jumps. That's called dynamic dispatch.

With a generic, the compiler knows the type. So it calls the method directly. It makes a copy of the code for each type. That runs faster. But it takes longer to compile, and your program gets bigger.`,(X,at)=>{
  const p=at('A box with a trait'),g=at('With a generic');const up=X.up,[tx,ty]=up?[30,300]:[800,474],draw=()=>{X.text('Box<dyn Draw>',up?0:110,up?0:250,{a:p,size:44,mono:true,bold:500,w:500});X.heap(['',''],{x:up?0:110,y:up?70:320,cw:up?170:180,ch:up?110:130,a:p+.2,tone:'main'});X.box(up?580:760,up?70:250,up?452:420,110,{a:at('One goes to the value'),name:'Button { … }',size:42,tone:'read'});X.arrow(up?[263,125]:[200,385],up?[564,125]:[744,305],{a:at('One goes to the value'),tone:'read'});
  X.zone(up?0:760,up?250:410,up?1032:1050,250,up?'\u00a0':'methods of Button',at('The other one goes'));if(up)X.text('methods of Button',200,262,{a:at('The other one goes'),size:34,w:800,tone:'lamp'});X.arrow(up?[85,125]:[388,385],up?[85,236]:[744,540],{a:at('The other one goes'),tone:'sky',vert:up});[['draw','Button::draw'],['drop','how to free it'],['size','how big it is']].forEach(([k,v],i)=>{X.text(k,tx,ty+i*58,{a:at('The other one goes')+.4+i*.15,size:40,mono:true,bold:500,w:200,tone:'sky'});X.text(v,tx+210,ty+i*58,{a:at('The other one goes')+.4+i*.15,size:40,w:700,mono:!i,bold:500})});const w=h('div','',`position:absolute;left:${tx-16}px;top:${ty-4}px;width:520px;height:58px;border-radius:12px;border:5px solid ${TONES.main}`);X.add(w);X.fade(w,at('So when you call'),g)};if(up)X.group([0,0,1032,500],p,undefined,draw,[110,250]);else draw();
  X.box(110,up?800:730,up?505:835,230,{a:at('That\'s called dynamic'),name:'dyn Draw',sub:['looks it up while it runs','one copy of the code'],size:52,ss:42,tone:'main'});X.box(up?637:975,up?800:730,up?505:835,230,{a:g,name:'<T: Draw>',sub:['known when it’s compiled','one copy for each type'],size:52,ss:42,tone:'read'});
});
scene('infer',{set:'cobalt',sec:S2,head:'A small trap'},`
Here's a trap that the Brown edition shows. You take the list out, and give it a name of its own. And now it doesn't compile. Mismatched types.

Rust looks at the first box, and thinks: aha, a list of select boxes. So the button doesn't fit.

You have to say what you mean. This is a vector of boxes, and in each box, there's something that can draw. Now it compiles.`,(X,at)=>{
  const w=at('You have to say');const c=X.code(['let components = vec![','    Box::new(SelectBox { /* … */ }),','    Box::new(Button { /* … */ }),','];','let screen = Screen { components };'],{y:230,size:46,w:1290});c.hi(1,at('Rust looks at'),at('So the button'),'read');c.hi(2,at('So the button'),w,'accent');c.sub(0,w+.5,'let components: Vec<Box<dyn Draw>> = vec![');c.mark(0,'Vec<Box<dyn Draw>>',w+.9,INF,'read');X.err(['error[E0308]: mismatched types','expected `SelectBox`, found `Button`'],{y:690,size:46,a:at('Mismatched types'),b:w});X.verdict(true,'compiles',110,700,{a:at('Now it compiles'),size:54});
});
scene('quiz1',{set:'cobalt',sec:S2,head:'Can you get it back?'},`
Your turn. This list holds a number and a string. All we say about them is that they can print themselves for debugging. Then we take the first one out, and want to have our number back. Does it compile? [6]

No. Once it's a dyn Debug, Rust only knows that it has Debug. It could be anything. So all that you can do with it, is what Debug offers.`,(X,at)=>{
  const y=at('No. Once it');const c=X.code(['let n = 1;','let s = String::from("Hello");','let v: Vec<&dyn Debug> = vec![&n, &s];','let n_ref = v[0] as &i32;','println!("{}", n_ref + 1);'],{y:230,size:52});c.hi([0,1],at('This list holds'),at('All we say'));c.mark(2,'&dyn Debug',at('All we say'),at('Then we take'));c.hi(3,at('Then we take'),at('Does it compile'));X.think(at('Does it compile'),y-.2,955);c.hi(3,y,INF,'accent');X.err(['error[E0605]: non-primitive cast: `&dyn Debug` as `&i32`'],{y:720,size:46,a:y+.2});X.box(110,870,1245,120,{a:at('So all that'),name:'dyn Debug: only what Debug offers',mono:false,size:50,tone:'read'});
});
scene('state',{set:'plum',sec:S3,head:'A blog post and its states'},`
The book has a bigger example, a blog. A post starts as a draft. Somebody asks for a review. When it's approved, it's published. And only then, you may see the text.

The classic way goes like this. Each state is a struct of its own, and the post holds one of them. In Rust, that's a box with a dyn State.

There's a trick in here that's worth knowing. To get to the next state, we have to take the old one out. But a struct can't have a hole in it. So the state sits in an Option. take gives us the old one, and leaves None behind, until the new one is there.`,(X,at)=>{
  [['Draft','A post starts','sky'],['PendingReview','Somebody asks','main'],['Published','it\'s published','read']].forEach(([n,w,t],i)=>{X.box(110+i*610,236,480,110,{a:at(w),name:n,size:46,tone:t});if(i<2)X.arrow([604+i*610,291],[706+i*610,291],{a:at(['Somebody asks','When it\'s approved'][i]),d:.3})});
  const c=X.code(['struct Post {','    state: Option<Box<dyn State>>,','    content: String,','}','','fn request_review(&mut self) {','    if let Some(s) = self.state.take() {','        self.state = Some(s.request_review())','    }','}'],{y:392,size:40,a:at('The classic way')});c.mark(1,'Box<dyn State>',at('In Rust, that'),at('There\'s a trick'));c.mark(1,'Option<',at('So the state sits'),at('take gives us'));c.mark(6,'.take()',at('take gives us'),INF,'read');
  X.text('state',1420,418,{a:at('To get to the next'),size:46,mono:true,bold:500,w:200});const H=X.heap(['Draft'],{x:1420,y:480,cw:390,ch:110,size:46,a:at('To get to the next'),tone:'sky'});const t=at('take gives us');H.set(0,t+.5,'None');H.set(0,at('until the new one'),'PendingReview');X.box(1290,690,520,130,{a:at('and leaves None'),name:'take() leaves None',size:40,tone:'read'});
});
scene('types',{set:'plum',sec:S3,head:'Let the types say it'},`
But Rust can do better. Make every state a type of its own. A draft post, a pending review post, and a post. Each step takes self. So the old one is gone, and you get the next one.

And now, look at what's missing. A draft has no method for its content. If somebody tries to show a draft, that isn't a bug that you'll find some day. It doesn't even compile.

Make mistakes impossible to write. You'll hear that a lot from people who use Rust.`,(X,at)=>{
  const c=X.code(['impl DraftPost {','    fn add_text(&mut self, text: &str) { … }','    fn request_review(self) -> PendingReviewPost { … }','}','impl PendingReviewPost {','    fn approve(self) -> Post { … }','}','impl Post {','    fn content(&self) -> &str { … }','}'],{y:230,size:38});c.mark(0,'DraftPost',at('A draft post, a'),at('Each step takes'),'sky');c.mark(4,'PendingReviewPost',at('a pending review'),at('Each step takes'));c.mark(7,'Post',at('and a post'),at('Each step takes'),'read');c.mark(2,'self',at('Each step takes'),at('and you get'));c.mark(5,'self',at('Each step takes')+.2,at('and you get'));c.mark(2,'PendingReviewPost',at('and you get'),at('And now, look'),'read');c.mark(5,'Post',at('and you get')+.3,at('And now, look'),'read');c.hi(8,at('A draft has no'),INF,'read');
  X.box(1440,300,370,130,{a:at('A draft has no'),name:'no content()',size:44,tone:'accent'});X.err(['error[E0599]: no method named `content` found for struct `DraftPost`'],{y:925,size:40,a:at('It doesn\'t even')});
});
scene('quiz2',{set:'plum',sec:S3,head:'Enum, or trait object?'},`
Your turn. You could also write the states as an enum, with a match in every method. So when is the trait object the better choice? [6]

When other people should be able to add a state. An enum is a closed list, and only you can add to it. A trait is open.

But a closed list has a good side. When you add something, the compiler shows you every match where you forgot it.`,(X,at)=>{
  const y=at('When other people');const c=X.code(['self.state = match self.state {','    Draft => PendingReview,','    PendingReview => PendingReview,','    Published => Published,','};'],{y:230,size:46});X.think(at('So when is'),y-.2,955);X.code(['state: Option<Box<dyn State>>'],{x:1170,y:230,w:640,size:32,a:at('So when is the trait')}); 
  X.box(975,690,835,180,{a:y,name:'dyn State: open',sub:'other people can add one',mono:false,size:56,ss:44,tone:'main'});X.box(110,690,835,180,{a:at('An enum is a closed'),name:'enum: closed',sub:'only you can add one',mono:false,size:56,ss:44,tone:'read'});X.verdict(true,'the compiler finds every match you forgot',110,920,{a:at('When you add'),size:48});
});
scene('design',{set:'pine',sec:S5,head:'Which one would you build?'},`
The Brown edition has one more part: how do you choose between designs? Here's one of its examples. A game loads pictures, and many parts of the game use them. So what should load give back?

A reference? Then the manager stays borrowed, and you can't load a second one. An Rc? Then everybody can keep it, but it's hard to say when it's freed.

Or a handle. That's just a number. You can copy it, and keep it for as long as you like. And when you need the picture, you ask the manager for it. In the end, one owner frees everything at once.`,(X,at)=>{
  const c=X.code(['fn load(&mut self, path: &str) -> ???'],{y:230,size:50});const R=[at('A reference? Then'),at('An Rc? Then'),at('Or a handle')];c.mark(0,'???',at('So what should'),R[0]);c.sub(0,R[0],'fn load(&mut self, path: &str) -> &Asset');c.sub(0,R[1],'fn load(&mut self, path: &str) -> Rc<Asset>');c.sub(0,R[2],'fn load(&mut self, path: &str) -> Handle');c.box.style.width='1400px';
  [['&Asset','the manager stays borrowed','accent','then the manager'],['Rc<Asset>','easy to keep, but freed when?','main','but it\'s hard'],['Handle(7)','a number: copy it, keep it','read','That\'s just a']].forEach(([n,s,t,w],i)=>{X.box(110,420+i*180,460,150,{a:R[i],name:n,size:50,tone:t});X.text(s,620,[438,642,822][i],{a:at(w[0]==='t'?'Then the manager':w),size:50,w:1190})});
  X.err(['error[E0499]: cannot borrow `m` as mutable more than once'],{x:620,y:502,size:32,a:at('and you can\'t load'),w:1190});
});
scene('boqkey',{set:'clay',sec:'In Zulip’s boq',head:'boq uses a handle'},`
And that's just what boq does. A client is an open window of Zulip somewhere. boq has to find it by its queue, by its user, and by its organization. So who owns it?

One big list does. It's called a slab. All the others only have a client key. And that's a number, inside of a struct of its own.

So there are no references that point at each other, and no Rc. And you can't mix it up with any other number, because it has a type of its own.`,(X,at)=>{
  const c=X.code(['pub struct ClientKey(usize);','','pub struct Queues {','    clients: Slab<Client>,','    clients_by_queue_id: HashMap<QueueId, ClientKey>,','    user_clients: HashMap<UserId, HashSet<ClientKey>>,','    realm_clients_all_streams: HashMap<RealmId, HashSet<ClientKey>>,','}'],{y:230,size:39,file:'boq/src/queues.rs'});c.hi(4,at('by its queue'),at('by its user'));c.hi(5,at('by its user'),at('and by its organization'));c.hi(6,at('and by its organization'),at('So who owns'));c.hi(3,at('One big list'),at('All the others'),'read');[4,5,6].forEach((l,i)=>c.mark(l,'ClientKey',at('All the others')+i*.15,at('So there are no')));c.hi(0,at('And that\'s a number'),at('So there are no'));
  const slab=X.up?[0,1150,128,8]:[640,868,158,8],draw=()=>{const[x,y,cw,gap]=slab;if(X.up)X.text('Slab',0,1032,{a:at('One big list'),size:40,mono:true,bold:500,w:110,tone:'read'});X.heap(['','','','','','',''],{x,y,cw,gap,ch:100,size:36,a:at('One big list'),tone:'second'});[0,1,2,3,4,5,6].forEach(i=>X.text(''+i,x+i*(cw+gap),y-50,{a:at('One big list'),size:36,w:cw,align:'center',tone:i===3?'main':'lamp'}));X.box(x+3*(cw+gap),y,cw,100,{a:at('All the others')+.5,name:'client',size:X.up?30:34,tone:'main'})};X.box(110,868,340,100,{a:at('All the others'),name:'ClientKey(3)',size:36,tone:'main'});if(X.up)X.group([0,1032,944,226],at('One big list'),undefined,draw);else draw();if(!X.up)X.text('Slab',520,892,{a:at('One big list'),size:40,mono:true,bold:500,w:110,tone:'read'});
});
scene('boqdyn',{set:'clay',sec:'In Zulip’s boq',head:'A trait object, borrowed'},`
There's a trait object in there as well. These are two questions to the database. One of them sends a text, and the other one sends a number. But both go through the same function.

So its list is made of this. Anything that can be sent to SQL. And there's no box here, only the and sign in front. The function just looks at the value for this one call, so borrowing it is enough.`,(X,at)=>{
  const a=X.code(['.query_opt(sql, &[(&session_id, db::Type::TEXT)])','.query_opt(sql, &[(&user_id, db::Type::INT4)])'],{y:230,size:44,file:'boq/src/auth.rs'});a.mark(0,'&session_id',at('One of them sends'),at('But both go'));a.mark(1,'&user_id',at('and the other one'),at('But both go'),'read');const c=X.code(['pub async fn query_opt(','    self,','    sql: &str,','    params: &[(&(dyn ToSql + Sync), Type)],',') -> Result<(Connection, Option<Row>)> {'],{y:490,size:44,file:'boq/src/db.rs',a:at('But both go')});c.mark(3,'dyn ToSql + Sync',at('Anything that can'),at('And there\'s no box'));c.mark(3,'&(',at('only the and sign'),INF,'read');X.box(1330,650,480,150,{a:at('Anything that can'),name:'text, number, …',sub:'if it has ToSql',mono:false,size:46,ss:40,tone:'main'});
});
scene('recap',{set:'clay',sec:'Chapter 18',head:'What to remember',tail:.8},`
That's chapter eighteen. Structs and impl blocks give you objects with private parts. There's no inheritance.

A box with dyn and a trait can hold any type that has this trait. It looks up the method while it runs.

If the list is closed, take an enum. If others should add to it, take a trait.

And if something must never happen, see if the types can forbid it.`,(X,at)=>{
  X.recap(['Structs and impl blocks give you objects. There’s no inheritance.','Box<dyn Trait> can hold any type that has the trait.','A closed list: enum. An open list: trait object.','If something must never happen, let the types forbid it.'],[at('Structs and impl'),at('A box with dyn'),at('If the list is'),at('And if something')]);
});
})();
