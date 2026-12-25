(()=>{
chapter({num:17,title:'Async and await'});
const S1='17.1  Futures and await',S2='17.2  Several at once',S3='17.3  Taking turns',S4='17.4  Streams',S5='17.5  Under the hood',S6='17.6  Threads or async?';
scene('open',{set:'pine',tail:.4},`
Chapter seventeen is about async.

Many programs spend most of their time waiting. For the network, for a database, for a file. A thread that waits does nothing, but it still needs memory. So what if one thread could wait for a thousand things at once?

That's what async is for. boq is built on it. So this is a chapter worth taking slowly.`,(X,at)=>{
  X.title('17','Async and await','The Rust Book, Brown University edition');
  ['the network','a database','a file'].forEach((n,i)=>X.box(110+i*350,800,330,120,{a:at(['For the network','for a database','for a file'][i]),name:n,mono:false,size:44}));X.box(1190,800,620,120,{a:at('So what if one'),name:'one thread for all of them',mono:false,size:44,tone:'main'});
});
scene('cook',{set:'pine',sec:'Before we start',head:'Concurrent or parallel?'},`
Two words first, because people mix them up. One cook makes soup and a salad. The water isn't hot yet, so the cook cuts some tomatoes, and then goes back to the soup. That's concurrent. Two jobs, and you switch between them.

Two cooks, and each of them has one job. That's parallel. Both things really happen at the same time.

Async is about the first one. It uses the waiting for something else. But most runtimes use a few threads as well, so you get some of the second one, too.`,(X,at)=>{
  const s=at('One cook makes'),p=at('Two cooks, and');X.box(110,240,835,150,{a:.6,b:s-.1,name:'concurrent',mono:false,size:58,tone:'main'});X.box(975,240,835,150,{a:.8,b:s-.1,name:'parallel',mono:false,size:58,tone:'read'});X.text('one cook',110,268,{a:s,size:48,w:300,bold:700});[['soup','main',330],['salad','read',300],['soup','main',330],['salad','read',340]].reduce((x,[n,c,w],i)=>{X.bar(x,250,w,110,n,{a:[s+.4,at('so the cook cuts'),at('and then goes back'),at('Two jobs')][i],tone:c,size:46});return x+w+14},420);X.text('concurrent: you switch between them',420,384,{a:at('That\'s concurrent'),size:46,w:1300,tone:'lamp'});
  X.text('cook 1',110,548,{a:p,size:48,w:300,bold:700});X.text('cook 2',110,672,{a:p+.2,size:48,w:300,bold:700});X.bar(420,530,1342,110,'soup',{a:p+.4,d:1.6,tone:'main',size:46});X.bar(420,654,1342,110,'salad',{a:p+.6,d:1.6,tone:'read',size:46});X.text('parallel: both at the same time',420,788,{a:at('That\'s parallel'),size:46,w:1300,tone:'lamp'});
  X.box(110,884,1700,110,{a:at('Async is about'),name:'Async: use the waiting for something else',mono:false,size:50,tone:'sky'});
});
scene('fn',{set:'pine',sec:S1,head:'An async function'},`
Here's an async function. It loads a web page, and gives you its title.

await marks the places where it has to wait. First, for the answer from the server. Then, for the rest of the page. And while it waits, other work can go on.

In Rust, await comes after the thing that you wait for. That looks odd at first. But like this, you can keep going on the same line. Get the page, await, take the text, await.

trpl is a small crate, made for the book. Inside, it's mostly tokio. And tokio is what boq uses.`,(X,at)=>{
  const c=X.code(['async fn page_title(url: &str) -> Option<String> {','    let response = trpl::get(url).await;','    let response_text = response.text().await;','    Html::parse(&response_text)','        .select_first("title")','        .map(|title| title.inner_html())','}'],{y:230,size:44});const w=at('await marks'),o=at('In Rust, await');c.mark(0,'async',at('Here\'s an async'),w);c.hi([3,4,5],at('and gives you its'),w,'read');c.mark(1,'.await',at('First, for the'),at('And while it waits'));c.mark(2,'.await',at('Then, for the rest'),at('And while it waits'));c.mark(1,'trpl::get(url)',o,at('That looks odd'),'read');c.mark(1,'.await',o+.6,at('That looks odd'));c.mark(1,'trpl',at('trpl is a small'),INF,'sky');
  X.code(['let response_text = trpl::get(url).await.text().await;'],{y:800,size:46,a:at('But like this')});
});
scene('future',{set:'pine',sec:S1,head:'A future does nothing yet'},`
What do you get when you call a function like that? Not the title. You get a future. That's a value that can give you the title later.

And a future is lazy. Look at this one. We call {say_hi|say hi}, but we forget the await. What does it print? Only done. The function never ran. Luckily, the compiler warns you: futures do nothing, unless you await or poll them.

In JavaScript, the function would start right away. In Rust, it's more like in Python. Nothing happens before the await.`,(X,at)=>{
  const k=at('Look at this one');X.box(110,300,520,170,{a:.5,b:k-.1,name:'page_title(url)',size:46});X.arrow([650,385],[830,385],{a:at('You get a future'),b:k-.1});X.box(850,300,380,170,{a:at('You get a future')+.2,b:k-.1,name:'a future',mono:false,size:54,tone:'main'});X.arrow([1250,385],[1430,385],{a:at('That\'s a value that'),b:k-.1,dash:true});X.box(1450,300,360,170,{a:at('That\'s a value that')+.4,b:k-.1,name:'the title',sub:'later',mono:false,size:50,ss:42,tone:'read'});
  const c=X.code(['async fn say_hi() {','    println!("hi");','}','','trpl::block_on(async {','    say_hi();','    println!("done");','});'],{y:230,size:46,a:k});c.hi(5,at('We call say_hi'),at('What does it print'));c.hi(5,at('Luckily'),INF,'accent');X.term(['done'],{x:1010,y:230,w:800,size:52,a:at('Only done')});X.box(1010,440,800,130,{a:at('The function never'),name:'“hi” never comes',mono:false,size:50,tone:'accent'});
  X.code(['warning: unused implementer of `Future` that must be used','  = note: futures do nothing unless you `.await` or poll them'],{y:860,size:42,a:at('Luckily')});
});
scene('quiz1',{set:'pine',sec:S1,head:'What does it print?'},`
Your turn. Here are three futures, made in the order a, b, c. What does this print? [6]

C, B, A. When you make them, nothing runs. Each one starts at its await. And c is the first one that we wait for.`,(X,at)=>{
  const y=at('C, B, A. When');const c=X.code(['let a = async { print!("A"); };','let b = async { print!("B"); };','let c = async { print!("C"); };','','c.await;','b.await;','a.await;'],{y:230,size:52});c.hi([0,1,2],at('made in the order'),at('What does this'));X.think(at('What does this'),y-.2,955);c.hi(4,y+.2,INF,'read');['C','B','A'].forEach((l,i)=>X.cell(l,190,190,[[y+.2+i*.7,{x:1200+i*206,y:330}]],{size:110,tone:'read'}));X.box(1200,600,602,140,{a:at('Each one starts'),name:'await starts it',mono:false,size:54,tone:'main'});
});
scene('runtime',{set:'pine',sec:S1,head:'Who runs a future?'},`
So who runs a future? Something has to start it, and come back to it when there's news. That something is called a runtime. And Rust doesn't bring one along. You take one from a crate. The best known one is tokio.

That's also why main can't be async. Somebody has to start the runtime first. The book does it with block on. It takes one future, and runs it until it's done.

In boq, you'll find this line instead. It's a macro. It lets you write an async main, and turns it into the same thing.`,(X,at)=>{
  const m=at('That\'s also why'),k=at('The book does it'),q=at('In boq, you');X.box(110,260,835,170,{a:.6,b:at('That something is')-.3,name:'a future',sub:'can’t start by itself',mono:false,size:58,ss:40});X.box(110,260,835,170,{a:at('That something is')-.2,b:m-.1,name:'a runtime',sub:'starts futures, comes back to them',mono:false,size:58,ss:40,tone:'main'});X.box(975,260,835,170,{a:at('The best known'),b:m-.1,name:'tokio',sub:'a crate, not part of Rust',size:58,ss:40,tone:'read'});
  X.code(['async fn main() { … }'],{y:230,size:52,a:m,b:k-.1});X.err(['error[E0752]: `main` function is not allowed to be `async`'],{y:390,size:44,a:m+.8,b:k-.1});
  const c=X.code(['fn main() {','    trpl::block_on(async {','        let title = page_title("https://www.rust-lang.org").await;','        println!("{title:?}");','    })','}'],{y:230,size:41,a:k});c.mark(1,'trpl::block_on(',k+.4,q);X.code(['#[tokio::main]','async fn main() -> Result<()> {','    …','}'],{y:690,size:42,file:'boq/src/main.rs (shortened)',a:q}).hi(0,q+.4,INF);X.box(1010,740,800,170,{a:at('It lets you write'),name:'writes the block_on',sub:'so that you don’t have to',mono:false,size:52,ss:42,tone:'read'});
});
scene('states',{set:'pine',sec:S1,head:'How it stops in the middle'},`
But how can a function stop in the middle, and go on later? It has to remember where it was, and what it still needs. So Rust turns every async function into something like this enum. There's one variant for each place where it can wait.

At the start, it holds the address. Then it waits for the answer. Then it has the response, and waits for the text.

You never see this enum. But it's good to know that it's there. Everything that's still needed after an await has to live inside of it.`,(X,at)=>{
  const e=at('So Rust turns');X.code(['let response = trpl::get(url).await;','let response_text = response.text().await;'],{y:230,size:46});const c=X.code(['enum PageTitleFuture<\'a> {','    Initial { url: &\'a str },','    GetAwaitPoint { url: &\'a str },','    TextAwaitPoint { response: trpl::Response },','}'],{y:450,size:46,a:e});const s=[at('At the start'),at('Then it waits for the'),at('Then it has the')];s.forEach((t,i)=>c.hi(i+1,t,s[i+1]??at('You never see'),['sky','main','read'][i]));c.mark(3,'response',at('Everything that'),INF);
  [['start','sky'],['waits for the answer','main'],['waits for the text','read']].forEach(([n,t],i)=>X.box(110+i*570,890,540,110,{a:s[i],name:n,mono:false,size:46,tone:t}));
});
scene('join',{set:'cobalt',sec:S2,head:'join: until all are done'},`
Now let's do two things at the same time. These are the loops from the last chapter, but as futures. One counts to nine, and the other one to four. join takes both of them, and waits until both are done.

And there's only one thread here. Every time one of them sleeps, the other one gets its turn. join asks them one after the other. So unlike with threads, the lines come out in the same order every time.

There's also spawn, just like for threads. It starts a task. And a task is much cheaper than a thread. You can have many thousands of them.`,(X,at)=>{
  const c=X.code(['let fut1 = async {','    for i in 1..10 {','        println!("hi {i} from the first");','        trpl::sleep(half_second).await;','    }','};','let fut2 = async { /* … 1..5 … */ };','','trpl::join(fut1, fut2).await;'],{y:230,size:38});c.hi([0,1,2,3,4,5],at('One counts to nine'),at('and the other one to'));c.hi(6,at('and the other one to'),at('join takes'),'read');c.hi(8,at('join takes'),at('And there\'s only'));c.mark(3,'.await',at('Every time one'),at('join asks'));
  const t=X.term(['hi 1 from the first','hi 1 from the second','hi 2 from the first','hi 2 from the second','hi 3 from the first','hi 3 from the second','…'],{x:1180,y:230,w:630,size:42,a:at('Every time one'),b:X.up?at('There\'s also spawn')-.2:undefined,step:.8});[1,3,5].forEach(i=>t.hi(i,at('Every time one')+.35+i*.8,INF,'read'));
  const s=at('There\'s also spawn');X.code(['let handle = trpl::spawn_task(async { … });','handle.await.unwrap();'],{x:X.up?1180:110,y:X.up?240:850,size:42,a:s});X.box(X.up?1180:1300,X.up?460:850,X.up?630:510,150,{a:at('And a task is'),name:'a task',sub:'cheaper than a thread',mono:false,size:50,ss:40,tone:'main'});
});
scene('quiz2',{set:'cobalt',sec:S2,head:'How long does it take?'},`
Your turn. Here are three futures, and each of them sleeps for five seconds. We await them in a loop, one after the other. How long does it take? [6]

Fifteen seconds. The loop waits for the first one, and only then does the second one start. An await just waits. It doesn't run anything next to it.

If you want all three at the same time, give the whole list to {join_all|join all}, and await that. Now it takes five.`,(X,at)=>{
  const y=at('Fifteen seconds'),j=at('If you want all');const c=X.code(['let futs: Vec<_> = [1, 2, 3].iter().map(|n| async move {','    trpl::sleep(Duration::from_secs(5)).await;','    n + 1','}).collect();','','for fut in futs {','    println!("{}", fut.await);','}'],{y:230,size:42});c.mark(1,'from_secs(5)',at('and each of them'),at('We await them'));c.hi([5,6,7],at('We await them'),at('How long does'));X.think(at('How long does'),y-.2,955);[5,6,7].forEach((l,i)=>c.sub(l,j+.6,['let all = trpl::join_all(futs).await;','println!("{all:?}");',' '][i]));c.mark(5,'trpl::join_all(',j+1,INF,'read');
  const b=j-.1;[0,1,2].forEach(i=>X.bar(110+i*470,830,456,100,'5 s',{a:y+.3+i*.6,b,tone:'main',size:46}));X.text('15 seconds',1530,850,{a:y+2.2,b,size:52,w:280,tone:'lamp'});[0,1,2].forEach(i=>X.bar(110,804+i*76,456,64,'5 s',{a:j+1.2,tone:'read',size:40}));X.text('5 seconds',610,876,{a:at('Now it takes'),size:54,w:400,tone:'lamp'});
});
scene('chan',{set:'cobalt',sec:S2,head:'A channel you can await'},`
Channels work here, too. send is the same as before. But {recv|receive} gives you a future, so you await it. And you do that in a while let loop. Some means that there's a message. None means that all the senders are gone, and the loop ends.

But this program never ends. It prints four messages, and then it hangs. The first block only borrows {tx|T X}. So when the block is done, {tx|T X} is still there. And the other side keeps waiting.

You know the cure. With async move, the block owns {tx|T X}. When it's done, {tx|T X} is dropped, and the loop ends.`,(X,at)=>{
  const q=at('But this program'),m=at('With async move');const c=X.code(['let (tx, mut rx) = trpl::channel();','let tx_fut = async {','    for val in ["hi", "from", "the", "future"] {','        tx.send(val).unwrap();','        trpl::sleep(half_second).await;','    }','};','let rx_fut = async {','    while let Some(value) = rx.recv().await {','        println!("received \'{value}\'");','    }','};','trpl::join(tx_fut, rx_fut).await;'],{y:228,size:38});c.hi(3,at('send is the same'),at('But recv'));c.mark(8,'rx.recv().await',at('But recv'),at('And you do that'),'read');c.hi(8,at('And you do that'),q,'read');c.mark(3,'tx',at('The first block'),m,'accent');c.sub(1,m,'let tx_fut = async move {');c.mark(1,'async move',m+.3,INF,'read');
  X.term(['received \'hi\'','received \'from\'','received \'the\'','received \'future\''],{x:1290,y:230,w:520,size:42,a:at('It prints four'),step:.35});X.verdict(false,'never ends',1290,620,{a:at('and then it hangs'),b:m-.1,size:54});X.verdict(true,'ends',1290,620,{a:at('and the loop ends',0,2),size:54});
  X.box(1290,740,520,150,{a:at('Some means'),name:'Some(value)',sub:'a message',size:46,ss:40,tone:'read',b:q-.1});X.box(1290,560,520,150,{a:at('None means'),b:q-.1,name:'None',sub:'all senders are gone',size:46,ss:40,tone:'accent'});
});
scene('starve',{set:'plum',sec:S3,head:'Only an await lets others go on'},`
There's one rule that you have to know. The runtime can only switch at an await. Between two awaits, nobody else gets a turn.

Here are two futures. a has three things to do, and b has four. If there's no await in between, a does everything first, and then b does everything. In a real server, all the other requests would wait here. It looks frozen, and there's no error to tell you why.

So don't do long calculations in async code. And don't use the normal thread sleep there. If you can't avoid it, let the others have a turn with yield now. Or give the work to a thread of its own. In tokio, that's called spawn blocking.`,(X,at)=>{
  const f=at('Here are two'),y=at('If you can');X.box(110,240,1700,130,{a:at('The runtime can only'),name:'await: the only place where it can switch',mono:false,size:52,tone:'main'});
  const A=[30,10,20],B=[75,10,15,350];const row=(Y,ord,a,lab,b)=>{X.text(lab,110,Y-64,{a,b,size:44,w:1500,tone:'lamp'});ord.forEach(([w,ms],i)=>X.bar(110+i*243,Y,232,110,`${w}  ${ms} ms`,{a:a+.3+i*.28,b,tone:w==='a'?'sky':'read',size:42,d:.35}))};
  row(500,[...A.map(m=>['a',m]),...B.map(m=>['b',m])],at('If there\'s no await'),'no await in between');row(730,[['a',30],['b',75],['a',10],['b',10],['a',20],['b',15],['b',350]],at('let the others'),'with yield_now().await in between');
  X.box(110,890,835,120,{a:at('let the others'),name:'trpl::yield_now().await',size:46});X.box(975,890,835,120,{a:at('Or give the work'),name:'tokio::task::spawn_blocking',size:46});
});
scene('select',{set:'plum',sec:S3,head:'select: the first one wins'},`
select runs two futures as well. But it stops as soon as one of them is done. With that, you can build a timeout. One future does the work. The other one just sleeps. And whoever is first, wins.

What happens to the loser? It's dropped. It stops at the await where it was, and never goes on. That's very useful. You can cancel any future like this. But it also means that an async function can end at every await. So don't leave anything half done there.`,(X,at)=>{
  const c=X.code(['async fn timeout<F: Future>(','    future_to_try: F,','    max_time: Duration,',') -> Result<F::Output, Duration> {','    match trpl::select(future_to_try, trpl::sleep(max_time)).await {','        Either::Left(output) => Ok(output),','        Either::Right(_) => Err(max_time),','    }','}'],{y:230,size:40});const w=at('What happens to');c.mark(4,'trpl::select(',at('With that'),at('One future does'));c.mark(4,'future_to_try',at('One future does'),w,'read');c.mark(4,'trpl::sleep(max_time)',at('The other one just'),w,'sky');c.hi([5,6],at('And whoever'),w);
  X.bar(110,880,460,100,'the work',{a:at('One future does'),d:3,tone:'read',size:44});X.bar(110,994,900,14,'',{a:at('The other one just'),d:4,tone:'sky'});X.box(1060,860,750,140,{a:at('It\'s dropped'),name:'dropped at its await',sub:'the rest of it never runs',mono:false,size:50,ss:42,tone:'accent'});
});
scene('stream',{set:'plum',sec:S4,head:'An iterator that you wait for'},`
One more type: a stream. It's like an iterator, but you may have to wait for the next item. So a for loop doesn't work. You write while let, call next, and await it.

If Rust tells you that there's no method named next, then a trait is missing at the top of your file. It's called {StreamExt|stream E X T}. The ext is short for extension, and you'll see it at the end of many names.`,(X,at)=>{
  const u=at('It\'s called StreamExt'),e=at('If Rust tells');X.box(110,240,835,150,{a:at('One more type'),name:'Iterator',sub:'next() gives you an Option',size:50,ss:42});X.box(975,240,835,150,{a:at('It\'s like an'),name:'Stream',sub:'next().await gives you an Option',size:50,ss:42,tone:'main'});
  const c=X.code(['','','let mut stream = trpl::stream_from_iter(iter);','','while let Some(value) = stream.next().await {','    println!("The value was: {value}");','}'],{y:410,size:40,w:1310,a:at('You write while let')-.2});c.sub(0,u,'use trpl::StreamExt;');c.hi(0,u+.2,INF,'read');c.mark(4,'.next().await',at('call next'),e);c.mark(4,'next',e,u,'accent');X.err(['error[E0599]: no method named `next` found for struct','`tokio_stream::iter::Iter<I>` in the current scope'],{y:898,size:36,a:e,b:u-.1});
});
scene('poll',{set:'clay',sec:S5,head:'What await really does'},`
Now let's look under the hood. This is the trait behind every future. It has one method: poll. That's the question, are you done? And there are two answers. Pending means: not yet. Ready means: yes, and here's the value.

When you write await, Rust calls poll. If the answer is pending, your function gives control back to the runtime. And the runtime does something else in the meantime.

It doesn't ask all the time. That's what the context is for. There's a waker inside. The future uses it when there's news. And then the runtime polls again.`,(X,at)=>{
  const c=X.code(['trait Future {','    type Output;','    fn poll(self: Pin<&mut Self>, cx: &mut Context<\'_>) -> Poll<Self::Output>;','}'],{y:230,size:34});c.mark(2,'poll',at('It has one method'),at('And there are two'));c.mark(2,'Poll<Self::Output>',at('And there are two'),at('When you write'));c.mark(2,'cx: &mut Context<\'_>',at('That\'s what the context'),INF);
  X.box(110,520,560,150,{a:at('Pending means'),name:'Poll::Pending',sub:'not yet',size:46,ss:42,tone:'accent'});X.box(110,800,560,150,{a:at('Ready means'),name:'Poll::Ready(value)',sub:'yes, here it is',size:46,ss:42,tone:'read'});const r=at('When you write');X.box(1190,520,620,150,{a:r,name:'the runtime',sub:'has other things to do',mono:false,size:54,ss:42});X.arrow([690,570],[1170,570],{a:at('your function gives')});X.text('gives control back',720,500,{a:at('your function gives')+.3,size:42,w:430,align:'center'});X.arrow([1170,630],[690,630],{a:at('And then the runtime polls'),tone:'main'});X.text('polls again',720,650,{a:at('And then the runtime polls')+.3,size:42,w:430,align:'center',tone:'main'});X.box(1190,800,620,150,{a:at('There\'s a waker'),name:'the waker',sub:'“there’s news, ask me again”',mono:false,size:54,ss:42,tone:'main'});X.arrow([1500,782],[1500,690],{a:at('The future uses'),vert:true,tone:'main',d:.4});
});
scene('pin',{set:'clay',sec:S5,head:'Pin: it stays where it is'},`
And what's this Pin? Remember the enum behind an async function. It can hold a value, and a reference to that same value. Now, if the whole thing moves to another place in memory, the reference still points to the old place. And by now, there could be anything.

So once a future is polled, it has to stay where it is. Pin is the promise that it does.

You don't see that often, because await does it for you. But if you put futures into a list, Rust may say that something cannot be unpinned. Then write Box pin, instead of Box new.`,(X,at)=>{
  const g=at('It can hold a value'),m=at('Now, if the whole'),p=at('So once a future'),l=at('But if you put');X.code(['fn poll(self: Pin<&mut Self>, cx: &mut Context<\'_>) -> Poll<Self::Output>;'],{y:230,size:34,a:.5,b:g-.1}).mark(0,'Pin<&mut Self>',.9,g-.1);X.zone(150,240,560,330,'the future',g,l-.1);const V=X.heap(['1'],{x:460,y:300,cw:190,ch:96,size:52,a:g,b:l-.1,tone:'main'});X.text('x',300,312,{a:g,b:l-.1,size:52,mono:true,bold:500,w:120});X.text('&x',300,452,{a:at('and a reference to'),b:l-.1,size:52,mono:true,bold:500,w:120});X.arrow([400,484],[555,414],{a:at('and a reference to')+.2,b:l-.1,tone:'read',hv:true});
  X.zone(1210,240,560,330,'after a move',m,l-.1);X.heap(['1'],{x:1520,y:300,cw:190,ch:96,size:52,a:m+.3,b:l-.1,tone:'main'});X.text('x',1360,312,{a:m+.3,b:l-.1,size:52,mono:true,bold:500,w:120});X.text('&x',1360,452,{a:m+.3,b:l-.1,size:52,mono:true,bold:500,w:120});X.arrow([1340,484],[670,360],{a:at('the reference still'),b:l-.1,tone:'accent',dash:true});V.set(0,at('And by now'),'?');X.box(110,680,1700,150,{a:p,b:l-.1,name:'Pin: from now on, it doesn’t move',mono:false,size:56,tone:'read'});
  const c=X.code(['let futures: Vec<Box<dyn Future<Output = ()>>> =','    vec![Box::new(one), Box::new(two)];','trpl::join_all(futures).await;'],{y:240,size:46,w:1560,a:l});const w=at('Then write Box');X.err(['error[E0277]: `dyn Future<Output = ()>` cannot be unpinned'],{y:560,size:44,a:at('Rust may say'),b:w-.1});c.sub(0,w,'let futures: Vec<Pin<Box<dyn Future<Output = ()>>>> =');c.sub(1,w,'    vec![Box::pin(one), Box::pin(two)];');c.mark(1,'Box::pin(one)',w+.4,INF,'read');c.mark(1,'Box::pin(two)',w+.4,INF,'read');X.verdict(true,'compiles',110,590,{a:w+.7,size:54});
});
scene('when',{set:'pine',sec:S6,head:'Which one should you use?'},`
So when do you use threads, and when async? If your program has a lot to compute, use threads. They can run on several cores at the same time. If it has a lot to wait for, use async. A future that waits costs nearly nothing.

And you can mix them. Here, a normal thread does the heavy work, and sends its results into a channel. And async code waits at the other end.`,(X,at)=>{
  X.box(110,236,835,160,{a:at('If your program'),name:'a lot to compute',sub:'threads',mono:false,size:54,ss:48,tone:'main'});X.box(975,236,835,160,{a:at('If it has a lot'),name:'a lot to wait for',sub:'async',mono:false,size:54,ss:48,tone:'read'});
  const m=at('And you can mix');const c=X.code(['let (tx, mut rx) = trpl::channel();','thread::spawn(move || {','    for i in 1..11 { tx.send(heavy_work(i)).unwrap(); }','});','trpl::block_on(async {','    while let Some(result) = rx.recv().await {','        println!("{result}");','    }','});'],{y:426,size:40,a:m});c.hi([1,2,3],at('Here, a normal'),at('And async code'),'main');c.hi([4,5,6,7,8],at('And async code'),INF,'read');
});
scene('boq',{set:'cobalt',sec:'In Zulip’s boq',head:'Ten thousand open requests'},`
Here's why boq is async. Your browser asks it: is there anything new? If not, boq doesn't say no. It just doesn't answer yet. The request waits, until something happens. And there are thousands of people doing that at the same time. With threads, that would be a lot of memory, just for waiting.

This is the place where it waits. It's a select, with two ways out. Either there's a new event. Or the server shuts down, and then everybody gets an empty answer.`,(X,at)=>{
  X.box(110,240,480,150,{a:at('Your browser asks'),name:'your browser',sub:'anything new?',mono:false,size:48,ss:42,tone:'main'});X.arrow([610,315],[770,315],{a:at('Your browser asks')+.5,d:.4});X.box(790,240,460,150,{a:at('Your browser asks')+.7,name:'boq',sub:'not yet …',mono:false,size:48,ss:42,tone:'read'});X.box(1330,240,480,150,{a:at('And there are thousands'),name:'× thousands',sub:'all of them waiting',mono:false,size:48,ss:42});
  const c=X.code(['let events = tokio::select! {','    result = receiver => {','        // … an event is there: take it from the queue …','    }','    () = shutdown_rx.wait() => vec![],','};'],{y:440,size:44,w:1700,file:'boq/src/handlers.rs (shortened)',a:at('This is the place')});c.mark(0,'tokio::select!',at('It\'s a select'),at('Either there'));c.hi([1,2,3],at('Either there'),at('Or the server'),'read');c.hi(4,at('Or the server'),INF);
});
scene('boqlock',{set:'cobalt',sec:'In Zulip’s boq',head:'Never hold a lock at an await'},`
And here's a rule that's easy to break. This function locks the queues inside of a block. At the end of that block, the lock is open again. And only after that, it waits.

What if it kept the lock while it waits? Nobody else could get to the queues, and everything would stand still. Rust doesn't let you do that here. The guard of this Mutex isn't Send. And tokio may continue a task on another thread.

But the message doesn't say it like that. It says that Handler is not satisfied. So if you ever see that one in boq, look for a guard that's still alive at an await.`,(X,at)=>{
  const c=X.code(['let (queue_id, receiver) = {','    let mut queues = state.queues.lock().unwrap();','    // … look for the queue, see if it has events …','};','','let events = tokio::select! {','    result = receiver => { … }','    () = shutdown_rx.wait() => vec![],','};'],{y:230,size:40,w:1700,file:'boq/src/handlers.rs (shortened)'});c.hi(1,at('This function locks'),at('At the end of that'));c.hi(3,at('At the end of that'),at('And only after'),'read');c.hi([5,6,7,8],at('And only after'),at('What if it kept'));c.mark(1,'queues',at('The guard of this'),INF,'accent');X.text('← the lock opens here',330,508,{a:at('At the end of that')+.3,size:40,w:700,tone:'read'});X.err(['error[E0277]: the trait bound `… {get_events}: Handler<_, _>` is not satisfied'],{y:900,size:34,a:at('It says that Handler')});
});
scene('recap',{set:'pine',sec:'Chapter 17',head:'What to remember',tail:.8},`
That's chapter seventeen. An async function gives you a future, and a future does nothing until somebody awaits it.

join waits for all of them. select stops at the first one.

The others only get a turn at an await. So don't block in between, and never hold a lock there.

And threads are for computing. Async is for waiting.`,(X,at)=>{
  X.recap(['An async function gives you a future. It does nothing before the await.','join waits for all of them, select stops at the first one.','Others get a turn only at an await. Don’t block, don’t hold a lock.','Threads are for computing, async is for waiting.'],[at('An async function'),at('join waits'),at('The others only'),at('And threads are')]);
});
})();
